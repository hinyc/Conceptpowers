// @concept:output-locale @concept:human-owns-contract
// src/i18n/autoApprovedList.ts
// 작업이 끝날 때 사람에게 보이는 판단 기록 목록(자동 승인)의 문구를 ko/en 두 벌로 둔다.
// en은 `typeof ko`로 묶어 키·인자가 어긋나면 타입 오류가 난다(gateMessages와 같은 방식).
import type { Locale } from '../schema/initConfig.js';

const ko = {
  title: (n: number, signed: number, unsigned: number) =>
    `[Conceptpowers] 자동 승인 켜짐 — 이번 작업에서 사람에게 묻지 않고 남은 판단 기록 ${n}건 (승인 에이전트 서명 ${signed}건 · 확인 필요 ${unsigned}건):`,
  settle: '정착(검토 중 → 초록)',
  approve: '승인(빨강 → 초록)',
  noCode: '코드무관 기록',
  testReview: (result: string) => `테스트 검토 기록(${result})`,
  signed: '[승인 에이전트]',
  unsigned: '[확인 필요]',
  noReason: '사유 없음',
  code: '바뀐 코드',
  otherCode: '이번 작업에서 바뀐 그 밖의 코드',
  more: (n: number) => `외 ${n}개`,
  footer:
    '되돌리거나 다시 볼 것이 있으면 알려 주세요. 개념별 차이: conceptpowers changed (승인본과 비교)',
};

const en: typeof ko = {
  title: (n: number, signed: number, unsigned: number) =>
    `[Conceptpowers] Auto-approval on — ${n} record(s) left in this work without asking you (${signed} signed by the auto-approver · ${unsigned} needs review):`,
  settle: 'settled (pending → green)',
  approve: 'approved (red → green)',
  noCode: 'no-code record',
  testReview: (result: string) => `test-review record (${result})`,
  signed: '[auto-approver]',
  unsigned: '[needs review]',
  noReason: 'no reason',
  code: 'changed code',
  otherCode: 'Other code changed in this work',
  more: (n: number) => `${n} more`,
  footer:
    'Tell me if anything should be reverted or rechecked. Per-concept diff: conceptpowers changed (against the approved copy)',
};

export const autoApprovedText: Record<Locale, typeof ko> = { ko, en };
export type AutoApprovedText = typeof ko;
