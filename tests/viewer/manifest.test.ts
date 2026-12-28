// @concept:generated-not-hand-edited @concept:feature-spec-bridge @concept:globally-unique-slug
// tests/viewer/manifest.test.ts
// 뷰어 색인(buildManifest)을 검증한다.
// 검증 대상 규칙 ↔ 시나리오 (개념 문장):
//  - generated-not-hand-edited 정의 "원본(사람이 고치는 곳)에서 자동으로 만들어지는 생성물 — 뷰어 화면 파일, 배포용
//    실행 파일 같은 것 — 은 손으로 고치지 않는다"
//    → 개념은 원본 JSON의 상대 주소를 담고 기능은 상세 화면에 쓸 본문을 담는다
//  - globally-unique-slug 허용 "묶음 구조와 무관하게 이름표만으로 개념이나 기능을 찾아가는 것"
//    → 그룹 없는 개념 URL은 ../data/<slug>.json
//  - concept-code-mapping 정의 "그 표식을 거꾸로 모으면 개념 하나가 어느 파일들에 구현돼 있는지가 드러나고"
//    → 개념 엔트리의 codeLinks는 concept.codeLinks ∪ mapping이다 / mapping이 없으면 codeLinks만
//  - feature-spec-bridge 불변[3] "기능을 보여주는 자리에는 그 기능이 따르는 개념이 하나도 빠짐없이 함께 드러나고 그
//    개념으로 바로 건너갈 수 있다"
//    → 기능 엔트리가 따르는 개념 이름표를 전부 담는다
//    → (불변에서 따라 나오는 경계) 건너갈 곳이 없는(정의되지 않은) 개념 참조는 담지 않는다
//  - output-locale 불변[0] "사람이 읽을 산출물은 프로젝트에 설정된 언어로 쓴다 — … 사용자에게 보이는 안내가 여기에
//    들고" → manifest가 locale을 담아 화면 언어의 근거가 된다
import { describe, it, expect } from 'vitest';
import { buildManifest } from '../../src/viewer/manifest.js';
import { parseStoredConcept, type Concept } from '../../src/schema/concept.js';
import type { Feature } from '../../src/schema/feature.js';

const concept = (slug: string, group = ''): Concept =>
  ({
    slug,
    group,
    category: ['role'],
    title: slug.toUpperCase(),
    status: 'green',
    description: { definition: 'd', analogy: '', components: [], example: '' },
    purpose: { reason: 'r', benefits: [], vision: '', painPoints: [] },
    actions: { allow: [], restrict: [], interaction: '' },
    principle: { immutableRules: [], tradeoffs: '', lifecycle: [] },
    relations: { prev: '', next: '', related: [] },
    codeLinks: [],
  }) as Concept;

const feature = (slug: string, concepts: string[], codePaths: string[] = [], group = ''): Feature =>
  ({
    slug,
    group,
    title: slug,
    description: slug + ' 설명',
    concepts,
    codePaths,
  }) as Feature;

describe('buildManifest', () => {
  it('locale와 그래프 데이터를 담는다 [규칙: 사용자에게 보이는 안내는 프로젝트에 설정된 언어로 쓴다]', () => {
    const m = buildManifest([concept('auth')], [feature('login', ['auth'])], 'en');
    expect(m.version).toBe(1);
    expect(m.locale).toBe('en');
    expect(m.graph.nodes.some((n) => n.id === 'c:auth')).toBe(true);
    // 그래프는 기능을 기준으로 잇는다(knowledge-graph-view) — 기능 노드와 기능→개념 엣지도 담는다
    expect(m.graph.nodes.some((n) => n.id === 'f:login')).toBe(true);
    expect(m.graph.edges).toContainEqual({
      source: 'f:login',
      target: 'c:auth',
      kind: 'feature-concept',
    });
  });
  it('개념 엔트리는 data/*.json 상대 URL과 메타를 가진다 [규칙: 생성물은 원본에서 만들어진다]', () => {
    const m = buildManifest([concept('admin-role', 'auth')], [], 'ko');
    expect(m.concepts[0]).toMatchObject({
      slug: 'admin-role',
      group: 'auth',
      title: 'ADMIN-ROLE',
      status: 'green',
      category: ['role'],
      url: '../data/auth/admin-role.json',
    });
  });
  it('그룹 없는 개념 URL은 ../data/<slug>.json [규칙: 묶음 구조와 무관하게 이름표만으로 찾아간다]', () => {
    const m = buildManifest([concept('solo')], [], 'ko');
    expect(m.concepts[0].url).toBe('../data/solo.json');
  });
  it('1판의 원자 표시는 빼고 현지화한 오류 위치를 싣는다', () => {
    const c = parseStoredConcept({
      ...concept('atomic'),
      atomic: true,
      notationVersion: 1,
      state: { managed: ['formal: invalid declaration'] },
    });
    const m = buildManifest([c, concept('ordinary')], [], 'en');
    expect(m.concepts[0]).toMatchObject({
      notationIssues: [
        {
          field: 'state.managed[0]',
          position: expect.any(Number),
          message: expect.stringContaining('Expected'),
        },
      ],
    });
    for (const entry of m.concepts) expect(entry).not.toHaveProperty('atomic');
    expect(JSON.stringify(m)).not.toContain('formal: invalid declaration');
  });
  it('2판 문서의 오류 코드와 항목 위치를 담는다', () => {
    const c = parseStoredConcept({
      ...concept('sample'),
      category: ['behavior'],
      notationVersion: 2,
      notationLanguage: 'ko',
      state: { managed: ['invalid declaration'] },
    });
    expect(buildManifest([c], [], 'ko').concepts[0].notationIssues).toContainEqual(
      expect.objectContaining({ field: 'state.managed[0]', code: expect.stringMatching(/^E_/) })
    );
  });
  it('기능의 개념 목록과 코드 경로를 담는다', () => {
    const m = buildManifest(
      [concept('auth'), concept('session')],
      [feature('login', ['auth', 'session'], ['a.ts', 'b.ts'], 'flows')],
      'ko'
    );
    expect(m.features[0]).toEqual({
      slug: 'login',
      group: 'flows',
      title: 'login',
      description: 'login 설명',
      concepts: ['auth', 'session'],
      codePaths: ['a.ts', 'b.ts'],
    });
  });
  it('2판 기능 상세와 비교에 쓸 본문 전체를 담는다', () => {
    const f: Feature = {
      ...feature('login', ['auth'], ['a.ts']),
      notationVersion: 2,
      notationLanguage: 'ko',
      status: 'pending',
      purpose: '사용자를 확인한다',
      conceptNames: { 인증: 'auth' },
      syncs: [{ name: '확인', when: '인증.요청(u) → 완료', then: ['인증.확인(u)'] }],
      operationalPrinciple: ['요청 뒤 확인'],
      sources: [{ kind: 'decision', supports: '인증 원칙' }],
    };
    expect(buildManifest([concept('auth')], [f], 'ko').features).toEqual([f]);
  });
  it('정의되지 않은 개념을 가리키는 참조는 딱지로 담지 않는다 [규칙: 따르는 개념으로 바로 건너갈 수 있다]', () => {
    const m = buildManifest([concept('auth')], [feature('login', ['auth', 'ghost'])], 'ko');
    expect(m.features[0].concepts).toEqual(['auth']);
  });
  it('개념 엔트리는 codeLinks(concept.codeLinks ∪ mapping)를 담는다 [규칙: 표식을 거꾸로 모으면 개념이 구현된 파일이 드러난다]', () => {
    const c = { ...concept('auth'), codeLinks: ['src/a.ts'] } as Concept;
    const m = buildManifest([c], [], 'ko', { auth: ['src/b.ts'] });
    expect(m.concepts[0].codeLinks.sort()).toEqual(['src/a.ts', 'src/b.ts']);
  });
  it('mapping이 없으면 codeLinks는 concept.codeLinks만 담는다', () => {
    const c = { ...concept('auth'), codeLinks: ['src/a.ts'] } as Concept;
    const m = buildManifest([c], [], 'ko');
    expect(m.concepts[0].codeLinks).toEqual(['src/a.ts']);
  });
});
