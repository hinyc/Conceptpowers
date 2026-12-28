// @concept:settled-status @concept:globally-unique-slug @concept:human-owns-contract @concept:concept-inline-edit @concept:viewer-readability @concept:concept-provenance
// tests/store/conceptStore.test.ts
// 개념 본문의 저장·읽기와 상태 전이 가드를 검증한다.
// 검증 대상 규칙 ↔ 시나리오:
//  - globally-unique-slug 불변[0] "개념 이름표는 개념들 사이에서, 기능 이름표는 기능들 사이에서 유일하다 —
//    묶음이 달라도 같은 벌 안에서는 두 번 쓸 수 없다" → slug 존재 여부를 전역으로 판단 / 다른 그룹에 동일 slug
//    쓰기 거부 / 동일 경로 덮어쓰기 허용
//  - settled-status 불변[2] "상태만 바꿀 때 초록은 내릴 수 없고 빨강은 승인으로만 초록이 된다"
//    → settled green은 다른 상태로 전이할 수 없다 / 미승인 red는 pending으로 되돌릴 수 없다
//  - settled-status 구성요소[1] "노랑: 검토 중인 초안 — 검토가 끝나면 초록이 된다"
//    → pending은 green/red로 정착할 수 있다 / 동일 상태 전이는 idempotent
//  - human-owns-contract 불변[1] "자동 승인이 꺼져 있으면 개념 문서의 내용 변경은 반드시 사람의 확인을 거친다"
//    + settled-status 불변[3] "확정된 초록 개념의 내용을 고치면 어느 통로로 고치든 예외 없이 검토 중으로
//    내려간다"
//    → editConceptContent: green을 편집하면 pending으로 내려간다 / pending·red는 상태를 유지한다
//  - concept-inline-edit 허용[1] "확정된 개념이 검토 중으로 내려간 사실을 저장 직후 알리는 것"
//    → 편집 결과가 내려갔는지(downgradedToPending)를 함께 돌려준다 — pending·red 편집은 거짓
//  - human-owns-contract 불변[14] "자동 추론한 빨강 제안은 규칙이 아니다 — 사람이 승인하거나, 자동 승인이 켜져
//    있을 때 승인 에이전트가 통과시켜야 개념의 규칙이 되고, 그 전에는 코드를 다스리지 않는다"
//    → red는 편집해도 red로 남는다(편집이 승인을 대신하지 않는다) / 미승인 red는 pending으로 되돌릴 수 없다
//    (red가 벗어나는 길은 승인으로 green이 되는 것뿐) — 승인 명령 자체의 가드는 approve 테스트가 맡는다
//  - concept-inline-edit 제한[0] "이름표·묶음(주소가 되는 값)이나 승인 상태를 편집 저장에 끼워 넣는 것 — 승인
//    상태는 별도 절차로만 바뀐다" (고칠 수 있는 것과 없는 것의 구분은 관리 대상[0])
//    → slug/group/status 변경 시도는 무시한다 / 런타임 임의 키는 무시한다
//  - concept-inline-edit 불변[0] "분류·정의·존재 이유 중 하나라도 비어 있으면 저장하지 않고 어디가 비었는지
//    알려준다"
//    → 스키마 위반(빈 definition)은 거부한다
//  - 상위 기준 문서(갈아 끼우기 방식) "방식: 옆에 임시 파일을 만들어 다 채운 뒤 이름 바꾸기 한 번으로 교체한다"
//    + "임시 파일 이름이 이미 있으면 그것을 따라가지 않고 실패시킨다" → 임시파일+rename 경로를 쓰고 심볼릭
//    링크를 따라가지 않는다
//  - viewer-readability 불변[3] "항목의 이름은 은유적 부제 없이 그 자체로 무엇인지 알 수 있는 평이한 이름
//    하나로 적는다" + 제한[2] "항목에 이름 말고 은유적 부제를 붙이는 것" → 부제를 patch에 실어도 저장 결과에
//    남지 않는다
//  - concept-provenance 불변[0] "모든 개념은 근거를 하나 이상 밝힌다"
//    → sources도 다른 본문 필드처럼 편집 화이트리스트에 있다 — 근거만 고쳐도 settled-status 불변[3] "확정된
//    초록 개념의 내용을 고치면 어느 통로로 고치든 예외 없이 검토 중으로 내려간다"가 그대로 적용된다(특례 없음 —
//    concept-provenance interaction "근거를 고치는 것도 다른 본문 편집과 똑같이 다뤄진다")
//  - "없는 개념은 에러를 던진다"는 대응하는 개념 규칙이 없다 — 방어적 처리다.
//  - concept-shape 허용 "새 개념을 새 표기 판으로 쓰고, 옛 표기 판 문서를 … 고칠 때 옛 판을 유지하거나 새 판으로
//    올리는 것" + concept-inline-edit 불변 "편집하지 않은 항목은 형식 표기까지 그대로 보존한다"
//    → 2판으로 올릴 때 손대지 않은 규칙 항목은 접두어만 뒤집어 뜻을 보존하고, 새로 쓴 항목은 쓴 그대로 둔다
//  - concept-shape 불변 "문서에는 쓸 때의 언어를 남기고 그 언어의 표로 읽는다" → 표기 언어도 고칠 수 있는 칸이다
//  - concept-inline-edit 허용 "… 옛 표기 판 문서는 그 판에만 있는 원자 여부와 개념 안 사건 연결도 고칠 수 있다"
//    + concept-shape 불변 "새 판에서 바뀐 규칙(… 원자 여부·개념 안 사건 연결 … 없음)"
//    → 2판 개념에 atomic·sync를 쓰면 거부한다, 옛 판에서 올릴 때는 null로 그 칸을 지울 수 있다
import { describe, it, expect, beforeEach } from 'vitest';
import {
  mkdirSync,
  mkdtempSync,
  lstatSync,
  readFileSync,
  readdirSync,
  rmSync,
  symlinkSync,
} from 'node:fs';
import { writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import {
  writeConcept,
  listConcepts,
  readConcept,
  slugExists,
  setConceptStatus,
  editConceptContent,
} from '../../src/store/conceptStore.js';
import { recordAttest } from '../../src/concept/attest.js';
import { parseConcept } from '../../src/schema/concept.js';
import { passwordKo } from '../concept/v2Samples.js';
import { readApprovedSnapshot } from '../../src/store/approvedSnapshot.js';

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
  root = mkdtempSync(join(tmpdir(), 'cp-'));
});

describe('conceptStore', () => {
  it('개념을 그룹 폴더에 쓰고 다시 읽는다', async () => {
    await writeConcept(root, base as any);
    const read = await readConcept(root, 'admin-role');
    expect(read?.title).toBe('Admin Role');
  });
  it('모든 개념을 그룹 하위까지 재귀로 나열한다', async () => {
    await writeConcept(root, base as any);
    await writeConcept(root, { ...base, slug: 'user-role', group: 'auth' } as any);
    await writeConcept(root, { ...base, slug: 'token-meter', group: 'billing' } as any);
    const all = await listConcepts(root);
    expect(all.map((c) => c.slug).sort()).toEqual(['admin-role', 'token-meter', 'user-role']);
  });
  it('slug 존재 여부를 전역으로 판단한다 (그룹 무관)', async () => {
    await writeConcept(root, base as any);
    expect(await slugExists(root, 'admin-role')).toBe(true);
    expect(await slugExists(root, 'nope')).toBe(false);
  });
  it('다른 그룹에 동일 slug 쓰기를 거부한다 (I1)', async () => {
    await writeConcept(root, { ...base, slug: 'admin-role', group: 'auth' } as any);
    await expect(
      writeConcept(root, { ...base, slug: 'admin-role', group: 'billing' } as any)
    ).rejects.toThrow('Duplicate slug');
  });
  it('동일 경로에 동일 slug 덮어쓰기는 허용한다 (I1)', async () => {
    await writeConcept(root, { ...base, slug: 'admin-role', group: 'auth', title: 'v1' } as any);
    await expect(
      writeConcept(root, { ...base, slug: 'admin-role', group: 'auth', title: 'v2' } as any)
    ).resolves.not.toThrow();
    const updated = await readConcept(root, 'admin-role');
    expect(updated?.title).toBe('v2');
  });
  it('setConceptStatus가 status를 불변으로 갱신한다', async () => {
    const qualified = {
      ...base,
      state: { managed: ['이 개념이 관리하는 대상'] },
      principle: {
        immutableRules: ['이 개념의 규칙은 열 글자 이상이다'],
        operationalPrinciple: '조건이 갖춰지면 그대로 판정된다',
      },
      sources: [{ kind: 'decision', locator: '2026-09-12', supports: '검사용 결정' }],
    };
    await writeConcept(root, qualified as any);
    expect((await readConcept(root, 'admin-role'))?.status).toBe('red');
    await recordAttest(root, parseConcept(qualified), 'pass');
    const updated = await setConceptStatus(root, 'admin-role', 'green');
    expect(updated.status).toBe('green');
    expect(updated.title).toBe('Admin Role'); // 나머지 보존
    expect((await readConcept(root, 'admin-role'))?.status).toBe('green');
  });
  it('setConceptStatus는 없는 개념에 대해 에러를 던진다', async () => {
    await expect(setConceptStatus(root, 'ghost', 'green')).rejects.toThrow('not found');
  });
  it('settled green은 다른 상태로 전이할 수 없다(가드)', async () => {
    await writeConcept(root, { ...base, status: 'green' } as any);
    await expect(setConceptStatus(root, 'admin-role', 'red')).rejects.toThrow(/transition/i);
    await expect(setConceptStatus(root, 'admin-role', 'pending')).rejects.toThrow(/transition/i);
  });
  it('미승인 red는 pending으로 되돌릴 수 없다(red→green만 허용)', async () => {
    await writeConcept(root, base as any); // 기본 red
    await expect(setConceptStatus(root, 'admin-role', 'pending')).rejects.toThrow(/transition/i);
  });
  it('pending은 green/red로 정착할 수 있다', async () => {
    await writeConcept(root, { ...base, status: 'pending' } as any);
    await expect(setConceptStatus(root, 'admin-role', 'red')).resolves.toBeTruthy();
    const qualified = {
      ...base,
      status: 'pending',
      state: { managed: ['이 개념이 관리하는 대상'] },
      principle: {
        immutableRules: ['이 개념의 규칙은 열 글자 이상이다'],
        operationalPrinciple: '조건이 갖춰지면 그대로 판정된다',
      },
      sources: [{ kind: 'decision', locator: '2026-09-12', supports: '검사용 결정' }],
    };
    await writeConcept(root, qualified as any);
    await recordAttest(root, parseConcept(qualified), 'pass');
    expect((await setConceptStatus(root, 'admin-role', 'green')).status).toBe('green');
  });
  it('동일 상태로의 전이는 허용한다(idempotent)', async () => {
    await writeConcept(root, { ...base, status: 'green' } as any);
    expect((await setConceptStatus(root, 'admin-role', 'green')).status).toBe('green');
  });
});

describe('writeConcept 원자적 저장 (상위 기준 문서: 갈아 끼우기 방식)', () => {
  it('덮어쓸 때 임시파일+rename 경로를 쓴다 — 심볼릭 링크를 따라가 다른 파일을 오염시키지 않는다', async () => {
    await writeConcept(root, { ...base, title: 'v1' } as any);
    const target = join(
      root,
      'docs',
      'conceptpowers',
      'concepts',
      'data',
      'auth',
      'admin-role.json'
    );
    // 대상 파일을 미끼 파일로 향하는 심볼릭 링크로 바꿔치기한다.
    // (미끼는 유효한 v1 내용 — 덮어쓰기 전 중복 검사가 읽어도 죽지 않아야 한다.)
    const v1 = readFileSync(target, 'utf8');
    const decoy = join(root, 'decoy.json');
    writeFileSync(decoy, v1);
    rmSync(target);
    symlinkSync(decoy, target);

    await writeConcept(root, { ...base, title: 'v2' } as any);

    // rename 기반 저장은 링크 자체를 새 일반 파일로 교체한다 — 미끼는 그대로여야 한다.
    expect(lstatSync(target).isSymbolicLink()).toBe(false);
    expect(readFileSync(decoy, 'utf8')).toBe(v1);
    expect((await readConcept(root, 'admin-role'))?.title).toBe('v2');
    // 임시파일 잔여물도 없어야 한다.
    expect(readdirSync(dirname(target)).filter((f) => f.endsWith('.tmp'))).toEqual([]);
  });
});

describe('editConceptContent', () => {
  it('본문 필드를 불변으로 교체한다', async () => {
    await writeConcept(root, { ...base, status: 'pending' } as any);
    const { concept: updated } = await editConceptContent(root, 'admin-role', {
      title: 'New Title',
      actions: { allow: ['x'], restrict: ['y'], interaction: '' },
    });
    expect(updated.title).toBe('New Title');
    expect(updated.actions.allow).toEqual(['x']);
    expect((await readConcept(root, 'admin-role'))?.title).toBe('New Title');
  });
  it('green 개념을 편집하면 pending으로 내려가고 그 사실을 함께 돌려준다(재검증 유도)', async () => {
    await writeConcept(root, { ...base, status: 'green' } as any);
    const result = await editConceptContent(root, 'admin-role', { title: 'Edited' });
    expect(result.concept.status).toBe('pending');
    // 내려갔는지는 편집한 쪽이 직접 알려 준다 — 호출자가 편집 전 상태로 추측하지 않는다
    expect(result.downgradedToPending).toBe(true);
  });
  it('pending/red 개념은 편집해도 상태를 유지하고 내려가지 않았다고 알린다', async () => {
    await writeConcept(root, { ...base, status: 'pending' } as any);
    const fromPending = await editConceptContent(root, 'admin-role', { title: 'a' });
    expect(fromPending.concept.status).toBe('pending');
    expect(fromPending.downgradedToPending).toBe(false);
    await writeConcept(root, { ...base, status: 'red' } as any);
    const fromRed = await editConceptContent(root, 'admin-role', { title: 'b' });
    expect(fromRed.concept.status).toBe('red');
    expect(fromRed.downgradedToPending).toBe(false);
  });
  it('slug/group/status 변경 시도는 무시한다', async () => {
    await writeConcept(root, { ...base, status: 'green' } as any);
    const { concept: updated } = await editConceptContent(root, 'admin-role', {
      // @ts-expect-error — 화이트리스트 밖 필드는 타입상으로도 막힌다
      slug: 'hacked',
      group: 'evil',
      status: 'green',
      title: 'ok',
    });
    expect(updated.slug).toBe('admin-role');
    expect(updated.group).toBe('auth');
    expect(updated.status).toBe('pending'); // green→pending (status 패치는 무시)
    expect(updated.title).toBe('ok');
  });
  it('스키마 위반(빈 definition)은 거부한다', async () => {
    await writeConcept(root, base as any);
    await expect(
      editConceptContent(root, 'admin-role', {
        description: { definition: '', analogy: '', components: [], example: '' },
      })
    ).rejects.toThrow();
  });
  it('런타임 임의 키(타입 우회)는 무시한다', async () => {
    await writeConcept(root, base as any);
    const { concept: updated } = await editConceptContent(root, 'admin-role', {
      hacked: 'x',
      title: 'ok',
    } as any);
    expect(updated.title).toBe('ok');
    expect((updated as any).hacked).toBeUndefined();
  });
  it('부제는 고칠 수 있는 항목이 아니라 저장 결과에 남지 않는다', async () => {
    await writeConcept(root, base as any);
    const { concept: updated } = await editConceptContent(root, 'admin-role', {
      eyebrow: '되살아나면 안 되는 부제',
      title: 'ok',
    } as any);
    expect(updated.title).toBe('ok');
    expect((updated as any).eyebrow).toBeUndefined();
  });
  it('없는 개념은 에러를 던진다', async () => {
    await expect(editConceptContent(root, 'ghost', { title: 'x' })).rejects.toThrow('not found');
  });
  it('sources도 편집 가능한 필드다', async () => {
    await writeConcept(root, { ...base, status: 'pending' } as any);
    const { concept: updated } = await editConceptContent(root, 'admin-role', {
      sources: [{ kind: 'decision', locator: '2026-09-12', supports: '테스트 근거' }],
    });
    expect(updated.sources).toEqual([
      { kind: 'decision', path: '', locator: '2026-09-12', supports: '테스트 근거' },
    ]);
  });
  it('sources만 고쳐도 다른 필드와 똑같이 green이 pending으로 내려간다(특례 없음)', async () => {
    await writeConcept(root, { ...base, status: 'green' } as any);
    const { concept: updated } = await editConceptContent(root, 'admin-role', {
      sources: [{ kind: 'decision', locator: '2026-09-12', supports: '테스트 근거' }],
    });
    expect(updated.status).toBe('pending');
  });
});

describe('표기 2판 쓰기', () => {
  const SOURCES = [{ kind: 'decision', supports: '시범' }];
  const passwordV1 = {
    slug: 'password',
    category: ['behavior'],
    title: '비밀번호',
    notationVersion: 1,
    description: { definition: '사용자를 비밀번호로 확인한다' },
    purpose: { reason: '비밀번호를 아는 사람만 그 사용자로 인정해야 한다' },
    state: { managed: ['formal: 비밀번호: 사용자 -> 문자열'] },
    actions: {
      signatures: ['설정(u: 사용자, p: 문자열) -> success | failure "이미 있음"'],
      allow: [
        'formal: 설정(u, p) if 충분히강함(p)',
        '충분히강함: 여덟 글자 이상이고 글자 종류가 둘 이상이다',
      ],
      restrict: ['formal: 설정(u, p) if 비밀번호(u) != null -> failure "이미 있음"'],
    },
    principle: {
      immutableRules: ['formal: after 설정(u, p) -> success: 비밀번호(u) = p'],
      operationalPrinciple: 'formal: after 설정(u, p): 설정(u, p) -> failure "이미 있음"',
    },
    sources: SOURCES,
  };
  const upgrade = {
    notationVersion: 2,
    notationLanguage: 'ko',
    actions: {
      signatures: ['설정(u: 사용자, p: 문자열) → 완료 | 실패 "이미 있음"'],
      allow: [
        '설정(u, p) 조건: 충분히강함(p)',
        '충분히강함: 여덟 글자 이상이고 글자 종류가 둘 이상이다',
      ],
      restrict: ['설정(u, p) 조건: 비밀번호(u) ≠ 없음 → 실패 "이미 있음"'],
    },
    principle: {
      immutableRules: ['설정(u, p) 뒤: 비밀번호(u) = p'],
      operationalPrinciple: ['설정(u, p) 뒤 설정(u, p) → 실패 "이미 있음"'],
    },
  };

  it('초록 1판을 2판으로 고치면 검토 중이며 바로 전 1판 승인본을 보관한다', async () => {
    const before = await writeConcept(root, { ...passwordV1, status: 'green' });
    const { concept } = await editConceptContent(root, 'password', upgrade as never);
    expect(concept).toMatchObject({ notationVersion: 2, status: 'pending' });
    expect((await readApprovedSnapshot(root, 'password'))?.concept).toEqual(before);
  });

  it('2판으로 올릴 때 손대지 않은 규칙 항목만 접두어를 뒤집는다 (validateWrite)', async () => {
    await writeConcept(root, passwordV1);
    const { concept } = await editConceptContent(root, 'password', upgrade as never);
    expect(concept.notationVersion).toBe(2);
    expect(concept.state.managed).toEqual(['비밀번호: 사용자 -> 문자열']);
    expect(concept.actions.allow).toEqual([
      '설정(u, p) 조건: 충분히강함(p)',
      'plain: 충분히강함: 여덟 글자 이상이고 글자 종류가 둘 이상이다',
    ]);
    expect(concept.principle.operationalPrinciple).toEqual(upgrade.principle.operationalPrinciple);
    expect(await readConcept(root, 'password')).toEqual(concept);
  });

  it('표기 언어(notationLanguage)는 고칠 수 있는 칸이다', async () => {
    await writeConcept(root, passwordV1);
    await editConceptContent(root, 'password', upgrade as never);
    const { concept } = await editConceptContent(root, 'password', {
      notationLanguage: 'en',
      actions: {
        signatures: ['설정(u: 사용자, p: 문자열) -> 완료 | failure "이미 있음"'],
        allow: ['설정(u, p) where: 충분히강함(p)'],
        restrict: ['설정(u, p) where: 비밀번호(u) != none → failure "이미 있음"'],
      },
      principle: {
        immutableRules: [
          'after 설정(u, p): 비밀번호(u) = p',
          'plain: 충분히강함: 여덟 글자 이상이고 글자 종류가 둘 이상이다',
        ],
        operationalPrinciple: ['after 설정(u, p), 설정(u, p) → failure "이미 있음"'],
      },
    });
    expect(concept.notationLanguage).toBe('en');
    expect((await readConcept(root, 'password'))?.notationLanguage).toBe('en');
  });

  it('2판 개념에 atomic·sync를 쓰면 거부하고 파일을 바꾸지 않는다', async () => {
    await writeConcept(root, passwordV1);
    const upgraded = (await editConceptContent(root, 'password', upgrade as never)).concept;
    await expect(editConceptContent(root, 'password', { atomic: true })).rejects.toThrow(
      /Version 2 concepts have no atomic field/
    );
    const sync = [{ name: 'x', when: '설정(u, p)', then: ['설정(u, p)'] }];
    await expect(editConceptContent(root, 'password', { sync })).rejects.toThrow(
      /Version 2 concepts have no sync field/
    );
    await expect(writeConcept(root, { ...upgraded, atomic: false })).rejects.toThrow(/atomic/);
    expect(await readConcept(root, 'password')).toEqual(upgraded);
  });

  it('옛 판의 atomic·sync는 null로 지워야 2판으로 올라간다', async () => {
    const sync = [{ name: '알림', when: '설정(u, p)', then: ['설정(u, p)'] }];
    await writeConcept(root, { ...passwordV1, atomic: true, sync });
    await expect(editConceptContent(root, 'password', upgrade as never)).rejects.toThrow(/atomic/);
    const { concept } = await editConceptContent(root, 'password', {
      ...upgrade,
      atomic: null,
      sync: null,
    } as never);
    expect(concept.notationVersion).toBe(2);
    expect('atomic' in concept || 'sync' in concept).toBe(false);
  });

  it('모르는 판 문서를 2판으로 다시 쓸 때는 접두어를 뒤집지 않고 쓴 그대로 둔다 (validateWrite)', async () => {
    const dir = join(root, 'docs/conceptpowers/concepts/data');
    mkdirSync(dir, { recursive: true });
    writeFileSync(
      join(dir, 'password.json'),
      JSON.stringify({ ...passwordKo, notationVersion: 3 })
    );
    const written = await writeConcept(root, passwordKo);
    expect(written).toMatchObject({
      notationVersion: 2,
      state: passwordKo.state,
      principle: passwordKo.principle,
    });
    expect(written.actions.restrict).toEqual(
      (passwordKo.actions as { restrict: string[] }).restrict
    );
  });

  it('1판·판 표시 없는 문서로 남는 편집에서는 atomic·sync를 null로 지울 수 없다', async () => {
    const sync = [{ name: '알림', when: '설정(u, p)', then: ['설정(u, p)'] }];
    await writeConcept(root, { ...passwordV1, atomic: true, sync });
    await writeConcept(root, { ...base, atomic: true });
    const v1 = await readConcept(root, 'password');
    const unversioned = await readConcept(root, 'admin-role');
    await expect(editConceptContent(root, 'password', { atomic: null })).rejects.toThrow(/atomic/);
    await expect(editConceptContent(root, 'password', { sync: null })).rejects.toThrow(/sync/);
    await expect(editConceptContent(root, 'admin-role', { atomic: null })).rejects.toThrow(
      /atomic/
    );
    expect(await readConcept(root, 'password')).toEqual(v1);
    expect(await readConcept(root, 'admin-role')).toEqual(unversioned);
  });
});
