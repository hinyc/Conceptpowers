// @concept:human-owns-contract @concept:concept-inline-edit @concept:settled-status
// tests/store/conceptEdit.test.ts
// 명령(edit-concept)이 쓰는 개념 본문 편집 흐름 editConceptWithNote를 검증한다.
// 검증 대상 규칙 ↔ 시나리오:
//  - human-owns-contract 불변[13] "명령으로 개념 내용을 고칠 때는 왜 고치는지 사유가 함께 있어야 한다 — 사유가
//    비어 있으면 고치지 않는다" → 사유가 비면 아무것도 바꾸지 않는다
//  - settled-status 불변[3] "확정된 초록 개념의 내용을 고치면 어느 통로로 고치든 예외 없이 검토 중으로
//    내려간다"
//    → green을 고치면 downgradedToPending=true, pending은 false
//  - concept-inline-edit 불변 "편집하지 않은 항목은 형식 표기까지 그대로 보존한다" + concept-shape 허용 "… 옛 표기 판
//    문서를 … 고칠 때 옛 판을 유지하거나 새 판으로 올리는 것"
//    → 명령으로 2판으로 올려도 손대지 않은 항목은 접두어만 뒤집혀 남고, 표기 언어가 저장되며 사유가 이력에 남는다
import { describe, it, expect, beforeEach } from 'vitest';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { writeConcept, readConcept } from '../../src/store/conceptStore.js';
import { editConceptWithNote } from '../../src/store/conceptEdit.js';
import { readHistory } from '../../src/drift/history.js';

const base = {
  slug: 'admin-role',
  group: 'auth',
  category: ['role'],
  title: 'Admin Role',
  description: { definition: 'd' },
  purpose: { reason: 'r' },
  actions: {},
  principle: {},
};
let root: string;
beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'cp-edit-'));
});

describe('editConceptWithNote', () => {
  it('확정된 개념을 고치면 검토 중으로 내려간다 [규칙: 확정된 개념을 고치면 검토 중으로]', async () => {
    await writeConcept(root, { ...base, status: 'green' });
    const r = await editConceptWithNote(root, 'admin-role', { title: 'New' }, '용어 정리');
    expect(r.downgradedToPending).toBe(true);
    expect(r.concept.status).toBe('pending');
    expect(r.concept.title).toBe('New');
  });

  it('검토 중 개념은 내려가지 않았다고 알린다 [규칙: 확정된 개념을 고치면 검토 중으로]', async () => {
    await writeConcept(root, { ...base, status: 'pending' });
    const r = await editConceptWithNote(root, 'admin-role', { title: 'New' }, '수정');
    expect(r.downgradedToPending).toBe(false);
  });

  it('사유가 비면 아무것도 바꾸지 않는다 [규칙: 명령으로 고칠 때 사유가 비면 고치지 않는다]', async () => {
    await writeConcept(root, base);
    await expect(editConceptWithNote(root, 'admin-role', { title: 'New' }, '  ')).rejects.toThrow(
      /reason/
    );
    expect((await readConcept(root, 'admin-role'))?.title).toBe('Admin Role');
    expect(await readHistory(root)).toEqual([]);
  });

  it('명령으로 2판으로 올리면 손대지 않은 항목을 뒤집고 표기 언어와 사유를 남긴다', async () => {
    await writeConcept(root, {
      ...base,
      category: ['role'],
      notationVersion: 1,
      state: { managed: ['formal: 권한: 사용자 -> 참거짓'] },
      principle: { immutableRules: ['formal: always: 권한(관리자) = true'] },
    });
    const r = await editConceptWithNote(
      root,
      'admin-role',
      {
        notationVersion: 2,
        notationLanguage: 'ko',
        principle: { immutableRules: ['항상: 권한(관리자) = 참'] },
      },
      '표기 2판으로 옮김'
    );
    expect(r.concept).toMatchObject({
      notationVersion: 2,
      notationLanguage: 'ko',
      state: { managed: ['권한: 사용자 -> 참거짓'] },
      principle: { immutableRules: ['항상: 권한(관리자) = 참'], operationalPrinciple: [] },
    });
    expect((await readHistory(root)).map((h) => h.reason)).toEqual(['표기 2판으로 옮김']);
  });

  it('없는 개념은 에러를 던진다', async () => {
    await expect(editConceptWithNote(root, 'ghost', { title: 'x' }, '사유')).rejects.toThrow(
      /not found/
    );
  });
});
