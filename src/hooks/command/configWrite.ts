// @concept:human-owns-contract @concept:governance-mode
// src/hooks/command/configWrite.ts
// 셸 명령이 거버넌스 설정 파일(init.json)을 쓰려는 것으로 보이는가 — 실행 전 질문용 보조 판독(최선 노력).
// 완벽한 탐지가 목표가 아니다: 진짜 방어선은 자동 승인 스위치를 마지막 커밋의 값으로만 켜짐으로 보는 것
// (init/readConfig.readAutoApprove)이고, 이 판독은 설정을 몰래 바꾸는 흔한 셸 쓰기를 실행 전에 사람에게 보이게 한다.
// 판독은 글자 기준이다 — 명령에 init.json이 적혀 있고 쓰기 신호가 함께 있으면 쓰기로 본다. 읽기만 하는 명령
// (cat·grep·jq 출력·git diff·스크립트의 읽기)은 쓰기 신호가 없으므로 묻지 않는다. 오탐은 질문 한 번으로 끝난다.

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

/** 명령이 init.json을 쓰는 것으로 보이면 참. init.json이 적혀 있지 않으면 거짓이다. */
export function writesGovernanceConfig(command: string): boolean {
  if (!CONFIG_NAME.test(command)) return false;
  return (
    redirectsToConfig(command) ||
    [...IN_PLACE, ...WRITING_COMMANDS, ...SCRIPT_WRITES].some((pattern) => pattern.test(command))
  );
}
