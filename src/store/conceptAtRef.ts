// @concept:settled-status @concept:human-owns-contract
// src/store/conceptAtRef.ts
// git의 한 시점(커밋·브랜치·태그)에 있던 개념 문서를 읽는다 — "고치기 전의 판"과 "작업 전 기준"을 얻는 자리다.
// 한 번의 목록 조회와 한 번의 내용 조회로 모두 읽는다(개념이 수백 개여도 git을 두 번만 부른다).
import { relative, sep } from 'node:path';
import { cpPaths } from '../paths.js';
import { git, isGitRepo } from '../util/git.js';
import { parseConcept, type Concept } from '../schema/concept.js';

export interface ConceptAtRef {
  concept: Concept;
  /** 루트 기준 상대 경로('/' 구분) */
  rel: string;
}

interface TreeBlob {
  oid: string;
  rel: string;
}

function dataRel(root: string): string {
  return relative(root, cpPaths(root).conceptsData).split(sep).join('/');
}

// ls-tree는 작업 폴더 기준 경로를 돌려준다 — 루트에서 부르므로 루트 기준 경로다.
async function listBlobs(root: string, ref: string): Promise<TreeBlob[]> {
  const out = await git(root, ['ls-tree', '-r', '-z', ref, '--', dataRel(root)]);
  return out
    .split('\0')
    .filter(Boolean)
    .map((line) => {
      const [meta, rel] = line.split('\t');
      const [, type, oid] = meta.split(' ');
      return { type, oid, rel };
    })
    .filter((b) => b.type === 'blob' && b.rel.endsWith('.json'))
    .map(({ oid, rel }) => ({ oid, rel }));
}

// cat-file --batch 출력: "<oid> blob <size>\n<content>\n" 반복. 크기는 바이트이므로 Buffer로 자른다.
function splitBatch(output: Buffer, count: number): string[] {
  const contents: string[] = [];
  let at = 0;
  for (let i = 0; i < count; i++) {
    const headerEnd = output.indexOf(0x0a, at);
    if (headerEnd < 0) break;
    const header = output.subarray(at, headerEnd).toString('utf8');
    const size = Number(header.split(' ')[2]);
    if (!Number.isFinite(size)) break;
    contents.push(output.subarray(headerEnd + 1, headerEnd + 1 + size).toString('utf8'));
    at = headerEnd + 1 + size + 1;
  }
  return contents;
}

async function readBlobs(root: string, blobs: TreeBlob[]): Promise<string[]> {
  if (blobs.length === 0) return [];
  const raw = await git(root, ['cat-file', '--batch'], {
    input: blobs.map((b) => b.oid).join('\n') + '\n',
  });
  return splitBatch(Buffer.from(raw, 'utf8'), blobs.length);
}

/**
 * ref 시점의 개념들을 slug로 찾게 돌려준다. git 저장소가 아니거나 ref가 없으면(첫 커밋 전 등) 빈 목록이다 —
 * 견줄 옛 판이 없다는 뜻이다. 읽을 수 없는 문서 하나는 건너뛴다.
 */
export async function readConceptsAtRef(
  root: string,
  ref: string
): Promise<Map<string, ConceptAtRef>> {
  const result = new Map<string, ConceptAtRef>();
  if (!(await isGitRepo(root))) return result;
  let blobs: TreeBlob[];
  try {
    blobs = await listBlobs(root, ref);
  } catch {
    return result;
  }
  const contents = await readBlobs(root, blobs);
  contents.forEach((text, i) => {
    try {
      const concept = parseConcept(JSON.parse(text));
      result.set(concept.slug, { concept, rel: blobs[i].rel });
    } catch {
      // 깨진 옛 문서는 견줄 판에서 뺀다
    }
  });
  return result;
}

/** ref가 실제로 있는 커밋을 가리키는가 — 없는 기준으로 "모두 새 개념"이라고 잘못 알리지 않게 먼저 확인한다. */
export async function refExists(root: string, ref: string): Promise<boolean> {
  try {
    await git(root, ['rev-parse', '--verify', '--quiet', `${ref}^{commit}`]);
    return true;
  } catch {
    return false;
  }
}
