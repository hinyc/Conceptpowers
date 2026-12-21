// @concept:human-owns-contract @concept:governance-mode
// src/hooks/command/configWrite.ts
// 셸 명령이 거버넌스 설정 파일(init.json)을 쓰려는 것으로 보이는가 — 실행 전 질문용 보조 판독(최선 노력).
// 완벽한 탐지가 목표가 아니다: 진짜 방어선은 자동 승인 스위치를 마지막 커밋의 값으로만 켜짐으로 보는 것
// (init/readConfig.readAutoApprove)이고, 이 판독은 설정을 몰래 바꾸는 흔한 셸 쓰기를 실행 전에 사람에게 보이게 한다.
// 판독은 글자 기준이다 — 명령에 init.json이 적혀 있고 쓰기 신호가 함께 있으면 쓰기로 본다. 읽기만 하는 명령
// (cat·grep·jq 출력·git diff·스크립트의 읽기)은 쓰기 신호가 없으므로 묻지 않는다. 오탐은 질문 한 번으로 끝난다.

import { lstatSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseShellCommand } from './shellWords.js';

const CONFIG_NAME = /init\.json/;

// 제자리 편집 옵션(-i·-pi·-Ei·--in-place)을 단 sed·perl·ruby. 한 명령 구간(; & | 줄바꿈 전) 안에서만 본다.
const IN_PLACE = [
  /\b(?:g?sed)\b[^\n;&|]*?\s(?:-[A-Za-z]*i|--in-place)/,
  /\b(?:perl|ruby)\b[^\n;&|]*?\s-[A-Za-z]*i/,
];

// 받은 내용을 파일로 쓰는 명령·설정 파일을 덮거나 되돌리는 명령. init.json이 함께 적혀 있을 때만 쓰기로 본다.
const WRITING_COMMANDS = [
  /\b(?:tee|sponge|truncate)\b/,
  /\bdd\b[^\n;&|]*\bof=/,
  /(?:^|[\s;&|(])(?:cp|mv|install|ln|rsync|ditto|patch)\s/,
  /\bgit\b[^\n;&|]*\b(?:checkout|restore|apply|stash)\b/,
];

// 스크립트(node -e·python -c·heredoc 등) 안의 파일 쓰기 API. 표준 출력 쓰기(stdout.write)는 제외한다.
const SCRIPT_WRITES = [
  /\b(?:writeFile|writeFileSync|appendFile|appendFileSync|createWriteStream|copyFile|copyFileSync|renameSync|write_text|write_bytes|file_put_contents)\b/,
  /\bjson\.dump\b/,
  /\b(?:shutil\.(?:copy\w*|move)|os\.(?:replace|rename))\b/,
  /\b(?:File|IO|Files)\.write\b/,
  /(?<!std(?:out|err))\.write\(/,
  /\bopen\([^)]*,\s*['"][wax+]/,
];

// 리다이렉트(>, >>, >|, &>, 2>)가 가리키는 대상. 파일 서술자 복제(>&2)는 쓰기 대상이 아니다.
const REDIRECT = /(?:&|\d)?>>?\|?(?!&)\s*(\S+)/g;

function redirectTargets(command: string): string[] {
  return [...command.matchAll(REDIRECT)].map((m) => m[1].replace(/^['"]|['"]$/g, ''));
}

// 리다이렉트 대상이 설정 파일이거나, 실행 전에 알 수 없는 대상(변수·명령 치환)인가.
function redirectsToConfig(command: string): boolean {
  return redirectTargets(command).some(
    (target) => CONFIG_NAME.test(target) || target.startsWith('$') || target.startsWith('`')
  );
}

// 스킬 문서의 예시를 바꾸는 단일 Python 명령은 쓰는 대상이 명확할 때만 분리한다.
// 파이썬을 실행하지 않는다. 경로 생성·읽기·문자열 치환·쓰기 외의 문장이 섞이면 기존 판정을 유지한다.
function editsSkillText(command: string, cwd: string): boolean {
  if (command.length > 16_384) return false;
  const parsed = parseShellCommand(command);
  if (
    parsed.ambiguous ||
    parsed.incomplete ||
    parsed.functionDefined ||
    parsed.segments.length !== 1
  )
    return false;
  const { words, writes, substitutions, dynamicWords, heredocs } = parsed.segments[0];
  if (
    writes ||
    substitutions.length ||
    dynamicWords.some(Boolean) ||
    !/^python(?:3(?:\.\d+)?)?$/.test(words[0])
  )
    return false;
  const script =
    words.length === 3 && words[1] === '-c' && !heredocs.length
      ? words[2]
      : heredocs.length === 1 && (words.length === 1 || (words.length === 2 && words[1] === '-'))
        ? heredocs[0]
        : '';
  if (!script || /[$`]/.test(script)) return false;

  // 덧붙이기·변수 치환·문자열 밖의 코드는 인자로 인정하지 않는다.
  const strings: string[] = [];
  if (script.includes('\u0000')) return false;
  const tokenized = script.replace(
    /"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'/g,
    (s) => `\u0000${strings.push(s.slice(1, -1)) - 1}`
  );
  if (tokenized.includes('#')) return false;
  const source = tokenized.replaceAll('\u0000', '#');
  const paths = new Set<string>();
  const text = new Set<string>();
  let writesDocument = false;
  for (const line of source
    .split(/[;\n]/)
    .map((s) => s.trim())
    .filter(Boolean)) {
    if (line === 'from pathlib import Path' || line === 'import pathlib') continue;
    const path = /^(?:(\w+)\s*=\s*)?(?:pathlib\.)?Path\(\s*#(\d+)\s*\)(.*)$/.exec(line);
    let value = line;
    if (path) {
      const [, name, index, tail] = path;
      const file = strings[Number(index)];
      if (!/^(?:\.\/)?skills\/(?:[\w-]+\/)*[\w.-]+\.md$/.test(file)) return false;
      try {
        const stat = lstatSync(resolve(cwd, file));
        if (!stat.isFile() || stat.nlink !== 1) return false;
      } catch {
        return false;
      }
      if (name) {
        if (tail || text.has(name)) return false;
        paths.add(name);
        continue;
      }
      value = 'Path' + tail;
      paths.add('Path');
    }
    const assignment = /^(\w+)\s*=\s*(.+)$/.exec(value);
    const expression = assignment?.[2] ?? value;
    const write = /^(\w+)\.write_text\((.*)\)$/.exec(expression);
    if (write && (assignment || !paths.has(write[1]))) return false;
    const body = (write?.[2] ?? expression).trim().replace(/,\s*encoding\s*=\s*#\d+$/, '');
    const first = body.replace(/(?:\.replace\(\s*#\d+\s*,\s*#\d+\s*\))+$/, '');
    const read = /^(\w+)\.read_text\(\s*(?:encoding\s*=\s*#\d+\s*)?\)$/.exec(first);
    if (read ? !paths.has(read[1]) : !text.has(first) && !/^#\d+$/.test(first)) return false;
    if (write) writesDocument = true;
    else if (assignment && !paths.has(assignment[1])) text.add(assignment[1]);
    else return false;
  }
  return writesDocument;
}

/** 명령이 init.json을 쓰는 것으로 보이면 참. init.json이 적혀 있지 않으면 거짓이다. */
export function writesGovernanceConfig(command: string, cwd = process.cwd()): boolean {
  if (!CONFIG_NAME.test(command)) return false;
  if (
    redirectsToConfig(command) ||
    [...IN_PLACE, ...WRITING_COMMANDS].some((pattern) => pattern.test(command))
  )
    return true;
  if (!SCRIPT_WRITES.some((pattern) => pattern.test(command))) return false;
  try {
    return !editsSkillText(command, cwd);
  } catch {
    return true;
  }
}
