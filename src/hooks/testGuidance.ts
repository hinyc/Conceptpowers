// @concept:concept-driven-tests
// 세션 시작과 두 테스트 게이트에서 시나리오의 근거와 범위를 같은 기준으로 안내한다.
export const testScenarioGuidance =
  'Derive each test scenario from a green concept rule (actions.allow / actions.restrict / principle.immutableRules) or a related green v2 feature sync. Cite the concept and rule or the feature and sync name. If neither covers the assertion, stop until the missing concept rule (conceptpowers:update-concepts) or feature sync (conceptpowers:scan) is approved.';
