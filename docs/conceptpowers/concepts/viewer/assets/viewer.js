// @concept:pending-diff @concept:home-search @concept:knowledge-graph-view @concept:concept-inline-edit @concept:settled-status @concept:viewer-readability @concept:feature-spec-bridge @concept:globally-unique-slug @concept:concept-provenance @concept:output-locale
// assets/viewer.js — Conceptpowers 단일 뷰어(SPA). 의존성 0.
// 기능은 manifest.json에서 읽고 개념 본문은 data/*.json에서 가져온다.
// 해시 라우트: #/ (목록) · #/group/:g(/:featureSlug) (목록의 그룹 위치·기능 색인 줄) ·
// #/concept/:slug · #/feature/:slug · #/graph(/:focusSlug).
'use strict';

var I18N = {
  ko: {
    appTitle: '개념 목록',
    description: '설명',
    purpose: '목적',
    managedState: '관리 대상',
    actionSignatures: '행동 시그니처',
    formalNotation: '형식 표기',
    enableNotation: '형식 표기 1판 사용',
    unsupportedNotation: '지원되지 않는 형식 표기 버전',
    notationErrors: '형식 표기 오류',
    typeParameters: '타입 매개변수',
    atomic: '원자 개념',
    kwConcept: '개념',
    kwFeature: '기능',
    kwPurpose: '목적',
    kwState: '상태',
    kwActions: '행동',
    kwAllow: '허용',
    kwRestrict: '제한',
    kwImmutable: '불변',
    kwPrinciple: '작동 원리',
    notationHintV2: '2판 규칙은 접두어 없이 씁니다. 기준은 “plain: 이름: 문장”으로, 작동 원리는 한 줄에 한 장면씩 씁니다.',
    notationHint:
      '형식 규칙은 “formal: ”로 시작합니다. “formal: ”나 “plain: ”로 시작하는 평문 앞에는 “plain: ”를 붙입니다.',
    sync: 'sync',
    syncName: '이름',
    addSync: 'sync 추가',
    removeSync: 'sync 삭제',
    allow: '허용 행동',
    restrict: '제한 행동',
    principle: '운영 원칙',
    conceptList: '개념 목록',
    colStatus: '상태',
    colCode: '코드',
    colTitle: '제목',
    colGroup: '묶음',
    statusApproved: '승인됨',
    statusUnapproved: '미승인',
    aliases: '별칭',
    statusPending: '보류',
    featureList: '기능 목록',
    uses: '쓰는 개념',
    featureSync: '맞물림',
    featureWhen: '언제',
    featureWhere: '조건',
    featureThen: '그러면',
    featureDescription: '설명',
    featureNoApproved: '이 기능은 비교할 승인본이 없습니다.',
    documentLanguage: '표기 언어',
    relatedFeatures: '관련 기능',
    relatedConcepts: '관련 개념',
    implementationPaths: '구현 경로',
    graphTitle: '지식 그래프',
    openGraph: '지식 그래프 보기',
    featureNode: '기능',
    conceptNode: '개념',
    fileNode: '파일',
    allConcepts: '전체 보기',
    focusHint: '기능이나 개념을 선택하면 연관 그래프만 표시됩니다.',
    goTo: '바로가기 →',
    copyPath: '경로 복사',
    copied: '복사됨',
    copyFailed: '복사 실패',
    home: '홈',
    fitWidth: '폭맞춤',
    fitPage: '쪽맞춤',
    zoomLabel: '배율',
    searchPh: '검색 — 개념 · 기능 · 파일 경로(@concept 색인)',
    noResults: '검색 결과가 없습니다.',
    fileResults: '파일 (@concept 색인)',
    architecture: '아키텍처',
    infra: '인프라',
    docEmpty: '아직 작성되지 않았습니다 — 이 문서는 사용자가 직접 채웁니다.',
    back: '개념 목록',
    empty: '아직 개념이 없습니다.',
    loadError: '데이터를 불러오지 못했습니다.',
    notFound: '대상을 찾을 수 없습니다.',
    edit: '편집',
    save: '저장',
    cancel: '취소',
    setStatus: '상태 변경',
    saved: '저장됨',
    saveFailed: '저장 실패',
    statusGreen: '승인(green)',
    statusYellow: '보류(pending)',
    statusRed: '미승인(red)',
    greenSettled: 'green은 정착 상태라 강등할 수 없습니다(사람이 직접 JSON 편집 시에만).',
    settleBlockedTitle: '지금은 승인(green)할 수 없습니다',
    blockerNoAttest:
      '정합성 검사 증빙이 없습니다. 정합성 검사를 한 뒤 증빙을 남겨야 승인할 수 있습니다.',
    blockerStaleAttest:
      '정합성 검사 뒤에 개념 내용이 바뀌었습니다. 다시 검사하고 증빙을 남겨야 승인할 수 있습니다.',
    blockerConflict:
      '가장 최근 정합성 검사에서 충돌이 나왔습니다. 충돌을 해결한 뒤 다시 검사해야 합니다.',
    blockerPendingConflict:
      '풀리지 않은 충돌이 기록되어 있습니다. 다시 검사에 통과해도 이 기록은 남으므로, 충돌을 푼 뒤 resolve-conflict 명령으로 사유를 지워야 승인할 수 있습니다.',
    blockerAttestScope:
      '정합성 검사 뒤에 견줘야 할 개념이 늘었습니다. 빠진 개념까지 다시 검사하고 증빙을 남겨야 승인할 수 있습니다',
    blockerQuality: '개념에 꼭 채워야 할 항목이 비어 있습니다',
    statusNotApplied:
      '요청은 보냈지만 상태가 바뀌지 않았습니다. 화면을 새로 고쳐 실제 상태를 확인하세요.',
    downgradedNotice:
      '내용이 바뀌어 상태가 보류(pending)로 내려갔습니다. 다음 세션에서 일관성 재검토 후 승인됩니다.',
    title: '제목',
    definition: '정의',
    analogy: '비유',
    components: '구성요소',
    example: '예시',
    reason: '이유',
    problem: '문제',
    risk: '위험',
    expectedBenefit: '기대 효과',
    reasonHint:
      '첫 줄에 핵심을 한 문장으로 쓰세요. 필요하면 다음 줄부터 “- 문제 — …”, “- 위험 — …”, “- 기대 효과 — …”를 한 줄씩 덧붙이세요.',
    legacyPurpose: '기존 목적 항목',
    benefits: '이점',
    vision: '비전',
    painPoints: '문제점',
    interaction: '상호작용',
    immutableRules: '불변 규칙',
    operationalPrinciple: '작동 원리',
    tradeoffs: '트레이드오프',
    lifecycle: '생명주기',
    relatedSlugs: '관련 개념(slug)',
    category: '분류',
    codeLinksLabel: '코드 경로',
    sourcesLabel: '근거',
    sourceLinesHint: '한 줄에 하나씩 — code|reference|decision | 경로 | 좌표 | 뒷받침',
    sourceKind_code: '코드',
    sourceKind_reference: '참고자료',
    sourceKind_decision: '사람의 결정',
    linesHint: '한 줄에 하나씩',
    sidebarOpenLabel: '개념 목록 열기',
    sidebarCloseLabel: '개념 목록 닫기',
    closeSidebar: '닫기',
    sidebarSearchPh: '개념 검색',
    topnavLabel: '묶음 메뉴',
    projectBarLabel: '프로젝트',
    diffTitle: '승인본과 달라진 점',
    diffLoading: '승인본과 비교하는 중…',
    diffAdded: '추가',
    diffRemoved: '삭제',
    diffChanged: '수정',
    diffReordered: '순서 변경',
    diffBefore: '고치기 전',
    diffAfter: '지금',
    diffPrev: '이전 개념',
    diffNext: '다음 개념',
    diffSavedAt: '승인본 저장',
    diffSummary: '추가 {added}건 · 삭제 {removed}건 · 수정 {changed}건',
    diffNoApproved:
      '비교할 승인본이 없습니다. 처음 작성 중이거나 이 기능이 생기기 전에 수정된 개념입니다.',
    diffUnavailable: '지금은 승인본을 불러올 수 없어 비교하지 못했습니다.',
    diffReasonServer: '뷰어 서버에 연결되지 않았습니다(정적 배포이거나 서버가 꺼져 있습니다).',
    diffReasonUnreadable: '승인본 파일을 읽을 수 없습니다.',
    diffReasonOther: '서버가 오류를 돌려주었습니다.',
    diffSame: '승인본과 내용이 같습니다.',
  },
  en: {
    appTitle: 'Concepts',
    description: 'Description',
    purpose: 'Purpose',
    managedState: 'Managed state',
    actionSignatures: 'Action signatures',
    formalNotation: 'Formal notation',
    enableNotation: 'Enable formal notation v1',
    unsupportedNotation: 'Unsupported formal notation version',
    notationErrors: 'Formal notation errors',
    typeParameters: 'Type parameters',
    atomic: 'Atomic concept',
    kwConcept: 'concept',
    kwFeature: 'feature',
    kwPurpose: 'purpose',
    kwState: 'state',
    kwActions: 'actions',
    kwAllow: 'allow',
    kwRestrict: 'restrict',
    kwImmutable: 'immutable',
    kwPrinciple: 'principle',
    notationHintV2: 'Write v2 rules without a prefix. Use “plain: name: statement” for criteria and one scene per line for the principle.',
    notationHint:
      'Start formal rules with “formal: ”. Add “plain: ” before prose that starts with “formal: ” or “plain: ”.',
    sync: 'sync',
    syncName: 'Name',
    addSync: 'Add sync',
    removeSync: 'Remove sync',
    allow: 'Allowed',
    restrict: 'Restricted',
    principle: 'Operating Principles',
    conceptList: 'Concepts',
    colStatus: 'Status',
    colCode: 'Code',
    colTitle: 'Title',
    colGroup: 'Group',
    statusApproved: 'Approved',
    statusUnapproved: 'Unapproved',
    aliases: 'Aliases',
    statusPending: 'Pending',
    featureList: 'Features',
    uses: 'uses',
    featureSync: 'sync',
    featureWhen: 'when',
    featureWhere: 'where',
    featureThen: 'then',
    featureDescription: 'Description',
    featureNoApproved: 'There is no approved version of this feature to compare.',
    documentLanguage: 'Notation language',
    relatedFeatures: 'Related Features',
    relatedConcepts: 'Related Concepts',
    implementationPaths: 'Implementation',
    graphTitle: 'Knowledge Graph',
    openGraph: 'View Knowledge Graph',
    featureNode: 'Feature',
    conceptNode: 'Concept',
    fileNode: 'File',
    allConcepts: 'Show all',
    focusHint: 'Pick a feature or concept to show only its related graph.',
    goTo: 'Open →',
    copyPath: 'Copy path',
    copied: 'Copied',
    copyFailed: 'Copy failed',
    home: 'Home',
    fitWidth: 'Fit width',
    fitPage: 'Fit page',
    zoomLabel: 'Zoom',
    searchPh: 'Search — concepts · features · file paths (@concept index)',
    noResults: 'No results.',
    fileResults: 'Files (@concept index)',
    architecture: 'Architecture',
    infra: 'Infrastructure',
    docEmpty: 'Not written yet — this document is user-authored.',
    back: 'Concepts',
    empty: 'No concepts yet.',
    loadError: 'Failed to load data.',
    notFound: 'Not found.',
    edit: 'Edit',
    save: 'Save',
    cancel: 'Cancel',
    setStatus: 'Change status',
    saved: 'Saved',
    saveFailed: 'Save failed',
    statusGreen: 'Approve (green)',
    statusYellow: 'Pending',
    statusRed: 'Unapprove (red)',
    greenSettled: 'green is settled and cannot be demoted (only by editing the JSON directly).',
    settleBlockedTitle: 'Cannot approve (green) right now',
    blockerNoAttest:
      'There is no consistency-check evidence. Run the consistency check and record it before approving.',
    blockerStaleAttest:
      'The concept changed after its consistency check. Re-check it and record the evidence before approving.',
    blockerConflict:
      'The latest consistency check found a conflict. Resolve it and check again before approving.',
    blockerPendingConflict:
      'An unresolved conflict is on record. Passing the check again does not clear it: after resolving the conflict, clear the reason with the resolve-conflict command, then approve.',
    blockerAttestScope:
      'More concepts need comparing since the consistency check. Re-check including the missing concepts and record the evidence before approving',
    blockerQuality: 'Required parts of the concept are missing',
    statusNotApplied:
      'The request was sent but the status did not change. Reload the page to see the real status.',
    downgradedNotice:
      'Content changed, so status was lowered to pending. It will be re-approved after a consistency re-check next session.',
    title: 'Title',
    definition: 'Definition',
    analogy: 'Analogy',
    components: 'Components',
    example: 'Example',
    reason: 'Reason',
    problem: 'Problem',
    risk: 'Risk',
    expectedBenefit: 'Expected benefit',
    reasonHint:
      'Start with one sentence on the first line. Optionally add “- Problem — …”, “- Risk — …” or “- Expected benefit — …” on separate lines.',
    legacyPurpose: 'Legacy purpose fields',
    benefits: 'Benefits',
    vision: 'Vision',
    painPoints: 'Pain points',
    interaction: 'Interaction',
    immutableRules: 'Immutable rules',
    operationalPrinciple: 'Operational principle',
    tradeoffs: 'Trade-offs',
    lifecycle: 'Lifecycle',
    relatedSlugs: 'Related concepts (slug)',
    category: 'Category',
    codeLinksLabel: 'Code paths',
    sourcesLabel: 'Sources',
    sourceLinesHint: 'one per line — kind | path | locator | supports',
    sourceKind_code: 'Code',
    sourceKind_reference: 'Reference',
    sourceKind_decision: 'Decision',
    linesHint: 'one per line',
    sidebarOpenLabel: 'Open concept list',
    sidebarCloseLabel: 'Close concept list',
    closeSidebar: 'Close',
    sidebarSearchPh: 'Search concepts',
    topnavLabel: 'Group menu',
    projectBarLabel: 'Project',
    diffTitle: 'Changes from the approved version',
    diffLoading: 'Comparing with the approved version…',
    diffAdded: 'Added',
    diffRemoved: 'Removed',
    diffChanged: 'Changed',
    diffReordered: 'Order changed',
    diffBefore: 'Before',
    diffAfter: 'Now',
    diffPrev: 'Previous concept',
    diffNext: 'Next concept',
    diffSavedAt: 'Approved version saved',
    diffSummary: '{added} added · {removed} removed · {changed} changed',
    diffNoApproved:
      'There is no approved version to compare. This concept is still being drafted, or was edited before this feature existed.',
    diffUnavailable: 'The approved version could not be loaded, so no comparison was made.',
    diffReasonServer: 'The viewer server is not reachable (static deployment or server stopped).',
    diffReasonUnreadable: 'The approved version file cannot be read.',
    diffReasonOther: 'The server returned an error.',
    diffSame: 'The content is the same as the approved version.',
  },
};

// transitions: 서버(/api/health)가 엔진의 상태 전이표를 실어 보낸다 — 뷰어는 읽기만 한다(손 복사 없음).
// 받지 못하면 null → 어떤 상태 단추도 켜지 않는다(안전한 쪽).
var state = {
  manifest: null,
  t: I18N.ko,
  editable: false,
  editing: false,
  current: null,
  transitions: null,
  projectName: null, // /api/health의 project.name — 쓰기 서버가 아니거나 실패하면 null(표시 없음)
};
var diffGen = 0; // 개념 상세를 그릴 때마다 증가 → 뒤늦게 도착한 승인본 응답이 다른 화면에 그려지지 않게 한다
var renderGen = 0; // 라우트가 바뀌면 증가 → 그래프 애니메이션 루프 종료 신호

// ---- DOM 헬퍼: 텍스트는 textContent로만 넣어 XSS를 차단한다 ----
function h(tag, attrs, children) {
  var node = document.createElementNS(
    tag === 'svg' || tag === 'g' ? 'http://www.w3.org/2000/svg' : 'http://www.w3.org/1999/xhtml',
    tag
  );
  if (attrs) {
    for (var k in attrs) {
      if (attrs[k] == null) continue;
      if (k === 'class') node.setAttribute('class', attrs[k]);
      else if (k === 'href') node.setAttribute('href', attrs[k]);
      else node.setAttribute(k, attrs[k]);
    }
  }
  append(node, children);
  return node;
}
function append(node, children) {
  if (children == null) return;
  if (Array.isArray(children)) {
    children.forEach(function (c) {
      append(node, c);
    });
  } else if (typeof children === 'string' || typeof children === 'number') {
    node.appendChild(document.createTextNode(String(children)));
  } else {
    node.appendChild(children);
  }
}
function ul(items, cls) {
  if (!items || !items.length) return null;
  return h(
    'ul',
    cls ? { class: cls } : null,
    items.map(function (i) {
      return h('li', null, i);
    })
  );
}

function notationCode(text) {
  return h('code', { class: 'notation-code' }, text);
}
// 2판 예약어는 문서 언어로, 안내와 편집 도구는 계속 프로젝트 언어로 보여 준다.
function conceptWords(c) {
  return c.notationVersion === 2 ? wordsForLanguage(c.notationLanguage) : null;
}
function wordsForLanguage(lang) {
  var t = lang === 'ko' || lang === 'en' ? I18N[lang] : state.t;
  return {
    concept: t.kwConcept,
    purpose: t.kwPurpose,
    state: t.kwState,
    actions: t.kwActions,
    allow: t.kwAllow,
    restrict: t.kwRestrict,
    immutable: t.kwImmutable,
    principle: t.kwPrinciple,
  };
}
function notationLabel(keyword, text, words) {
  if (words) return notationCode(words[keyword] + ':');
  return keyword ? [text, ' ', notationCode(keyword + ':')] : text;
}
function ruleContent(value, notation) {
  if (!notation) return value;
  if (notation === 2) return value.startsWith('plain: ') ? value : notationCode(value);
  if (value.startsWith('formal: ')) return notationCode(value.slice('formal: '.length));
  return value.startsWith('plain: ') ? value.slice('plain: '.length) : value;
}
function ruleList(items, notation) {
  return ul(
    (items || []).map(function (item) {
      return ruleContent(item, notation);
    })
  );
}

// ---- 상세 화면 제목 아래 요약(viewer-readability) ----
// 뜻이 마무리되는 자리에서 요약을 끊어 이야기 단위 항목으로 나눈다. 끊을 때 글자를
// 더하거나 빼지 않고 나눌 자리만 정한다. 마침표 바로 앞이 영문자·숫자면(assets/viewer.js,
// v1.5.1처럼 붙어 있어야 뜻이 통하는 표기) 끊는 자리로 보지 않는다.
function summaryPoints(text) {
  var s = String(text == null ? '' : text).trim();
  var points = [];
  var cur = '';
  for (var i = 0; i < s.length; i++) {
    cur += s.charAt(i);
    if ('.!?'.indexOf(s.charAt(i)) === -1) continue;
    var next = s.charAt(i + 1);
    if (next !== '' && next !== ' ' && next !== '\n' && next !== '\t') continue;
    if (/[A-Za-z0-9]/.test(s.charAt(i - 1))) continue;
    points.push(cur.trim());
    cur = '';
  }
  if (cur.trim()) points.push(cur.trim());
  return points;
}

// 이야기가 둘 이상이면 항목마다 줄을 나눈 목록으로, 하나뿐이면 문단 그대로 그린다.
function heroSummary(text) {
  var points = summaryPoints(text);
  if (!points.length) return null;
  if (points.length === 1) return h('p', null, points[0]);
  return ul(points, 'hero__points');
}

// 목적은 문장부호로 끊지 않는다. 첫 줄 뒤에 명시한 항목만 목록으로 보고,
// 다른 형식이 섞이면 원문 전체를 줄바꿈까지 그대로 보여 준다.
var PURPOSE_LABELS = [
  I18N.ko.problem, I18N.ko.risk, I18N.ko.expectedBenefit,
  I18N.en.problem, I18N.en.risk, I18N.en.expectedBenefit,
];
function purposeReason(text) {
  var lines = (text || '').split(/\r\n?|\n/);
  var lead = lines.shift();
  if (!lead.trim() || lines.length > 3) return h('p', null, text);
  var points = [];
  for (var i = 0; i < lines.length; i++) {
    var match = /^- ([^—]+)( — \S.*)$/.exec(lines[i]);
    if (!match || PURPOSE_LABELS.indexOf(match[1]) === -1) return h('p', null, text);
    points.push(h('li', null, [
      h('span', { class: 'purpose__marker', 'aria-hidden': 'true' }, '- '),
      h('strong', null, match[1]),
      match[2],
    ]));
  }
  return [
    h('p', { class: 'purpose__lead' }, lead),
    points.length ? h('ul', { class: 'purpose__points', role: 'list' }, points) : null,
  ];
}

// 허용·제한 카드 — 항목이 있는 쪽만 그리고, 둘 다 비면 절 자체를 두지 않는다.
// (내용 없는 자리를 화면이 만들지 않는다: 관련 기능·구현 경로 절과 같은 처리)
function actionCard(kind, title, items, notation, words) {
  if (!items || !items.length) return null;
  return h('div', { class: 'col-card col-card--' + kind }, [
    h('h3', null, notationLabel(notation && kind, title, words)),
    ruleList(items, notation),
  ]);
}
function actionsSection(t, actions, notation, words) {
  var a = actions || {};
  var cards = [
    actionCard('allow', t.allow, a.allow, notation, words),
    actionCard('restrict', t.restrict, a.restrict, notation, words),
  ];
  var shown = cards.filter(Boolean);
  return shown.length ? h('section', { class: 'section cols' }, shown) : null;
}
function statusLabel(status) {
  var t = state.t;
  return status === 'green'
    ? t.statusApproved
    : status === 'pending'
      ? t.statusPending
      : t.statusUnapproved;
}
// 상세 화면(hero)용 알약형 배지. 목록은 글자 없이 동그라미(statusDot)만 쓴다.
function statusBadge(status) {
  return h('span', { class: 'badge badge--' + (status || 'red') }, statusLabel(status));
}
function atomicBadge(atomic) {
  return atomic
    ? h('span', { class: 'badge badge--atomic', title: state.t.atomic }, 'atomic')
    : null;
}
// 목록·사이드바용 축약 표시: 글자 없이 상태색 동그라미 하나만 둔다.
// 색만으로는 뜻이 전달되지 않으므로 (a) 각 아이콘에 title/aria-label을 달고
// (b) 목록 화면 우측 상단에 색-상태 범례(statusLegend)를 함께 띄운다.
function statusDot(status) {
  var label = statusLabel(status);
  return h('span', {
    class: 'status-dot status-dot--' + (status || 'red'),
    role: 'img',
    'aria-label': label,
    title: label,
  });
}
// 색-상태 범례. 아이콘만 쓰는 목록 화면에서 색의 뜻을 한 번 알려준다.
function statusLegend() {
  return h(
    'div',
    { class: 'status-legend' },
    ['green', 'pending', 'red'].map(function (s) {
      return h('span', { class: 'status-legend__item' }, [statusDot(s), statusLabel(s)]);
    })
  );
}
// 클립보드 복사. localhost는 보안 컨텍스트라 navigator.clipboard가 동작하지만,
// 안 될 경우 textarea + execCommand로 폴백한다.
function copyText(s) {
  if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(s);
  return new Promise(function (res, rej) {
    try {
      var ta = document.createElement('textarea');
      ta.value = s;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      // 브라우저가 복사를 거절하면 false를 돌려준다 — 성공으로 꾸미지 않는다(조용히 실패하지 않는다).
      if (ok) res();
      else rej(new Error('copy command was rejected'));
    } catch (e) {
      rej(e);
    }
  });
}
function setApp(node, opts) {
  document.body.className = opts && opts.graph ? 'viewing-graph' : '';
  var app = document.getElementById('app');
  app.textContent = '';
  var bar = projectBar();
  if (bar) app.appendChild(bar);
  app.appendChild(node);
}

// 모든 화면 최상단의 프로젝트 이름 띠 — 여러 프로젝트의 뷰어를 한눈에 구별하기 위함.
// 이름은 textContent로만 넣고, 길면 CSS로 줄이되 전체 이름은 title로 보인다. 이름이 없으면 그리지 않는다.
function projectBar() {
  var name = state.projectName;
  if (typeof name !== 'string' || !name) return null;
  return h('div', { class: 'projectbar', title: name, role: 'note' }, [
    h('span', { class: 'projectbar__label' }, state.t.projectBarLabel),
    h('span', { class: 'projectbar__name' }, name),
  ]);
}
function pagenav() {
  var t = state.t;
  return h('nav', { class: 'pagenav' }, [
    h('a', { href: '#/' }, t.conceptList),
    ' · ',
    h('a', { href: '#/graph' }, t.graphTitle),
  ]);
}
// 경로 내비게이션. items: [{label, href?}] — 마지막(또는 href 없는 항목)은 현재 위치로 표시.
function breadcrumbs(items) {
  var kids = [];
  items.forEach(function (it, i) {
    if (i) kids.push(h('span', { class: 'crumb-sep' }, '›'));
    kids.push(
      it.href
        ? h('a', { class: 'crumb', href: it.href }, it.label)
        : h('span', { class: 'crumb crumb--current' }, it.label)
    );
  });
  return h('nav', { class: 'crumbs' }, kids);
}

// ---- 데이터 ----
function fetchJson(url) {
  return fetch(url, { cache: 'no-store' }).then(function (r) {
    if (!r.ok) throw new Error('HTTP ' + r.status + ' ' + url);
    return r.json();
  });
}
// 쓰기 요청. 실패 시 응답 JSON의 error 메시지를 담아 throw한다.
function sendJson(method, url, body) {
  return fetch(url, {
    method: method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }).then(function (r) {
    return r
      .json()
      .catch(function () {
        return {};
      })
      .then(function (j) {
        if (!r.ok) {
          var err = new Error((j && j.error) || 'HTTP ' + r.status);
          if (j && Array.isArray(j.blockers)) err.blockers = j.blockers;
          throw err;
        }
        return j;
      });
  });
}
// 우하단 토스트(텍스트만). 스택 컨테이너에 쌓여 겹치지 않으며 일정 시간 후 사라진다.
function toast(msg, kind) {
  var stack = document.getElementById('toasts');
  if (!stack) {
    stack = h('div', { id: 'toasts', class: 'toast-stack' });
    document.body.appendChild(stack);
  }
  var el = h('div', { class: 'toast' + (kind ? ' toast--' + kind : '') }, msg);
  stack.appendChild(el);
  setTimeout(function () {
    if (el.parentNode) el.parentNode.removeChild(el);
  }, 3200);
}

function conceptEntry(slug) {
  return (
    (state.manifest.concepts || []).filter(function (c) {
      return c.slug === slug;
    })[0] || null
  );
}
function conceptTitle(slug) {
  var e = conceptEntry(slug);
  return e ? e.title : slug;
}
// 표시명: 제목이 slug(개념 코드)와 다르면 "코드 | 제목"으로 병기한다.
// 예: 한국어 제목 "영점 절차"에 slug "rezero-procedure" → "rezero-procedure | 영점 절차"
// 코드를 앞에 두는 이유: 여러 항목을 세로로 훑을 때 왼쪽 끝이 코드로 정렬돼 눈이 덜 흔들린다.
// (목록·사이드바처럼 세로로 나열되는 자리는 이 인라인 병기 대신 열/줄로 분리해 그린다.)
function displayName(title, slug) {
  if (!title || title === slug) return slug;
  return slug + ' | ' + title;
}
// 개념을 참조하는 기능들. 연결은 기능 기록 한 곳에만 적히므로(feature-spec-bridge)
// 역방향은 여기서 파생시킨다.
function relatedFeatures(slug) {
  return (state.manifest.features || []).filter(function (f) {
    return (f.concepts || []).indexOf(slug) !== -1;
  });
}
function featureHref(slug) {
  return '#/feature/' + encodeURIComponent(slug);
}
function featureRowHref(slug) {
  return '#/group/__features/' + encodeURIComponent(slug);
}

// ---- 간이 마크다운 렌더러 ----
// 의존성 0 원칙에 따라 직접 구현. DOM을 h()로만 생성(innerHTML 미사용)해 XSS를 차단한다.
// 지원: 제목(#~######) · 목록(-,*,1. + 2칸 들여쓰기 중첩) · 코드펜스 · 인용(>) · 표(|) ·
// 구분선(---) · 인라인 `코드`/**굵게**/[링크](url). 그 외는 문단으로 취급.
function mdInline(text) {
  var out = [];
  var re = /(`[^`]*`)|(\*\*[^*]+\*\*)|(\[([^\]]+)\]\(([^)\s]+)\))/g;
  var last = 0,
    m;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[1]) out.push(h('code', null, m[1].slice(1, -1)));
    else if (m[2]) out.push(h('strong', null, m[2].slice(2, -2)));
    else if (m[3]) {
      var href = m[5];
      if (/^(https?:\/\/|#|\.{0,2}\/)/.test(href)) out.push(h('a', { href: href }, m[4]));
      else out.push(m[4]); // javascript: 등 비허용 스킴은 텍스트로만
    }
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

function renderMarkdown(md) {
  md = md.replace(/<!--[\s\S]*?-->/g, ''); // 템플릿 안내용 HTML 주석 제거
  var root = h('div', { class: 'md' });
  var lines = md.split(/\r?\n/);
  var i = 0;
  function isTableRow(s) {
    return /^\s*\|.*\|\s*$/.test(s);
  }
  function cells(row) {
    return row
      .trim()
      .replace(/^\|/, '')
      .replace(/\|$/, '')
      .split('|')
      .map(function (s) {
        return s.trim();
      });
  }
  while (i < lines.length) {
    var L = lines[i];
    if (/^\s*$/.test(L)) {
      i++;
      continue;
    }
    if (/^```/.test(L)) {
      var code = [];
      i++;
      while (i < lines.length && !/^```/.test(lines[i])) {
        code.push(lines[i]);
        i++;
      }
      i++;
      root.appendChild(h('pre', null, h('code', null, code.join('\n'))));
      continue;
    }
    var mH = L.match(/^(#{1,6})\s+(.*)$/);
    if (mH) {
      root.appendChild(h('h' + mH[1].length, null, mdInline(mH[2])));
      i++;
      continue;
    }
    if (/^\s*-{3,}\s*$/.test(L)) {
      root.appendChild(h('hr'));
      i++;
      continue;
    }
    if (/^>\s?/.test(L)) {
      var qs = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        qs.push(lines[i].replace(/^>\s?/, ''));
        i++;
      }
      root.appendChild(h('blockquote', null, h('p', null, mdInline(qs.join(' ')))));
      continue;
    }
    if (isTableRow(L)) {
      var rows = [];
      while (i < lines.length && isTableRow(lines[i])) {
        rows.push(lines[i]);
        i++;
      }
      var hasHeader = rows.length > 1 && /^[\s|:\-]+$/.test(rows[1]);
      var table = h('table');
      var bodyRows = rows;
      if (hasHeader) {
        table.appendChild(
          h(
            'thead',
            null,
            h(
              'tr',
              null,
              cells(rows[0]).map(function (c) {
                return h('th', null, mdInline(c));
              })
            )
          )
        );
        bodyRows = rows.slice(2);
      }
      table.appendChild(
        h(
          'tbody',
          null,
          bodyRows.map(function (r) {
            return h(
              'tr',
              null,
              cells(r).map(function (c) {
                return h('td', null, mdInline(c));
              })
            );
          })
        )
      );
      root.appendChild(table);
      continue;
    }
    var mList = L.match(/^(\s*)([-*]|\d+\.)\s+(.*)$/);
    if (mList) {
      var items = [];
      while (i < lines.length) {
        var ml = lines[i].match(/^(\s*)([-*]|\d+\.)\s+(.*)$/);
        if (!ml) break;
        items.push({ indent: ml[1].length, ordered: /^\d/.test(ml[2]), text: ml[3] });
        i++;
      }
      var list = h(items[0].ordered ? 'ol' : 'ul');
      var lastLi = null,
        sub = null;
      items.forEach(function (it) {
        if (it.indent >= 2 && lastLi) {
          if (!sub) {
            sub = h(it.ordered ? 'ol' : 'ul');
            lastLi.appendChild(sub);
          }
          sub.appendChild(h('li', null, mdInline(it.text)));
        } else {
          sub = null;
          lastLi = h('li', null, mdInline(it.text));
          list.appendChild(lastLi);
        }
      });
      root.appendChild(list);
      continue;
    }
    var para = [L];
    i++;
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^(#{1,6}\s|```|>|\s*([-*]|\d+\.)\s|\s*\|.*\|\s*$)/.test(lines[i]) &&
      !/^\s*-{3,}\s*$/.test(lines[i])
    ) {
      para.push(lines[i]);
      i++;
    }
    root.appendChild(h('p', null, mdInline(para.join(' '))));
  }
  return root;
}

// ---- 뷰: 아키텍처/인프라 문서 ----
function viewDoc(kind) {
  var t = state.t;
  var label = kind === 'architecture' ? t.architecture : t.infra;
  fetch('../../' + kind + '/' + kind + '.md', { cache: 'no-store' })
    .then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.text();
    })
    .then(function (md) {
      // 첫 제목과 주석을 걷어냈을 때 내용이 없으면 "작성 전" 안내를 함께 보여준다.
      var stripped = md
        .replace(/<!--[\s\S]*?-->/g, '')
        .replace(/^#.*$/m, '')
        .trim();
      setApp(
        h('div', { class: 'wrap' }, [
          CPTopnav.bar(null),
          breadcrumbs([{ label: t.home, href: '#/' }, { label: label }]),
          renderMarkdown(md),
          stripped ? null : h('p', { class: 'muted' }, t.docEmpty),
          pagenav(),
        ])
      );
    })
    .catch(renderError);
}

// ---- 검색 ----
// 개념(제목·slug·그룹·분류) · 기능(제목·slug) · 파일 경로(@concept 색인 = 그래프의 파일 노드)를
// 부분 일치로 찾는다. 파일 결과에는 그 파일에 연결된 개념 링크를 함께 보여준다.
function searchData(q) {
  q = q.toLowerCase();
  var m = state.manifest;
  var concepts = (m.concepts || []).filter(function (c) {
    // 별칭도 함께 훑는다(globally-unique-slug) — 쓰던 말로 쳐도 같은 개념에 닿아야 한다.
    // 걸리는 것은 별칭이지만 결과에 실리는 것은 개념 자체라 정식 이름으로 보인다.
    return (
      (
        c.title +
        ' ' +
        c.slug +
        ' ' +
        (c.group || '') +
        ' ' +
        (c.category || []).join(' ') +
        ' ' +
        (c.aliases || []).join(' ')
      )
        .toLowerCase()
        .indexOf(q) !== -1
    );
  });
  var features = (m.features || []).filter(function (f) {
    return (f.title + ' ' + f.slug).toLowerCase().indexOf(q) !== -1;
  });
  var nodes = (m.graph && m.graph.nodes) || [];
  var edges = (m.graph && m.graph.edges) || [];
  var files = nodes
    .filter(function (n) {
      return (
        n.type === 'file' &&
        String(n.title || n.label || '')
          .toLowerCase()
          .indexOf(q) !== -1
      );
    })
    .map(function (n) {
      return {
        path: n.title || n.label,
        concepts: edges
          .filter(function (e) {
            // 개념→파일 선만 센다. 선 종류가 늘어도 source에서 개념 이름표를 잘못 뽑지 않는다.
            return e.kind === 'concept-file' && e.target === n.id;
          })
          .map(function (e) {
            return e.source.slice(2);
          }),
      };
    });
  return { concepts: concepts, features: features, files: files };
}

function renderSearchResults(q, box) {
  var t = state.t;
  box.textContent = '';
  var r = searchData(q);
  if (!r.concepts.length && !r.features.length && !r.files.length) {
    box.appendChild(h('p', { class: 'muted' }, t.noResults));
    return;
  }
  if (r.concepts.length) {
    box.appendChild(
      h('section', { class: 'group' }, [
        h('h2', null, t.conceptList),
        conceptTable(r.concepts, true),
      ])
    );
  }
  if (r.features.length) {
    box.appendChild(
      h('section', { class: 'group' }, [h('h2', null, t.featureList), featureTable(r.features)])
    );
  }
  if (r.files.length) {
    box.appendChild(
      h('section', { class: 'group' }, [
        h('h2', null, t.fileResults),
        h(
          'ul',
          null,
          r.files.map(function (f) {
            var links = [];
            f.concepts.forEach(function (cs) {
              if (links.length) links.push(' · ');
              links.push(h('a', { href: '#/concept/' + cs }, displayName(conceptTitle(cs), cs)));
            });
            return h('li', null, [
              h('code', null, f.path),
              links.length ? h('small', null, [' → '].concat(links)) : null,
            ]);
          })
        ),
      ])
    );
  }
}

// ---- 뷰: 목록 ----
// 목록 페이지는 표(코드 열 · 제목 열 분리), 사이드바는 좁으니 코드·제목 2줄 스택으로 그린다.
// 두 자리 모두 "코드"와 "제목"이 각각 독립한 요소라, 인라인 병기(displayName)는 쓰지 않는다.

// 표 한 줄: 코드 칸과 제목 칸 모두 같은 대상으로 가는 링크(어느 쪽을 눌러도 이동).
function tableRowCells(href, slug, title) {
  return [
    h('td', { class: 'ctable__code' }, h('a', { href: href }, slug)),
    h('td', { class: 'ctable__title' }, h('a', { href: href }, title || slug)),
  ];
}
// showGroup: 검색 결과처럼 여러 묶음이 섞여 나오는 자리에서만 묶음 열을 덧붙인다
// (목록 페이지는 이미 묶음별 섹션으로 나뉘어 있어 중복이다).
function conceptTable(items, showGroup) {
  var t = state.t;
  return h(
    'div',
    { class: 'ctable-wrap' },
    h('table', { class: 'ctable' }, [
      h(
        'thead',
        null,
        h('tr', null, [
          h('th', { class: 'ctable__status', scope: 'col' }, t.colStatus),
          h('th', { class: 'ctable__code', scope: 'col' }, t.colCode),
          h('th', { class: 'ctable__title', scope: 'col' }, t.colTitle),
          showGroup ? h('th', { class: 'ctable__meta', scope: 'col' }, t.colGroup) : null,
          h('th', { class: 'ctable__meta', scope: 'col' }, t.category),
        ])
      ),
      h(
        'tbody',
        null,
        items.map(function (c) {
          return h(
            'tr',
            null,
            [h('td', { class: 'ctable__status' }, statusDot(c.status))]
              .concat(tableRowCells('#/concept/' + c.slug, c.slug, c.title))
              .concat([
                showGroup ? h('td', { class: 'ctable__meta' }, c.group || '') : null,
                h('td', { class: 'ctable__meta' }, (c.category || []).join(', ')),
              ])
          );
        })
      ),
    ])
  );
}
// 이름표는 그래프로, 제목은 기능 상세로, 딱지는 각 개념으로 간다.
function featureRowId(slug) {
  return 'frow-' + slug;
}
function conceptChips(slugs) {
  var chips = (slugs || []).map(function (cs) {
    var e = conceptEntry(cs);
    return h('a', { class: 'chip', href: '#/concept/' + cs }, e ? e.title || cs : cs);
  });
  // 빈 자리 표시는 눈으로만 읽는 기호다 — 읽어주는 도구에는 "대시"로 새어 나가지 않게 감춘다.
  return chips.length ? chips : h('span', { class: 'muted', 'aria-hidden': 'true' }, '—');
}
// withRowId: 앵커 id(frow-*)를 붙일지 — 색인 구역의 표에서만 켠다. 검색 결과는 본문을
// 숨긴 채 같은 표를 한 번 더 그리므로, 여기도 id를 붙이면 문서에 같은 id가 두 번 생긴다.
function featureTable(items, focusSlug, withRowId) {
  var t = state.t;
  return h(
    'div',
    { class: 'ctable-wrap' },
    h('table', { class: 'ctable ctable--feature' }, [
      h(
        'thead',
        null,
        h('tr', null, [
          h('th', { class: 'ctable__code', scope: 'col' }, t.colCode),
          h('th', { class: 'ctable__title', scope: 'col' }, t.colTitle),
          h('th', { class: 'ctable__chips', scope: 'col' }, t.relatedConcepts),
        ])
      ),
      h(
        'tbody',
        null,
        items.map(function (f) {
          var focused = focusSlug === f.slug;
          return h(
            'tr',
            {
              id: withRowId ? featureRowId(f.slug) : null,
              class: focused ? 'ctable__row--focus' : null,
              // 강조는 색만으로 전달되지 않는다 — 읽어줄 수 있는 표시와
              // 키보드 초점 자리(tabindex)를 함께 둔다.
              'aria-current': focused ? 'true' : null,
              tabindex: focused ? '-1' : null,
            },
            [
              h(
                'td',
                { class: 'ctable__code' },
                h('a', { href: '#/graph/' + encodeURIComponent(f.slug) }, f.slug)
              ),
              h('td', { class: 'ctable__title' }, [
                h('a', { class: 'frow__title', href: featureHref(f.slug) }, f.title || f.slug),
                f.description ? h('span', { class: 'frow__desc' }, f.description) : null,
              ]),
              h('td', { class: 'ctable__chips' }, conceptChips(f.concepts)),
            ]
          );
        })
      ),
    ])
  );
}
// 사이드바 항목: 코드 줄 위, 제목 줄 아래. 제목이 코드와 같으면 제목 줄은 만들지 않는다.
// 곁 목록 검색(home-search)이 li의 textContent에서 코드와 제목을 모두 찾을 수 있게 한다.
function sideItem(href, slug, title, isActive) {
  return h(
    'a',
    {
      class: 'side-item',
      href: href,
      'aria-current': isActive ? 'page' : null,
      title: displayName(title, slug),
    },
    [
      h('span', { class: 'side-item__code' }, slug),
      title && title !== slug ? h('span', { class: 'side-item__title' }, title) : null,
    ]
  );
}
// active: null 또는 { kind: 'concept'|'feature', slug } — 사이드바에서 현재 보고 있는 항목 강조용.
// compact: true면 사이드바용(2줄 스택 + 축약 상태 표시), 기본(목록 페이지)은 표.
// onlyGroup: 검색어가 없을 때 보여 줄 곁 목록에는 지금 묶음만 담는다.
function conceptListSections(active, compact, onlyGroup) {
  var m = state.manifest;
  var groups = {};
  (m.concepts || []).forEach(function (c) {
    var g = CPTopnav.groupKeyOf(c);
    if (onlyGroup && g !== onlyGroup) return;
    (groups[g] = groups[g] || []).push(c);
  });
  return Object.keys(groups).map(function (g) {
    return h('section', { class: 'group', id: 'g-' + g }, [
      h('h2', null, g),
      compact
        ? h(
            'ul',
            null,
            groups[g].map(function (c) {
              var isActive = !!(active && active.kind === 'concept' && active.slug === c.slug);
              return h('li', { class: isActive ? 'active' : null }, [
                statusDot(c.status),
                sideItem('#/concept/' + c.slug, c.slug, c.title, isActive),
                h('small', null, (c.category || []).join(', ')),
              ]);
            })
          )
        : conceptTable(groups[g]),
    ]);
  });
}
// 기능 색인 구역은 목록 페이지에 둔다. 곁 목록에는 개념 묶음만 둔다.
function featureListSection(focusSlug) {
  var t = state.t;
  var m = state.manifest;
  if (!(m.features || []).length) return null;
  return h('section', { class: 'group', id: 'g-__features' }, [
    h('h2', null, t.featureList),
    featureTable(m.features, focusSlug, true),
  ]);
}
// 색인에서 스크롤할 곳: 초점 줄 → (기능이 삭제돼 줄이 없으면) 기능 구역 → 묶음 제목.
// 옛 주소의 기능이 사라졌어도 아무 안내 없이 꼭대기에 떨구지 않는다(feature-spec-bridge).
function indexScrollTarget(scrollTo, focusFeature) {
  if (focusFeature) {
    return (
      document.getElementById(featureRowId(focusFeature)) || document.getElementById('g-__features')
    );
  }
  return scrollTo ? document.getElementById('g-' + scrollTo) : null;
}
// scrollTo: 그룹 이름(또는 '__features') — #/group/:g 라우트로 진입하면 해당 섹션으로 스크롤.
// focusFeature: #/group/__features/:slug로 들어오면 그 색인 줄까지 내려가 눈에 띄게 표시한다.
function viewIndex(scrollTo, focusFeature) {
  var t = state.t;
  var m = state.manifest;
  var sections = conceptListSections(null, false);
  var featureSection = featureListSection(focusFeature);
  var body = (m.concepts || []).length ? sections : [h('p', { class: 'muted' }, t.empty)];
  // 검색: 입력이 있으면 목록 대신 결과를 보여주고, 지우면 목록으로 복귀한다.
  var bodyBox = h('div', null, [body, featureSection]);
  var resultBox = h('div', { class: 'search-results' });
  resultBox.style.display = 'none';
  var searchIn = h('input', { type: 'search', class: 'search-in', placeholder: t.searchPh });
  searchIn.addEventListener('input', function () {
    var q = searchIn.value.trim();
    if (!q) {
      resultBox.textContent = '';
      resultBox.style.display = 'none';
      bodyBox.style.display = '';
      return;
    }
    bodyBox.style.display = 'none';
    resultBox.style.display = '';
    renderSearchResults(q, resultBox);
  });
  setApp(
    h('div', { class: 'wrap' }, [
      CPTopnav.bar(null),
      breadcrumbs([{ label: t.home }]),
      h('header', { class: 'hero' }, [
        h('div', { class: 'hero__top' }, [h('h1', null, t.appTitle), statusLegend()]),
        h('nav', { class: 'pagenav' }, [
          h('a', { href: '#/architecture' }, t.architecture),
          ' · ',
          h('a', { href: '#/infra' }, t.infra),
          ' · ',
          h('a', { class: 'graph-link', href: '#/graph' }, t.openGraph + ' →'),
        ]),
        searchIn,
      ]),
      resultBox,
      bodyBox,
    ])
  );
  var target = indexScrollTarget(scrollTo, focusFeature);
  if (target) {
    target.scrollIntoView();
    // 키보드로 넘어온 사용자의 초점도 함께 옮긴다(초점 줄은 tabindex=-1을 갖는다).
    if (typeof target.focus === 'function') target.focus();
  }
}

// ---- 뷰: 개념 상세 ----
// fetch는 한 번, 렌더는 읽기/편집 모드로 분리. 모드 토글 시 재fetch 없이 다시 그린다.
function viewConcept(slug) {
  var generation = renderGen;
  var entry = conceptEntry(slug);
  if (!entry) return renderMissing();
  state.editing = false;
  fetchJson(entry.url)
    .then(function (c) {
      if (generation !== renderGen) return;
      state.current = c;
      renderConcept(slug);
    })
    .catch(function () { if (generation === renderGen) renderError(); });
}
// 저장/상태변경 후 manifest+data를 다시 읽어 목록 배지까지 최신화한 뒤 재렌더.
function reloadConcept(slug) {
  return fetchJson('manifest.json').then(function (m) {
    setManifest(m);
    var entry = conceptEntry(slug);
    if (!entry) return renderMissing();
    return fetchJson(entry.url).then(function (c) {
      state.current = c;
      renderConcept(slug);
    });
  });
}
function renderConcept(slug) {
  if (state.editing) return renderConceptEdit(slug);
  return renderConceptRead(slug);
}

// 확정을 막는 이유(서버가 준 blockers)를 사람이 읽는 문장 목록으로 바꾼다.
function blockerLines(t, blockers) {
  return (blockers || []).map(function (b) {
    if (b.code === 'no-attest') return t.blockerNoAttest;
    if (b.code === 'attest-stale') return t.blockerStaleAttest;
    if (b.code === 'attest-conflict') return t.blockerConflict;
    if (b.code === 'pending-conflict') return t.blockerPendingConflict;
    if (b.code === 'attest-scope') {
      return t.blockerAttestScope + (b.missing && b.missing.length ? ': ' + b.missing.join(', ') : '');
    }
    if (b.code === 'quality') {
      return t.blockerQuality + (b.message ? ': ' + b.message : '');
    }
    return String(b.code);
  });
}
// 확정 가능 여부 미리 보기. 어떤 실패든 null(=모름)로 돌려 단추를 막지 않는다 — 최종 판정은 서버다.
function fetchSettleCheck(slug) {
  if (typeof fetch !== 'function') return Promise.resolve(null);
  var url = '/api/concept/' + encodeURIComponent(slug) + '/settle-check';
  return Promise.resolve()
    .then(function () {
      return fetch(url, { cache: 'no-store' });
    })
    .then(function (r) {
      return r && r.ok ? r.json() : null;
    })
    .then(function (j) {
      return j && typeof j.canSettle === 'boolean' && Array.isArray(j.blockers) ? j : null;
    })
    .catch(function () {
      return null;
    });
}

// 상태 전이 컨트롤: 허용 전이만 활성. green은 비활성(정착) + 사유 툴팁.
// 승인(green)이 막힌 이유와 저장 실패 이유는 .st-msg에 계속 남긴다 — 잠깐 뜨는 알림만으로는 놓친다.
function statusControl(slug, c) {
  var t = state.t;
  var table = state.transitions || {};
  var allowed = Object.prototype.hasOwnProperty.call(table, c.status) ? table[c.status] : [];
  var msg = h('div', { class: 'st-msg', 'aria-live': 'polite' });
  function showMessage(title, lines, isError) {
    msg.textContent = '';
    if (isError) msg.setAttribute('role', 'alert');
    else msg.setAttribute('role', 'status');
    append(msg, [h('strong', null, title)].concat(
      lines.map(function (line) {
        return h('div', null, line);
      })
    ));
  }
  var defs = [
    ['green', t.statusGreen],
    ['pending', t.statusYellow],
    ['red', t.statusRed],
  ];
  var greenBtn = null;
  var btns = defs.map(function (d) {
    var target = d[0];
    var isCurrent = target === c.status;
    var canDo = allowed.indexOf(target) !== -1;
    var attrs = {
      type: 'button',
      class: 'st-btn st-btn--' + target + (isCurrent ? ' st-btn--current' : ''),
    };
    if (!canDo || isCurrent) attrs.disabled = 'disabled';
    if (c.status === 'green' && !isCurrent) attrs.title = t.greenSettled;
    var btn = h('button', attrs, d[1]);
    if (target === 'green' && canDo && !isCurrent) greenBtn = btn;
    if (canDo && !isCurrent) {
      btn.addEventListener('click', function () {
        sendJson('POST', '/api/concept/' + encodeURIComponent(slug) + '/status', { status: target })
          .then(function (j) {
            // 서버가 성공이라 했어도 돌려준 상태가 요청과 다르면 조용히 넘기지 않는다.
            if (!j || !j.concept || j.concept.status !== target) {
              showMessage(t.saveFailed, [t.statusNotApplied], true);
              return;
            }
            msg.textContent = '';
            toast(t.saved, 'ok');
            return reloadConcept(slug);
          })
          .catch(function (e) {
            var lines = e && e.blockers && e.blockers.length ? blockerLines(t, e.blockers) : [];
            showMessage(t.saveFailed, lines.length ? lines : [e && e.message ? e.message : ''], true);
            toast(t.saveFailed + ': ' + (e && e.message ? e.message : ''), 'err');
          });
      });
    }
    return btn;
  });
  if (greenBtn && c.status !== 'green') {
    fetchSettleCheck(slug).then(function (check) {
      if (!check || check.canSettle || !check.blockers.length) return;
      greenBtn.setAttribute('disabled', 'disabled');
      showMessage(t.settleBlockedTitle, blockerLines(t, check.blockers), false);
    });
  }
  return h(
    'div',
    { class: 'st-ctrl' },
    [h('span', { class: 'st-ctrl__label' }, t.setStatus + ':')].concat(btns, [msg])
  );
}

// 펼쳐 본 화면의 제목 자리(viewer-readability). 제목은 이름표와 이름 하나로만 이루어지고,
// 그 위나 옆에 부제 자리를 두지 않는다 — 옛 기록에 부제 값이 남아 있어도 되살리지 않는다.
function conceptHero(slug, c) {
  // 별칭은 있을 때만 자리를 만든다(globally-unique-slug) — 없으면 제목 아래가 바로 요약으로 이어져
  // 항목마다 제목 아래 줄 수가 달라지지 않는다. 정식 이름보다 뒤에, "별칭"이라고 밝힌 채 낸다.
  var aliases = c.aliases || [];
  return h('header', { class: 'hero' }, [
    statusBadge(c.status),
    c.notationVersion === 2 ? null : atomicBadge(c.atomic),
    h('h1', null, displayName(c.title, slug)),
    aliases.length
      ? h('p', { class: 'aliases' }, state.t.aliases + ' : ' + aliases.join(', '))
      : null,
    heroSummary(c.description.definition),
  ]);
}

// 개념 상세의 "관련 기능" 구역. 기능이 나타나는 줄에는 그 기능이 따르는 개념을 빠짐없이 함께
// 드러낸다(feature-spec-bridge) — 기능 색인 표와 같은 개념 딱지(conceptChips)를 붙인다.
function relatedSyncNames(f, slug) {
  if (!slug || !f.syncs || !f.conceptNames) return null;
  var aliases = Object.keys(f.conceptNames).filter(function (name) {
    return f.conceptNames[name] === slug;
  }).map(function (name) { return name.normalize('NFC'); });
  var names = f.syncs.filter(function (sync) {
    return [sync.when, sync.where].concat(sync.then).some(function (line) {
      if (!line) return false;
      // 문자열 안의 호출 예시와 다른 이름의 일부는 참여자로 세지 않는다.
      var token = /"(?:[^"\\]|\\.)*"|([\p{L}_][\p{L}\p{M}\p{N}_]*)\s*\./gu;
      var match;
      while ((match = token.exec(line.normalize('NFC')))) {
        if (match[1] && aliases.indexOf(match[1]) !== -1) return true;
      }
      return false;
    });
  }).map(function (sync) { return sync.name; });
  return names.length ? h('div', { class: 'muted' }, state.t.featureSync + ' · ' + names.join(', ')) : null;
}

function featureSyncBlock(sync, labels) {
  function row(label, lines) {
    return [
      h('dt', null, label + ':'),
      h('dd', null, lines.map(function (line) { return h('div', null, notationCode(line)); })),
    ];
  }
  return h('section', { class: 'section feature-sync' }, [
    h('h2', null, labels.featureSync + ' ' + sync.name),
    h('dl', null, [
      row(labels.featureWhen, [sync.when]),
      sync.where ? row(labels.featureWhere, [sync.where]) : null,
      row(labels.featureThen, sync.then),
    ]),
  ]);
}

function featureUses(f) {
  var names = f.conceptNames || {};
  return f.concepts.map(function (slug) {
    var aliases = Object.keys(names).filter(function (name) { return names[name] === slug; });
    return h('a', { class: 'chip', href: '#/concept/' + encodeURIComponent(slug) },
      aliases.length ? aliases.join(', ') + ' = ' + slug : slug);
  });
}

function viewFeature(slug) {
  var f = (state.manifest.features || []).find(function (item) { return item.slug === slug; });
  if (!f) return window.location.replace(featureRowHref(slug));
  state.current = f;
  state.editing = false;
  var t = state.t;
  var words = conceptWords(f);
  var labels = words ? I18N[f.notationLanguage] : t;
  var title = f.title || slug;
  setApp(h('main', { class: 'wrap feature-detail' }, [
    breadcrumbs([
      { label: t.home, href: '#/' },
      { label: t.featureList, href: featureRowHref(slug) },
      { label: title },
    ]),
    h('header', null, [
      h('a', { href: '#/graph/' + encodeURIComponent(slug), title: t.openGraph }, slug),
      f.status ? statusBadge(f.status) : null,
      h('h1', null, [labels.kwFeature + ' ', title]),
      f.description ? h('p', null, f.description) : null,
    ]),
    pendingDiffSection(slug, f, true),
    words ? h('section', { class: 'section' }, [
      h('h2', null, words.purpose + ':'), h('p', null, f.purpose),
    ]) : null,
    h('section', { class: 'section' }, [
      h('h2', null, words ? labels.uses + ':' : t.relatedConcepts),
      h('div', { class: 'feature-uses' }, words ? featureUses(f) : conceptChips(f.concepts)),
    ]),
    (f.syncs || []).map(function (sync) { return featureSyncBlock(sync, labels); }),
    words ? h('section', { class: 'section' }, [
      h('h2', null, words.principle + ':'),
      ul((f.operationalPrinciple || []).map(notationCode)),
    ]) : null,
    f.sources && f.sources.length ? h('section', { class: 'section' }, [
      h('h2', null, t.sourcesLabel),
      ul(f.sources.map(function (s) { return describeSource(t, s); }), 'sources'),
    ]) : null,
    f.codePaths && f.codePaths.length ? h('section', { class: 'section' }, [
      h('h2', null, t.implementationPaths),
      ul(f.codePaths.map(function (p) { return h('code', null, p); }), 'paths'),
    ]) : null,
  ]));
}

function relatedFeaturesSection(related, slug) {
  if (!related.length) return null;
  return h('section', { class: 'section' }, [
    h('h2', null, state.t.relatedFeatures),
    h(
      'ul',
      { class: 'links' },
      related.map(function (f) {
        return h('li', null, [
          h('a', { href: featureHref(f.slug) }, displayName(f.title, f.slug)),
          h('span', { class: 'links__chips' }, conceptChips(f.concepts)),
          relatedSyncNames(f, slug),
        ]);
      })
    ),
  ]);
}


// ---- 승인본과 달라진 점(pending-diff) ----
var DIFF_FIELD_LABEL = {
  notationLanguage: 'documentLanguage',
  purpose: 'purpose',
  description: 'featureDescription',
  concepts: 'relatedConcepts',
  conceptNames: 'uses',
  syncs: 'featureSync',
  operationalPrinciple: 'operationalPrinciple',
  codePaths: 'implementationPaths',
  title: 'title',
  group: 'colGroup',
  atomic: 'atomic',
  notationVersion: 'formalNotation',
  typeParameters: 'typeParameters',
  'description.definition': 'definition',
  'description.analogy': 'analogy',
  'description.example': 'example',
  'description.components': 'components',
  'state.managed': 'managedState',
  'purpose.reason': 'reason',
  'purpose.benefits': 'benefits',
  'purpose.vision': 'vision',
  'purpose.painPoints': 'painPoints',
  'actions.allow': 'allow',
  'actions.signatures': 'actionSignatures',
  'actions.restrict': 'restrict',
  'actions.interaction': 'interaction',
  'principle.immutableRules': 'immutableRules',
  'principle.operationalPrinciple': 'operationalPrinciple',
  'principle.tradeoffs': 'tradeoffs',
  'principle.lifecycle': 'lifecycle',
  'relations.prev': 'diffPrev',
  'relations.next': 'diffNext',
  'relations.related': 'relatedSlugs',
  sync: 'sync',
  aliases: 'aliases',
  category: 'category',
  codeLinks: 'codeLinksLabel',
  sources: 'sourcesLabel',
};
var DIFF_KIND_LABEL = { added: 'diffAdded', removed: 'diffRemoved', changed: 'diffChanged' };

function diffTextNode(kind, side, value) {
  var tag = kind === 'added' ? 'ins' : kind === 'removed' ? 'del' : 'span';
  return h(tag, { class: 'diff-text diff-text--' + side }, value);
}
function diffSide(label, side, value) {
  var body = Array.isArray(value)
    ? h(
        'ol',
        { class: 'diff-list' },
        value.map(function (v) {
          return h('li', null, diffTextNode('changed', side, v));
        })
      )
    : diffTextNode('changed', side, value);
  return h('div', { class: 'diff-side diff-side--' + side }, [
    h('span', { class: 'diff-side__label' }, label),
    body,
  ]);
}
function diffItem(t, d) {
  var fieldLabel = t[DIFF_FIELD_LABEL[d.field]] || d.field;
  var head = [
    h('span', { class: 'diff-tag diff-tag--' + d.kind }, t[DIFF_KIND_LABEL[d.kind]]),
    h('span', { class: 'diff-field' }, fieldLabel),
  ];
  if (d.reordered) head.push(h('span', { class: 'diff-note' }, t.diffReordered));
  var body;
  if (d.kind === 'changed') {
    body = h('div', { class: 'diff-pair' }, [
      diffSide(t.diffBefore, 'before', d.before),
      diffSide(t.diffAfter, 'after', d.after),
    ]);
  } else if (d.kind === 'added') {
    body = h('div', { class: 'diff-body' }, diffTextNode('added', 'added', d.after));
  } else {
    body = h('div', { class: 'diff-body' }, diffTextNode('removed', 'removed', d.before));
  }
  return h('li', { class: 'diff-item diff-item--' + d.kind }, [
    h('div', { class: 'diff-item__head' }, head),
    body,
  ]);
}
function formatSavedAt(iso) {
  var d = new Date(iso);
  return isNaN(d.getTime()) ? String(iso) : d.toLocaleString();
}
function diffNotice(text, reason) {
  return [h('p', { class: 'diff-notice' }, text), reason ? h('p', { class: 'muted' }, reason) : null];
}
// 승인본 응답 → 상자 안 내용. 달라진 것이 없다고 말하는 것은 승인본이 있고 차이가 0건일 때뿐이다.
function diffBoxContent(t, result, current, isFeature) {
  if (result.error) {
    var reason =
      result.error === 500
        ? t.diffReasonUnreadable
        : typeof result.error === 'number' && result.error !== 404
          ? t.diffReasonOther
          : t.diffReasonServer;
    return diffNotice(t.diffUnavailable, reason);
  }
  var approved = result.approved;
  if (approved === null) return diffNotice(isFeature ? t.featureNoApproved : t.diffNoApproved);
  var changes = isFeature
    ? CPConceptDiff.diffFeatures(approved.feature, current)
    : CPConceptDiff.diffConcepts(approved.concept, current);
  if (!changes.length) return diffNotice(t.diffSame);
  var count = { added: 0, removed: 0, changed: 0 };
  changes.forEach(function (d) {
    count[d.kind] += 1;
  });
  return [
    h(
      'p',
      { class: 'diff-summary' },
      (approved.savedAt ? t.diffSavedAt + ': ' + formatSavedAt(approved.savedAt) + ' · ' : '') +
        t.diffSummary
          .replace('{added}', count.added)
          .replace('{removed}', count.removed)
          .replace('{changed}', count.changed)
    ),
    h(
      'ul',
      { class: 'diff-items' },
      changes.map(function (d) {
        return diffItem(t, d);
      })
    ),
  ];
}
// 서버 응답을 { approved } | { error }로 정리한다(어떤 실패도 "달라진 것 없음"으로 읽히지 않게).
function fetchApproved(slug, isFeature) {
  var kind = isFeature ? 'feature' : 'concept';
  var url = '/api/' + kind + '/' + encodeURIComponent(slug) + '/approved';
  return fetch(url, { cache: 'no-store' })
    .then(function (r) {
      if (!r.ok) return { error: r.status };
      return r.json().then(
        function (j) {
          var a = j && j.approved;
          if (a === null) return { approved: null };
          if (a && a[kind] && typeof a[kind] === 'object' && !Array.isArray(a[kind])) {
            return { approved: a };
          }
          return { error: 'shape' };
        },
        function () {
          return { error: 'shape' };
        }
      );
    })
    .catch(function () {
      return { error: 'network' };
    });
}
// 보류 중인 개념·기능 상세 위쪽 칸. 응답이 오면 그 자리만 채운다.
function pendingDiffSection(slug, c, isFeature) {
  if (!c || c.status !== 'pending') return null;
  var t = state.t;
  var token = diffGen;
  var box = h('section', { class: 'section diff-box', 'aria-live': 'polite' }, [
    h('h2', null, t.diffTitle),
    h('p', { class: 'muted' }, t.diffLoading),
  ]);
  function fill(result) {
    // 그 사이 다른 개념·다시 그리기가 있었으면 이 응답은 버린다.
    if (token !== diffGen || state.current !== c) return;
    box.textContent = '';
    append(box, [h('h2', null, t.diffTitle)].concat(diffBoxContent(t, result, c, isFeature)));
  }
  if (!state.editable) fill({ error: 'network' });
  else fetchApproved(slug, isFeature).then(fill);
  return box;
}

function principleV2(p, words) {
  var scenes = p.operationalPrinciple ? [].concat(p.operationalPrinciple) : [];
  var rules = p.immutableRules || [];
  if (!scenes.length && !rules.length && !p.tradeoffs) return null;
  return h('section', { class: 'section' }, [
    rules.length ? h('h2', null, notationCode(words.immutable + ':')) : null,
    ruleList(rules, 2),
    scenes.length ? h('h2', null, notationCode(words.principle + ':')) : null,
    scenes.map(function (scene) {
      return h('p', { class: 'op-principle' }, ruleContent(scene, 2));
    }),
    p.tradeoffs ? h('p', null, p.tradeoffs) : null,
  ]);
}

// 읽기 모드.
function renderConceptRead(slug) {
  diffGen += 1;
  var t = state.t;
  var c = state.current;
  var entry = conceptEntry(slug);
  var related = relatedFeatures(slug);
  var codeLinks = (entry && entry.codeLinks) || [];
  var sources = c.sources || [];
  var words = conceptWords(c);
  var notation = c.notationVersion === 1 || c.notationVersion === 2 ? c.notationVersion : undefined;
  var unsupportedNotation = c.notationVersion !== undefined && !notation;
  var typeParameters = c.typeParameters || [];
  var signatures = c.actions.signatures || [];
  var editBar =
    state.editable && !unsupportedNotation
      ? h('div', { class: 'edit-bar' }, [
          statusControl(slug, c),
          h('button', { type: 'button', class: 'edit-btn' }, t.edit),
        ])
      : null;
  if (editBar) {
    editBar.querySelector('.edit-btn').addEventListener('click', function () {
      state.editing = true;
      renderConcept(slug);
    });
  }
  var group = CPTopnav.groupKeyOf(entry);
  var sections = [
    breadcrumbs([
      { label: t.home, href: '#/' },
      { label: group, href: '#/group/' + encodeURIComponent(group) },
      { label: displayName(c.title, slug) },
    ]),
    conceptHero(slug, c),
    editBar,
    pendingDiffSection(slug, c),
    unsupportedNotation
      ? h('p', { role: 'alert' }, t.unsupportedNotation + ' (' + String(c.notationVersion) + ')')
      : null,
    notationIssueSection(entry, c),
    notation
      ? h('section', { class: 'section' }, [
          h('h2', null, t.formalNotation),
          notationCode(
            (words ? words.concept : 'concept') + ' ' +
              c.title +
              (typeParameters.length ? ' [' + typeParameters.join(', ') + ']' : '')
          ),
        ])
      : null,
    // 정의는 hero(제목 아래)에서 이미 보여주므로 여기서 반복하지 않는다.
    c.description.analogy || (c.description.components || []).length || c.description.example
      ? h('section', { class: 'section' }, [
          h('h2', null, t.description),
          c.description.analogy ? h('p', { class: 'analogy' }, c.description.analogy) : null,
          ul(c.description.components),
          c.description.example ? h('p', null, c.description.example) : null,
        ])
      : null,
    h('section', { class: 'section purpose' }, [
      h('h2', null, notationLabel(notation && 'purpose', t.purpose, words)),
      purposeReason(c.purpose.reason),
      ul(c.purpose.benefits),
    ]),
    c.state && (c.state.managed || []).length
      ? h('section', { class: 'section' }, [
          h('h2', null, notationLabel(notation && 'state', t.managedState, words)),
          ruleList(c.state.managed, notation),
        ])
      : null,
    notation && signatures.length
      ? h('section', { class: 'section' }, [
          h('h2', null, notationLabel('actions', t.actionSignatures, words)),
          ul(signatures.map(notationCode)),
        ])
      : null,
    actionsSection(t, c.actions, notation, words),
    notation && c.actions.interaction
      ? h('section', { class: 'section' }, [
          h('h2', null, notationLabel(!words && 'boundary', t.interaction)),
          h('p', null, c.actions.interaction),
        ])
      : null,
    words ? principleV2(c.principle, words) : h('section', { class: 'section' }, [
      h('h2', null, t.principle),
      c.principle.operationalPrinciple
        ? h('p', { class: 'op-principle' }, [
            notation ? [notationCode('operationalPrinciple:'), ' '] : null,
            [].concat(c.principle.operationalPrinciple).map(function (scene) {
              return ruleContent(scene, notation);
            }),
          ])
        : null,
      notation && (c.principle.immutableRules || []).length
        ? h('h3', null, notationLabel('immutable', t.immutableRules))
        : null,
      ruleList(c.principle.immutableRules, notation),
      c.principle.tradeoffs ? h('p', null, c.principle.tradeoffs) : null,
    ]),
    notation === 1 ? syncSection(c.sync) : null,
    relatedFeaturesSection(related, slug),
    sources.length
      ? h('section', { class: 'section' }, [
          h('h2', null, t.sourcesLabel),
          h(
            'ul',
            { class: 'sources' },
            sources.map(function (s) {
              return h('li', null, describeSource(t, s));
            })
          ),
        ])
      : null,
    codeLinks.length
      ? h('section', { class: 'section' }, [
          h('h2', null, t.implementationPaths),
          h(
            'ul',
            { class: 'paths' },
            codeLinks.map(function (p) {
              return h('li', null, h('code', null, p));
            })
          ),
        ])
      : null,
    h('nav', { class: 'pagenav' }, [
      h('a', { href: '#/' }, t.conceptList),
      ' · ',
      h('a', { class: 'graph-link', href: '#/graph/' + slug }, t.openGraph + ' →'),
    ]),
  ];
  setApp(CPSidebar.shell(slug, h('div', { class: 'wrap' }, sections)));
}

function syncSection(syncs) {
  if (!syncs || !syncs.length) return null;
  return h('section', { class: 'section sync-section' }, [
    h('h2', null, state.t.sync),
    syncs.map(function (sync) {
      return h('div', { class: 'sync-block' }, [
        h('h3', null, notationCode('sync ' + sync.name)),
        ul(
          [
            notationCode('when: ' + sync.when),
            sync.where ? notationCode('where: ' + sync.where) : null,
          ]
            .filter(Boolean)
            .concat(
              sync.then.map(function (call) {
                return notationCode('then: ' + call);
              })
            ),
          'sync-clauses'
        ),
      ]);
    }),
  ]);
}

function notationIssueSection(entry, concept) {
  var issues = entry && entry.notationIssues;
  if (!issues || !issues.length) return null;
  return h('section', { class: 'section notation-errors' }, [
    h('h2', null, state.t.notationErrors),
    ul(
      issues.map(function (issue) {
        var parts = issue.field.replace(/\[(\d+)\]/g, '.$1').split('.');
        var raw = parts.reduce(function (value, part) {
          return value && Object.prototype.hasOwnProperty.call(value, part)
            ? value[part]
            : undefined;
        }, concept);
        return [
          notationCode(issue.field + ':' + issue.position),
          ' — ' + issue.message,
          typeof raw === 'string' ? h('div', null, notationCode(raw)) : null,
        ];
      })
    ),
  ]);
}

// ---- 편집 폼 헬퍼 ----
var CATEGORIES = ['feature', 'behavior', 'role', 'permission', 'term'];
function toLines(str) {
  return String(str || '')
    .split('\n')
    .map(function (s) {
      return s.trim();
    })
    .filter(Boolean);
}
function linesOf(arr) {
  return (arr || []).join('\n');
}
var SOURCE_KINDS = ['code', 'reference', 'decision'];
// 근거 한 줄 ↔ 구조체 왕복(concept-provenance). 표시와 저장 모두 이 형식을 쓴다 —
// 원문을 옮겨 적을 칸을 애초에 두지 않는다(reference-privacy).
function sourceToLine(s) {
  return [s.kind || '', s.path || '', s.locator || '', s.supports || ''].join(' | ');
}
function lineToSource(line) {
  var parts = line.split('|').map(function (p) {
    return p.trim();
  });
  var kind = parts[0];
  if (SOURCE_KINDS.indexOf(kind) === -1) return null;
  return { kind: kind, path: parts[1] || '', locator: parts[2] || '', supports: parts[3] || '' };
}
function sourcesToLines(sources) {
  return (sources || []).map(sourceToLine).join('\n');
}
function linesToSources(text) {
  return toLines(text)
    .map(lineToSource)
    .filter(Boolean);
}
function describeSource(t, s) {
  var kindLabel = t['sourceKind_' + s.kind] || s.kind;
  var bits = [kindLabel];
  if (s.path) bits.push(s.path);
  if (s.locator) bits.push(s.locator);
  var head = bits.join(' · ');
  return s.supports ? head + ' — ' + s.supports : head;
}
// label + 컨트롤 행. ctrl은 input/textarea 노드. 반환: { row, ctrl }
function field(labelText, ctrl, hint) {
  return h('label', { class: 'fld' }, [
    h('span', { class: 'fld__label' }, labelText + (hint ? ' (' + hint + ')' : '')),
    ctrl,
  ]);
}
function input(value) {
  var n = h('input', { type: 'text', class: 'fld__in' });
  n.value = value || '';
  return n;
}
function area(value, rows) {
  var n = h('textarea', { class: 'fld__ta', rows: String(rows || 3) });
  n.value = value || '';
  return n;
}

function choiceField(labelText, ctrl) {
  return h('label', { class: 'choice-field' }, [ctrl, ' ', labelText]);
}

function syncEditor(t, syncs) {
  var rows = [];
  var list = h('div');
  var add = h('button', { type: 'button', class: 'edit-btn' }, t.addSync);
  function addSync(sync) {
    var row = {
      name: input(sync.name),
      when: area(sync.when, 2),
      where: area(sync.where, 2),
      then: area(linesOf(sync.then), 3),
    };
    var initialWhen = row.when.value;
    var initialWhere = row.where.value;
    var initialThen = row.then.value;
    row.value = function () {
      var edited = {
        name: row.name.value.trim(),
        when: row.when.value === initialWhen ? sync.when : row.when.value.trim(),
        then: row.then.value === initialThen ? sync.then : toLines(row.then.value),
      };
      var where = row.where.value === initialWhere ? sync.where : row.where.value.trim();
      if (where) edited.where = where;
      return edited;
    };
    var remove = h('button', { type: 'button', class: 'edit-btn' }, t.removeSync);
    var group = h('fieldset', { class: 'sync-block' }, [
      h('legend', null, sync.name ? t.sync + ' ' + sync.name : t.sync),
      field(t.syncName, row.name),
      field('when', row.when),
      field('where', row.where),
      field('then', row.then, t.linesHint),
      remove,
    ]);
    remove.addEventListener('click', function () {
      rows.splice(rows.indexOf(row), 1);
      list.removeChild(group);
      add.focus();
    });
    rows.push(row);
    list.appendChild(group);
    return row.name;
  }
  (syncs || []).forEach(addSync);
  add.addEventListener('click', function () {
    addSync({ name: '', when: '', then: [] }).focus();
  });
  return {
    node: h('div', null, [list, add]),
    value: function () {
      return rows.map(function (row) {
        return row.value();
      });
    },
  };
}

function collectEditPatch(concept, before, after) {
  var patch = {};
  Object.keys(after).forEach(function (key) {
    var value = after[key];
    if (JSON.stringify(value) === JSON.stringify(before[key])) return;
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      patch[key] = value;
      return;
    }
    var section = Object.assign({}, concept[key]);
    Object.keys(value).forEach(function (field) {
      if (JSON.stringify(value[field]) !== JSON.stringify(before[key][field])) {
        section[field] = value[field];
      }
    });
    patch[key] = section;
  });
  return patch;
}

// 편집 모드: 바뀐 칸만 모으되 섹션 단위로 교체하는 칸의 나머지 값도 보존한다.
function renderConceptEdit(slug) {
  diffGen++;
  var t = state.t;
  var c = state.current;
  var relations = c.relations || {};
  var words = conceptWords(c);
  var f = {};
  var headings = {};
  f.title = input(c.title);
  if (words) {
    f.language = h('select', { class: 'fld__in' }, ['ko', 'en'].map(function (lang) {
      return h('option', { value: lang }, lang);
    }));
    f.language.value = c.notationLanguage || '';
    f.language.addEventListener('change', function () {
      var selected = wordsForLanguage(f.language.value);
      Object.keys(headings).forEach(function (key) {
        headings[key].textContent = selected[key] + ':';
      });
    });
  } else {
    f.atomic = h('input', { type: 'checkbox' });
    f.atomic.checked = c.atomic === true;
    f.notation = h('input', { type: 'checkbox' });
    f.notation.checked = c.notationVersion === 1;
    f.notation.disabled = f.notation.checked;
  }
  function notationField(keyword, label, ctrl, hint) {
    if (!words) return field(label, ctrl, hint);
    headings[keyword] = notationCode(words[keyword] + ':');
    return h('label', { class: 'fld' }, [
      h('span', { class: 'fld__label' }, [headings[keyword], hint ? ' (' + hint + ')' : '']),
      ctrl,
    ]);
  }
  f.typeParameters = area(linesOf(c.typeParameters), 2);
  f.signatures = area(linesOf(c.actions.signatures), 3);
  var syncs = words ? null : syncEditor(t, c.sync);
  var categories = CATEGORIES.filter(function (cat) {
    return !words || cat !== 'feature';
  });
  var catBox = h(
    'div',
    { class: 'cats-pick' },
    categories.map(function (cat) {
      var cb = h('input', { type: 'checkbox', value: cat });
      if ((c.category || []).indexOf(cat) !== -1) cb.checked = true;
      f['cat_' + cat] = cb;
      return h('label', { class: 'cat-pick' }, [cb, ' ' + cat]);
    })
  );
  f.definition = area(c.description.definition, 3);
  f.analogy = area(c.description.analogy, 2);
  f.components = area(linesOf(c.description.components), 3);
  f.example = area(c.description.example, 2);
  f.managed = area(linesOf((c.state || {}).managed || []), 3);
  f.reason = area(c.purpose.reason, 6);
  f.benefits = area(linesOf(c.purpose.benefits), 3);
  f.vision = area(c.purpose.vision, 2);
  f.painPoints = area(linesOf(c.purpose.painPoints), 3);
  var hasLegacyPurpose = f.benefits.value || f.vision.value || f.painPoints.value;
  f.allow = area(linesOf(c.actions.allow), 3);
  f.restrict = area(linesOf(c.actions.restrict), 3);
  f.interaction = area(c.actions.interaction, 2);
  f.immutableRules = area(linesOf(c.principle.immutableRules), 3);
  var scenes = c.principle.operationalPrinciple;
  f.operationalPrinciple = area(Array.isArray(scenes) ? linesOf(scenes) : scenes || '', 2);
  f.tradeoffs = area(c.principle.tradeoffs, 2);
  f.lifecycle = area(linesOf(c.principle.lifecycle), 3);
  f.prev = input(relations.prev);
  f.next = input(relations.next);
  f.related = area(linesOf(relations.related), 2);
  f.codeLinks = area(linesOf(c.codeLinks), 3);
  f.sources = area(sourcesToLines(c.sources), 3);
  var notationFields = h('div', null, [
    h('p', { class: 'muted' }, words ? t.notationHintV2 : t.notationHint),
    words ? field(t.documentLanguage, f.language) : null,
    field(t.typeParameters, f.typeParameters, t.linesHint),
    notationField('actions', t.actionSignatures, f.signatures, t.linesHint),
    syncs ? h('h2', null, t.sync) : null,
    syncs ? syncs.node : null,
  ]);
  function showNotationFields() {
    notationFields.hidden = !f.notation.checked;
  }
  if (!words) {
    f.notation.addEventListener('change', showNotationFields);
    showNotationFields();
  }

  function collect() {
    var category = categories.filter(function (cat) {
      return f['cat_' + cat].checked;
    });
    var enabled = !!words || f.notation.checked;
    var values = {
      title: f.title.value.trim(),
      typeParameters: enabled ? toLines(f.typeParameters.value) : [],
      category: category,
      description: {
        definition: f.definition.value.trim(),
        analogy: f.analogy.value.trim(),
        components: toLines(f.components.value),
        example: f.example.value.trim(),
      },
      state: {
        managed: toLines(f.managed.value),
      },
      purpose: {
        reason: f.reason.value,
        benefits: toLines(f.benefits.value),
        vision: f.vision.value.trim(),
        painPoints: toLines(f.painPoints.value),
      },
      actions: {
        signatures: enabled ? toLines(f.signatures.value) : [],
        allow: toLines(f.allow.value),
        restrict: toLines(f.restrict.value),
        interaction: f.interaction.value.trim(),
      },
      principle: {
        immutableRules: toLines(f.immutableRules.value),
        operationalPrinciple: words
          ? toLines(f.operationalPrinciple.value)
          : f.operationalPrinciple.value.trim(),
        tradeoffs: f.tradeoffs.value.trim(),
        lifecycle: toLines(f.lifecycle.value),
      },
      relations: {
        prev: f.prev.value.trim(),
        next: f.next.value.trim(),
        related: toLines(f.related.value),
      },
      codeLinks: toLines(f.codeLinks.value),
      sources: linesToSources(f.sources.value),
    };
    if (words) {
      values.notationLanguage = f.language.value;
    } else {
      values.atomic = f.atomic.checked;
      values.notationVersion = enabled ? 1 : undefined;
      values.sync = enabled ? syncs.value() : [];
    }
    return values;
  }

  var initial = collect();
  var errorMessage = h('p', { class: 'edit-error', role: 'alert' });
  var saveBtn = h('button', { type: 'button', class: 'edit-btn edit-btn--save' }, t.save);
  var cancelBtn = h('button', { type: 'button', class: 'edit-btn' }, t.cancel);
  function leaveEdit() {
    state.editing = false;
    renderConcept(slug);
  }
  saveBtn.addEventListener('click', function () {
    errorMessage.textContent = '';
    var edited = collect();
    if (!edited.category.length) {
      toast(t.saveFailed + ': ' + t.category, 'err');
      return;
    }
    if (!edited.description.definition) {
      toast(t.saveFailed + ': ' + t.definition, 'err');
      return;
    }
    if (!edited.purpose.reason.trim()) {
      toast(t.saveFailed + ': ' + t.reason, 'err');
      return;
    }
    var patch = collectEditPatch(c, initial, edited);
    if (!Object.keys(patch).length) {
      leaveEdit();
      return;
    }
    saveBtn.disabled = 'disabled';
    sendJson('PUT', '/api/concept/' + encodeURIComponent(slug), { patch: patch })
      .then(function (result) {
        // green→pending 강등 시엔 안내를 합쳐 한 토스트로(겹침 방지), 아니면 저장 완료만.
        if (result.downgradedToPending) toast(t.saved + ' — ' + t.downgradedNotice, 'warn');
        else toast(t.saved, 'ok');
        state.editing = false;
        return reloadConcept(slug);
      })
      .catch(function (e) {
        saveBtn.disabled = null;
        errorMessage.textContent = t.saveFailed + ': ' + e.message;
      });
  });
  cancelBtn.addEventListener('click', leaveEdit);

  var editEntry = conceptEntry(slug);
  var editGroup = CPTopnav.groupKeyOf(editEntry);
  setApp(
    CPSidebar.shell(
      slug,
      h('div', { class: 'wrap' }, [
        breadcrumbs([
          { label: t.home, href: '#/' },
          { label: editGroup, href: '#/group/' + encodeURIComponent(editGroup) },
          { label: displayName(c.title, slug) },
        ]),
        h('header', { class: 'hero' }, [
          statusBadge(c.status),
          words ? null : atomicBadge(c.atomic),
          h('h1', null, displayName(c.title, slug)),
        ]),
        h('div', { class: 'edit-bar' }, [saveBtn, cancelBtn]),
        errorMessage,
        notationIssueSection(editEntry, c),
        h('section', { class: 'section edit-form' }, [
          field(t.title, f.title),
          field(t.category, catBox),
          words ? null : choiceField(t.atomic, f.atomic),
          words ? null : choiceField(t.enableNotation, f.notation),
          notationFields,
          h('h2', null, t.description),
          field(t.definition, f.definition),
          field(t.analogy, f.analogy),
          field(t.components, f.components, t.linesHint),
          field(t.example, f.example),
          h('h2', null, t.managedState),
          notationField('state', t.managedState, f.managed, t.linesHint),
          h('h2', null, t.purpose),
          notationField('purpose', t.reason, f.reason, t.reasonHint),
          h('details', { class: 'legacy-purpose', open: hasLegacyPurpose ? '' : null }, [
            h('summary', null, t.legacyPurpose),
            field(t.benefits, f.benefits, t.linesHint),
            field(t.vision, f.vision),
            field(t.painPoints, f.painPoints, t.linesHint),
          ]),
          h('h2', null, t.allow + ' / ' + t.restrict),
          notationField('allow', t.allow, f.allow, t.linesHint),
          notationField('restrict', t.restrict, f.restrict, t.linesHint),
          field(t.interaction, f.interaction),
          h('h2', null, t.principle),
          notationField('principle', t.operationalPrinciple, f.operationalPrinciple, words ? t.linesHint : null),
          notationField('immutable', t.immutableRules, f.immutableRules, t.linesHint),
          field(t.tradeoffs, f.tradeoffs),
          field(t.lifecycle, f.lifecycle, t.linesHint),
          h('h2', null, t.relatedConcepts),
          field('prev', f.prev),
          field('next', f.next),
          words ? null : field(t.relatedSlugs, f.related, t.linesHint),
          field(t.codeLinksLabel, f.codeLinks, t.linesHint),
          field(t.sourcesLabel, f.sources, t.sourceLinesHint),
        ]),
        h('nav', { class: 'pagenav' }, [h('a', { href: '#/' }, t.conceptList)]),
      ])
    )
  );
}

// 초점 이웃만 추린다(knowledge-graph-view). 이름표 하나로 기능·개념 어느 쪽이든 찾는다.
// 기능 초점: 따르는 개념들 + 각 개념에 걸린 파일까지(기능→개념→코드).
// 개념 초점: 걸린 파일 + 그 개념을 따르는 기능.
function subgraphFor(data, slug) {
  var fid = 'f:' + slug;
  var isFeature = data.nodes.some(function (n) {
    return n.id === fid;
  });
  var focusId = isFeature ? fid : 'c:' + slug;
  var keep = {};
  keep[focusId] = true;
  data.edges.forEach(function (e) {
    if (e.source === focusId) keep[e.target] = true;
    if (e.kind === 'feature-concept' && e.target === focusId) keep[e.source] = true;
  });
  // 기능 초점이면 위에서 남은 개념들에 걸린 파일까지 이어 남긴다.
  data.edges.forEach(function (e) {
    if (e.kind === 'concept-file' && keep[e.source]) keep[e.target] = true;
  });
  return {
    nodes: data.nodes.filter(function (n) {
      return keep[n.id];
    }),
    edges: data.edges.filter(function (e) {
      return keep[e.source] && keep[e.target];
    }),
  };
}

// 누른 점과 선으로 바로 이어진 이웃(1촌)만 모은다 — 클릭 강조에 쓴다(knowledge-graph-view
// 불변 "점을 누르면 그 점과 바로 이어진 이웃을 함께 도드라지게 표시").
function neighborIds(data, id) {
  var keep = {};
  keep[id] = true;
  data.edges.forEach(function (e) {
    if (e.source === id) keep[e.target] = true;
    if (e.target === id) keep[e.source] = true;
  });
  return keep;
}

// 초점 선택 드롭다운: 기능·개념을 묶음으로 나눠 담고, 변경 시 #/graph/<slug> 로
// 이동한다(전체 보기는 __all). 이름표 하나로 어느 쪽이든 찾아간다(globally-unique-slug).
function focusSelect(features, concepts, value) {
  var t = state.t;
  var sel = h('select', { class: 'graph-focus', 'aria-label': t.graphTitle });
  sel.appendChild(h('option', { value: '__all' }, t.allConcepts));
  function optgroup(label, items) {
    if (!items.length) return;
    var g = h('optgroup', { label: label });
    items.forEach(function (it) {
      g.appendChild(h('option', { value: it.slug }, displayName(it.title, it.slug)));
    });
    sel.appendChild(g);
  }
  optgroup(t.featureNode, features);
  optgroup(t.conceptNode, concepts);
  sel.value = value;
  sel.addEventListener('change', function () {
    window.location.hash = '/graph/' + sel.value;
  });
  return sel;
}

// ---- 뷰: 지식 그래프 ----
// focusSlug: 기능/개념 slug면 그 이웃만, '__all'이면 전체.
// 없으면 그래프의 뿌리인 첫 기능을 기본 포커스로 한다(기능이 없으면 첫 개념).
function viewGraph(focusSlug) {
  var t = state.t;
  var full = state.manifest.graph || { nodes: [], edges: [] };
  var concepts = state.manifest.concepts || [];
  var features = state.manifest.features || [];
  var isAll = focusSlug === '__all';
  var fallback = features.length ? features[0].slug : concepts.length ? concepts[0].slug : null;
  var effective = isAll ? null : focusSlug || fallback;
  var data = effective ? subgraphFor(full, effective) : full;
  // 노드 색상 범례 — 그래프 우측 상단에 오버레이로 항상 표시
  var legend = h('div', { class: 'graph-legend' }, [
    h('span', { class: 'lg' }, [h('i', { class: 'dot dot--feature' }), t.featureNode]),
    h('span', { class: 'lg' }, [h('i', { class: 'dot dot--concept' }), t.conceptNode]),
    h('span', { class: 'lg' }, [h('i', { class: 'dot dot--file' }), t.fileNode]),
  ]);
  var svg = h('svg', { id: 'graph', class: 'graph' });
  var zoomBox = h('span', { class: 'graph-zoom' });
  var focusFeature = null;
  features.forEach(function (f) {
    if (f.slug === effective) focusFeature = f;
  });
  var focusTitle = focusFeature ? focusFeature.title : conceptTitle(effective);
  var crumbs = effective
    ? breadcrumbs([
        { label: t.home, href: '#/' },
        { label: t.graphTitle, href: '#/graph/__all' },
        { label: displayName(focusTitle, effective) },
      ])
    : breadcrumbs([{ label: t.home, href: '#/' }, { label: t.graphTitle }]);
  setApp(
    h('div', { class: 'graph-shell' }, [
      h('header', { class: 'graph-bar' }, [
        crumbs,
        features.length || concepts.length
          ? focusSelect(features, concepts, effective || '__all')
          : null,
        zoomBox,
      ]),
      svg,
      legend,
    ]),
    { graph: true }
  );
  renderGraph(svg, data, ++renderGen, zoomBox);
}

// 의존성 없는 force-directed 시뮬레이션. 라벨은 textContent로만 설정한다.
// 카메라(viewBox) 배율: 프리셋 선택(폭맞춤·쪽맞춤·75~200%) — 휠 줌은 민감해서 제공하지 않는다.
// 휠은 상하좌우 스크롤(팬), 빈 배경 드래그도 팬. 처음에는 쪽맞춤하며, 사용자가 팬하기 전까지
// 시뮬레이션이 움직이는 동안 계속 다시 맞춘다(추적).
function renderGraph(svg, data, gen, zoomBox) {
  var NS = 'http://www.w3.org/2000/svg';
  function size() {
    return {
      w: svg.clientWidth || window.innerWidth,
      h: svg.clientHeight || window.innerHeight - 56,
    };
  }
  var dim = size(),
    W = dim.w,
    H = dim.h;
  var view = { x: 0, y: 0, w: W, h: H };
  // architecture.md의 「지식 그래프의 생김새」에 따라 처음에는 그래프 전체를 쪽맞춤한다.
  var trackMode = 'fitp'; // 'fitw'(폭맞춤) | 'fitp'(쪽맞춤) — 퍼센트 배율은 추적 없음
  var tracking = true; // 팬/스크롤하는 순간 false — 같은 옵션을 다시 선택하면 재추적
  function applyView() {
    svg.setAttribute('viewBox', view.x + ' ' + view.y + ' ' + view.w + ' ' + view.h);
  }
  applyView();
  var n = data.nodes.length || 1;
  var nodes = data.nodes.map(function (d, i) {
    var a = (i / n) * Math.PI * 2,
      R = Math.min(W, H) * 0.32;
    return {
      id: d.id,
      label: d.label,
      type: d.type,
      href: d.href,
      title: d.title,
      x: W / 2 + Math.cos(a) * R,
      y: H / 2 + Math.sin(a) * R,
      vx: 0,
      vy: 0,
      fixed: false,
      drag: false,
    };
  });
  var byId = {};
  nodes.forEach(function (d) {
    byId[d.id] = d;
  });
  var edges = data.edges
    .map(function (e) {
      return { s: byId[e.source], t: byId[e.target] };
    })
    .filter(function (e) {
      return e.s && e.t;
    });
  var gE = h('g');
  svg.appendChild(gE);
  var gN = h('g');
  svg.appendChild(gN);
  var lines = edges.map(function () {
    var l = document.createElementNS(NS, 'line');
    l.setAttribute('class', 'gedge');
    gE.appendChild(l);
    return l;
  });
  function toLocal(ev) {
    var r = svg.getBoundingClientRect();
    return {
      x: ((ev.clientX - r.left) / r.width) * view.w + view.x,
      y: ((ev.clientY - r.top) / r.height) * view.h + view.y,
    };
  }

  // 노드 경계 상자(라벨 폭 여유 포함)
  function bbox() {
    var b = { minX: 1e9, minY: 1e9, maxX: -1e9, maxY: -1e9 };
    nodes.forEach(function (d) {
      if (d.x < b.minX) b.minX = d.x;
      if (d.x > b.maxX) b.maxX = d.x;
      if (d.y < b.minY) b.minY = d.y;
      if (d.y > b.maxY) b.maxY = d.y;
    });
    return b;
  }
  var PAD = 60,
    LABEL_ROOM = 150;
  // 쪽맞춤: 그래프 전체가 화면 안에 들어오게
  function fitPage() {
    if (!nodes.length) return;
    var b = bbox();
    var bw = b.maxX - b.minX + PAD * 2 + LABEL_ROOM,
      bh = b.maxY - b.minY + PAD * 2;
    var ar = W / H;
    if (bw / bh > ar) bh = bw / ar;
    else bw = bh * ar;
    view.x = (b.minX + b.maxX + LABEL_ROOM) / 2 - bw / 2;
    view.y = (b.minY + b.maxY) / 2 - bh / 2;
    view.w = bw;
    view.h = bh;
    applyView();
  }
  // 폭맞춤: 그래프 폭을 화면 폭에 맞추고 위 정렬 — 세로로 길면 휠 스크롤로 내려본다
  function fitWidth() {
    if (!nodes.length) return;
    var b = bbox();
    var bw = b.maxX - b.minX + PAD * 2 + LABEL_ROOM;
    view.x = b.minX - PAD;
    view.y = b.minY - PAD;
    view.w = bw;
    view.h = bw * (H / W);
    applyView();
  }
  // 퍼센트 배율: 100% = 1css픽셀 : 1좌표. 현재 중심 유지.
  function setPercent(p) {
    var cx = view.x + view.w / 2,
      cy = view.y + view.h / 2;
    view.w = W / (p / 100);
    view.h = H / (p / 100);
    view.x = cx - view.w / 2;
    view.y = cy - view.h / 2;
    applyView();
  }

  // 휠 = 스크롤(팬). 줌은 휠에 두지 않는다(민감도 문제) — 배율은 프리셋 선택으로만.
  svg.addEventListener(
    'wheel',
    function (ev) {
      ev.preventDefault();
      tracking = false;
      var r = svg.getBoundingClientRect();
      view.x += (ev.deltaX / r.width) * view.w;
      view.y += (ev.deltaY / r.height) * view.h;
      applyView();
    },
    { passive: false }
  );
  svg.addEventListener('mousedown', function (ev) {
    var t = ev.target;
    while (t && t !== svg) {
      // 노드 위 드래그는 노드 이동이 우선
      if (t.getAttribute && /\bgnode\b/.test(t.getAttribute('class') || '')) return;
      t = t.parentNode;
    }
    ev.preventDefault();
    tracking = false;
    var start = { x: ev.clientX, y: ev.clientY, vx: view.x, vy: view.y };
    var r = svg.getBoundingClientRect();
    function mv(e2) {
      view.x = start.vx - ((e2.clientX - start.x) / r.width) * view.w;
      view.y = start.vy - ((e2.clientY - start.y) / r.height) * view.h;
      applyView();
    }
    function up() {
      window.removeEventListener('mousemove', mv);
      window.removeEventListener('mouseup', up);
    }
    window.addEventListener('mousemove', mv);
    window.addEventListener('mouseup', up);
  });

  // 배율 프리셋 선택: 폭맞춤 · 쪽맞춤(기본) · 75~200%
  if (zoomBox) {
    var zsel = h('select', {
      class: 'graph-focus graph-zoom-sel',
      'aria-label': state.t.zoomLabel,
    });
    [
      ['fitw', state.t.fitWidth],
      ['fitp', state.t.fitPage],
      ['75', '75%'],
      ['100', '100%'],
      ['125', '125%'],
      ['150', '150%'],
      ['200', '200%'],
    ].forEach(function (o) {
      zsel.appendChild(h('option', { value: o[0] }, o[1]));
    });
    zsel.value = 'fitp';
    zsel.addEventListener('change', function () {
      var v = zsel.value;
      if (v === 'fitw') {
        trackMode = 'fitw';
        tracking = true;
        fitWidth();
      } else if (v === 'fitp') {
        trackMode = 'fitp';
        tracking = true;
        fitPage();
      } else {
        tracking = false;
        setPercent(parseInt(v, 10));
      }
    });
    zoomBox.appendChild(zsel);
  }

  // 파일 노드 호버 툴팁: 전체 경로 + 경로 복사 버튼. graph-shell 안에 두어 라우트 전환 시 함께 제거된다.
  var tip = buildFileTip(svg, function () {
    return view;
  });

  // 점 클릭 강조(knowledge-graph-view): 누른 점과 이웃만 도드라지고,
  // 갈 화면이 있는 점이면 바로가기 단추가 그 점 곁에 뜬다. 같은 점을 다시 누르면 풀린다.
  var picked = null;
  var goBtn = buildGoButton(svg, function () {
    return view;
  });
  function applyPick() {
    var hl = picked ? neighborIds(data, picked.id) : null;
    if (hl) svg.classList.add('graph--picked');
    else svg.classList.remove('graph--picked');
    groups.forEach(function (g, i) {
      if (hl && hl[nodes[i].id]) g.classList.add('gnode--hl');
      else g.classList.remove('gnode--hl');
    });
    lines.forEach(function (l, i) {
      var e = edges[i];
      if (hl && (e.s.id === picked.id || e.t.id === picked.id)) l.classList.add('gedge--hl');
      else l.classList.remove('gedge--hl');
    });
    if (picked) goBtn.show(picked);
    else goBtn.hide();
  }

  var groups = nodes.map(function (d) {
    var g = document.createElementNS(NS, 'g');
    g.setAttribute('class', 'gnode gnode--' + d.type);
    var c = document.createElementNS(NS, 'circle');
    // 기능은 그래프의 뿌리 — 가장 크게, 파일은 잎 — 가장 작게 그린다.
    c.setAttribute('r', d.type === 'file' ? 5 : d.type === 'feature' ? 11 : 9);
    g.appendChild(c);
    var tx = document.createElementNS(NS, 'text');
    tx.setAttribute('x', 13);
    tx.setAttribute('y', 4);
    tx.textContent = d.label;
    g.appendChild(tx);
    // 파일 노드는 커스텀 툴팁이 경로를 보여주므로 네이티브 <title>은 개념·기능에만 둔다.
    if (d.type !== 'file') {
      var tt = document.createElementNS(NS, 'title');
      tt.textContent = d.title || d.label;
      g.appendChild(tt);
    }
    g.addEventListener('mousedown', function (ev) {
      ev.preventDefault();
      d.fixed = true;
      d.drag = false;
      function mv(e2) {
        var p = toLocal(e2);
        d.x = p.x;
        d.y = p.y;
        d.drag = true;
        heat = Math.max(heat, REHEAT); // 끌린 노드 주변만 다시 자리를 잡도록 약하게 데운다
      }
      function up() {
        window.removeEventListener('mousemove', mv);
        window.removeEventListener('mouseup', up);
        setTimeout(function () {
          d.drag = false;
        }, 0);
      }
      window.addEventListener('mousemove', mv);
      window.addEventListener('mouseup', up);
    });
    if (d.type === 'file') {
      g.addEventListener('mouseenter', function () {
        tip.show(d);
      });
      g.addEventListener('mouseleave', function () {
        tip.scheduleHide();
      });
    }
    // 클릭은 이동이 아니라 강조다 — 이동은 곁에 뜨는 바로가기 단추가 맡는다.
    g.style.cursor = 'pointer';
    g.addEventListener('click', function () {
      if (d.drag) return;
      picked = picked && picked.id === d.id ? null : d;
      applyPick();
    });
    gN.appendChild(g);
    return g;
  });
  // 배치 물리의 세기(heat). 1에서 시작해 매 프레임 조금씩 식으며, MIN_HEAT 아래로 내려가면
  // 계산을 멈춰 그래프가 완전히 정지한다. 드래그처럼 배치가 흐트러지는 조작에만 약하게 다시 데운다.
  var heat = 1;
  var COOLING = 0.98; // 프레임당 감쇠 — 약 3초면 정지
  var MIN_HEAT = 0.02; // 이 아래는 정지로 간주
  var REHEAT = 0.25; // 드래그 시 되살리는 세기(초기의 1/4)
  var DAMPING = 0.8; // 속도 감쇠 — 높을수록 출렁인다
  var MAX_SPEED = 3; // 프레임당 최대 이동(px)
  var MAX_REPULSION = 1.5; // 반발력 상한 — 노드가 겹쳐도 튕겨나가지 않게 한다
  function tick() {
    if (gen !== renderGen) return; // 라우트가 바뀌면 루프 종료
    if (heat > MIN_HEAT) {
      for (var i = 0; i < nodes.length; i++)
        for (var j = i + 1; j < nodes.length; j++) {
          var a = nodes[i],
            b = nodes[j],
            dx = a.x - b.x,
            dy = a.y - b.y,
            d2 = dx * dx + dy * dy + 0.01,
            dd = Math.sqrt(d2),
            // 반발력에 상한을 둔다 — 상한이 없으면 두 노드가 겹칠 때 힘이 발산해 서로 튕겨낸다.
            f = Math.min(2600 / d2, MAX_REPULSION) * heat;
          a.vx += (dx / dd) * f;
          a.vy += (dy / dd) * f;
          b.vx -= (dx / dd) * f;
          b.vy -= (dy / dd) * f;
        }
      edges.forEach(function (e) {
        var dx = e.t.x - e.s.x,
          dy = e.t.y - e.s.y,
          dd = Math.sqrt(dx * dx + dy * dy) + 0.01,
          f = (dd - 96) * 0.02 * heat;
        e.s.vx += (dx / dd) * f;
        e.s.vy += (dy / dd) * f;
        e.t.vx -= (dx / dd) * f;
        e.t.vy -= (dy / dd) * f;
      });
      nodes.forEach(function (d) {
        // 기능 점은 그래프의 뿌리 — 화면 가운데 쪽으로 더 세게 끌어 중앙에 자리 잡는다.
        var pull = d.type === 'feature' ? 0.01 : 0.002;
        d.vx += (W / 2 - d.x) * pull * heat;
        d.vy += (H / 2 - d.y) * pull * heat;
        d.vx *= DAMPING;
        d.vy *= DAMPING;
        // 속도 상한 — 한 프레임에 크게 도약해 시선을 끄는 움직임을 막는다.
        var sp = Math.sqrt(d.vx * d.vx + d.vy * d.vy);
        if (sp > MAX_SPEED) {
          d.vx = (d.vx / sp) * MAX_SPEED;
          d.vy = (d.vy / sp) * MAX_SPEED;
        }
        if (!d.fixed) {
          d.x += d.vx;
          d.y += d.vy;
        }
        // 경계에 닿으면 해당 축 속도를 죽인다 — 남겨두면 벽을 밀며 떠는 움직임이 된다.
        var cx = Math.max(24, Math.min(W - 24, d.x));
        var cy = Math.max(24, Math.min(H - 24, d.y));
        if (cx !== d.x) d.vx = 0;
        if (cy !== d.y) d.vy = 0;
        d.x = cx;
        d.y = cy;
      });
      lines.forEach(function (l, i) {
        var e = edges[i];
        l.setAttribute('x1', e.s.x);
        l.setAttribute('y1', e.s.y);
        l.setAttribute('x2', e.t.x);
        l.setAttribute('y2', e.t.y);
      });
      groups.forEach(function (g, i) {
        g.setAttribute('transform', 'translate(' + nodes[i].x + ',' + nodes[i].y + ')');
      });
      heat *= COOLING; // 식히기: 초기 정렬을 마치면 스스로 멎는다
    }
    if (tracking) {
      trackMode === 'fitp' ? fitPage() : fitWidth();
    } // 팬하기 전까지 배치 추적
    tip.reposition(); // 노드가 움직이는 동안 툴팁을 따라붙인다
    goBtn.reposition(); // 바로가기 단추도 누른 점을 따라붙인다
    requestAnimationFrame(tick);
  }
  // 빈 배경을 누르면 강조를 푼다 — 전체가 다시 또렷해진다.
  svg.addEventListener('click', function (ev) {
    if (ev.target === svg) {
      picked = null;
      applyPick();
    }
  });
  if (data.nodes.length) requestAnimationFrame(tick);
}

// 바로가기 단추 빌더(knowledge-graph-view): 누른 점 곁에 그 점의 화면으로 가는 링크를 띄운다.
// 갈 화면이 없는 점(파일)에는 띄우지 않는다. 노드 좌표(현재 뷰박스 기준)를 화면 좌표로 바꿔
// fixed 위치에 두고, 시뮬레이션이 움직이는 동안 따라붙는다.
function buildGoButton(svg, getView) {
  var el = document.createElement('a');
  el.className = 'gbtn';
  el.style.display = 'none';
  el.textContent = state.t.goTo;
  (svg.parentNode || document.body).appendChild(el);
  var active = null;
  function reposition() {
    if (!active) return;
    var view = getView();
    var r = svg.getBoundingClientRect();
    var sx = ((active.x - view.x) / view.w) * r.width + r.left;
    var sy = ((active.y - view.y) / view.h) * r.height + r.top;
    el.style.left = sx + 14 + 'px';
    el.style.top = sy + 14 + 'px';
  }
  return {
    show: function (d) {
      if (!d.href) {
        active = null;
        el.style.display = 'none';
        return;
      }
      active = d;
      el.setAttribute('href', d.href);
      el.style.display = '';
      reposition();
    },
    hide: function () {
      active = null;
      el.style.display = 'none';
    },
    reposition: reposition,
  };
}

// 파일 노드 호버 툴팁 빌더: 전체 경로 표시 + 경로 복사 버튼. 노드 좌표(현재 뷰박스 기준)를
// 화면 좌표로 변환해 fixed 위치에 띄우고, 노드↔툴팁 사이 이동을 허용하도록 지연 숨김한다.
function buildFileTip(svg, getView) {
  var el = document.createElement('div');
  el.className = 'gtip';
  el.style.display = 'none';
  var pathEl = document.createElement('span');
  pathEl.className = 'gtip__path';
  var copyBtn = document.createElement('button');
  copyBtn.type = 'button';
  copyBtn.className = 'gtip__copy';
  copyBtn.textContent = state.t.copyPath;
  el.appendChild(copyBtn);
  el.appendChild(pathEl); // 복사 버튼을 경로 좌측에 둔다
  (svg.parentNode || document.body).appendChild(el);

  var active = null,
    hideTimer = null,
    btnTimer = null;
  function place() {
    if (!active) return;
    var r = svg.getBoundingClientRect();
    var v = getView();
    el.style.left = r.left + ((active.x - v.x) / v.w) * r.width + 12 + 'px';
    el.style.top = r.top + ((active.y - v.y) / v.h) * r.height - 8 + 'px';
  }
  function hide() {
    active = null;
    el.style.display = 'none';
  }
  function clearHide() {
    if (hideTimer) {
      clearTimeout(hideTimer);
      hideTimer = null;
    }
  }
  function flashBtn(label) {
    copyBtn.textContent = label;
    if (btnTimer) clearTimeout(btnTimer);
    btnTimer = setTimeout(function () {
      copyBtn.textContent = state.t.copyPath;
    }, 1200);
  }
  copyBtn.addEventListener('click', function () {
    copyText(pathEl.textContent)
      .then(function () {
        flashBtn(state.t.copied);
      })
      .catch(function () {
        flashBtn(state.t.copyFailed);
      });
  });
  el.addEventListener('mouseenter', clearHide);
  el.addEventListener('mouseleave', hide);
  return {
    show: function (d) {
      clearHide();
      active = d;
      pathEl.textContent = d.title;
      copyBtn.textContent = state.t.copyPath;
      el.style.display = 'flex';
      place();
    },
    scheduleHide: function () {
      clearHide();
      hideTimer = setTimeout(hide, 180);
    },
    reposition: function () {
      if (active) place();
    },
  };
}

// ---- 에러/미발견 ----
function renderError() {
  renderGen++;
  setApp(h('div', { class: 'wrap' }, [h('p', { class: 'muted' }, state.t.loadError), pagenav()]));
}
function renderMissing() {
  renderGen++;
  setApp(h('div', { class: 'wrap' }, [h('p', { class: 'muted' }, state.t.notFound), pagenav()]));
}

// ---- 라우터 ----
function route() {
  renderGen++; // 이전 그래프 루프 중단
  diffGen++; // 다른 화면으로 가면 늦게 온 승인본 응답을 버린다
  var hash = window.location.hash.replace(/^#/, '') || '/';
  var parts = hash.split('/').filter(Boolean); // ['concept','slug'] 등
  if (parts[0] === 'concept' && parts[1]) return viewConcept(decodeURIComponent(parts[1]));
  if (parts[0] === 'feature' && parts[1]) return viewFeature(decodeURIComponent(parts[1]));
  if (parts[0] === 'graph') return viewGraph(parts[1] ? decodeURIComponent(parts[1]) : null);
  if (parts[0] === 'group' && parts[1]) {
    var group = decodeURIComponent(parts[1]);
    var focus = group === '__features' && parts[2] ? decodeURIComponent(parts[2]) : null;
    return viewIndex(group, focus);
  }
  if (parts[0] === 'architecture') return viewDoc('architecture');
  if (parts[0] === 'infra') return viewDoc('infra');
  return viewIndex();
}

// 편집 가능 여부 감지: 쓰기 서버(serve.mjs)면 /api/health가 응답한다.
// 정적 배포(서버 없음)면 실패 → 읽기 전용으로 동작.
function detectEditable() {
  return fetch('/api/health', { cache: 'no-store' })
    .then(function (r) {
      return r.ok ? r.json() : null;
    })
    .then(function (j) {
      state.editable = !!(j && j.editable);
      state.transitions = (j && j.transitions) || null;
      var pn = j && j.project && j.project.name;
      state.projectName = typeof pn === 'string' && pn ? pn : null;
    })
    .catch(function () {
      state.editable = false;
      state.transitions = null;
      state.projectName = null;
    });
}

function setManifest(manifest) {
  state.manifest = manifest;
  // locale이 없는 옛 manifest는 기존 프로젝트 기본 언어인 한국어로 표시한다.
  var locale = manifest.locale === 'en' ? 'en' : 'ko';
  state.t = I18N[locale];
  document.documentElement.lang = locale;
}

function boot() {
  Promise.all([fetchJson('manifest.json'), detectEditable()])
    .then(function (res) {
      setManifest(res[0]);
      window.addEventListener('hashchange', route);
      route();
    })
    .catch(function () {
      var app = document.getElementById('app');
      app.textContent = '';
      app.appendChild(h('div', { class: 'wrap' }, h('p', { class: 'muted' }, state.t.loadError)));
    });
}

boot();
