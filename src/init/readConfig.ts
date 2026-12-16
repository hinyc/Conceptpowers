// @concept:output-locale @concept:human-owns-contract
// src/init/readConfig.ts
import { readFile } from 'node:fs/promises';
import { CP_REL, cpPaths } from '../paths.js';
import { tryGit } from '../util/git.js';
import {
  LEGACY_LOCALE,
  LocaleSchema,
  parseInitConfig,
  type InitConfig,
  type Locale,
} from '../schema/initConfig.js';

// init.json을 읽어 검증한다. 파일이 없거나 파싱/검증에 실패하면 null.
export async function readInitConfig(root: string): Promise<InitConfig | null> {
  try {
    const raw = await readFile(cpPaths(root).initFile, 'utf8');
    return parseInitConfig(JSON.parse(raw));
  } catch {
    return null;
  }
}

// 사람이 보는 출력 언어를 정하는 유일한 곳(output-locale). locale 키만 따로 느슨하게 읽는다 —
// 다른 키가 잘못돼 전체 검증이 실패해도 적힌 언어는 그대로 따른다(도구가 스스로 언어를 바꾸지 않는다).
// ko 폴백(LEGACY_LOCALE)은 locale 키가 없는 기존 프로젝트, 파일 없음·JSON 깨짐, 값 자체가 무효일 때만 쓴다.
export async function readProjectLocale(root: string): Promise<Locale> {
  try {
    const raw: unknown = JSON.parse(await readFile(cpPaths(root).initFile, 'utf8'));
    const parsed = LocaleSchema.safeParse((raw as { locale?: unknown } | null)?.locale);
    return parsed.success ? parsed.data : LEGACY_LOCALE;
  } catch {
    return LEGACY_LOCALE;
  }
}

// 마지막 커밋(HEAD)의 init.json에 적힌 자동 승인 스위치. 키가 없으면 켜짐(기본값), false나 불리언이 아닌 값이면 꺼짐이다.
// 읽지 못하면 키가 없어도 꺼짐이다 — git이 없거나, 첫 커밋 전이거나, 파일이 커밋에 없거나, 커밋의 JSON·검증이
// 깨졌으면(fail closed). 경로는 프로젝트 루트 기준(./)으로 적어 프로젝트가 저장소의 하위 폴더여도 그 프로젝트의 설정을 읽는다.
export async function readCommittedAutoApprove(root: string): Promise<boolean> {
  const raw = await tryGit(root, ['cat-file', 'blob', `HEAD:./${CP_REL}/init.json`]);
  if (raw === null) return false;
  try {
    return parseInitConfig(JSON.parse(raw)).autoApprove === true;
  } catch {
    return false;
  }
}

// 자동 승인 스위치(human-owns-contract) — 판정에 쓰는 유일한 값. 기본은 켜짐이고(키가 없으면 켜짐, 끄려면 false),
// 마지막 커밋과 작업 트리의 init.json 둘 다에서 켜짐이어야 켜짐이다 — 키 없음=켜짐은 양쪽에 똑같이 적용된다.
// 작업 트리에서만 켠 값(에이전트가 셸로 false를 지우거나 true로 바꿨을 수 있는, 커밋되지 않은 켜짐)은 꺼짐이고,
// 커밋은 켜짐이어도 작업 트리에서 끄면 바로 꺼짐이다. 설정 파일이 없거나 검증을 통과하지 못해도 꺼짐이다(안전한 쪽).
export async function readAutoApprove(root: string): Promise<boolean> {
  const [working, committed] = await Promise.all([
    readInitConfig(root),
    readCommittedAutoApprove(root),
  ]);
  return working?.autoApprove === true && committed;
}
