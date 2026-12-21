// @concept:settled-status
// src/concept/approve.ts
// 미승인(red) 개념을 초록으로 올린다. 사람의 명시적 요청은 자동 승인이 켜져 있으면
// 별도 승인 에이전트의 통과로 갈음한다(conceptpowers:update-concepts).
import { readConcept, setConceptStatus } from '../store/conceptStore.js';
import type { Concept } from '../schema/concept.js';

// approve는 red→green 전용이다. green(이미 승인)·pending(일관성 검사로 정착)에는
// 적용하지 않고 명확히 거부해, README가 약속한 "red 개념을 승급" 불변식을 코드로 보장한다.
export async function approveConcept(root: string, slug: string): Promise<Concept> {
  const concept = await readConcept(root, slug);
  if (!concept) throw new Error(`Concept not found: ${slug}`);
  if (concept.status !== 'red') {
    throw new Error(
      concept.status === 'green'
        ? `Concept already approved (green): ${slug}`
        : `Cannot approve a pending concept: ${slug} — approve promotes red→green; ` +
            `a pending concept settles to green via a passing consistency check and the user's confirmation.`
    );
  }
  return setConceptStatus(root, slug, 'green');
}
