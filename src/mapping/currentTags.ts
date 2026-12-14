// @concept:concept-code-mapping
// src/mapping/currentTags.ts
// 지금 코드 파일들의 첫머리 표식 지도(개념 → 파일)를 새로 읽는다 — 보관본이 낡았어도 지금 표식을 본다.
// git 목록을 읽지 못하면(저장소가 아님) 지도 보관본으로 대신한다.
import { listTrackedFiles } from '../audit/tracked.js';
import { isCodeFile } from '../audit/gaps.js';
import { readInitConfig } from '../init/readConfig.js';
import { defaultIgnoreGlobs } from '../schema/initConfig.js';
import { matchesAny } from '../util/glob.js';
import { buildMapping, readMappingCache, type Mapping } from './scan.js';

export async function currentCodeTags(root: string): Promise<Mapping> {
  const ignoreGlobs = (await readInitConfig(root))?.ignoreGlobs ?? defaultIgnoreGlobs();
  try {
    const files = (await listTrackedFiles(root)).filter(
      (f) => isCodeFile(f) && !matchesAny(f, ignoreGlobs)
    );
    return await buildMapping(root, files, ignoreGlobs);
  } catch {
    return readMappingCache(root);
  }
}
