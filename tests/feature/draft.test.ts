// @concept:feature-spec-bridge @concept:human-owns-contract
import { expect, it } from 'vitest';
import { parseConcept } from '../../src/schema/concept.js';
import { parseFeature } from '../../src/schema/feature.js';
import { buildFeatureDraft } from '../../src/feature/draft.js';

const spec = parseFeature({
  slug: 'publish',
  title: 'Publish',
  concepts: ['post', 'log', 'missing'],
});
function member(slug: string, title: string) {
  return parseConcept({
    slug,
    title,
    category: ['behavior'],
    notationVersion: 1,
    description: { definition: 'text' },
    purpose: { reason: 'test' },
    actions: {},
    principle: {},
  });
}

it('같은 제목을 구분하고 조건의 호출만 고친다. 기능 밖 참조는 원문으로 남긴다', () => {
  const post = member('post', 'My Post');
  const other = { name: 'outside', when: 'publish(p)', then: ['@outside.save(p)'] };
  post.sync = [
    { name: 'mark', when: 'publish(p)', where: 'label(p) = "@log.tag(p)"', then: ['@log.tag(p)'] },
    other,
  ];
  post.actions.interaction = 'An unrelated sentence. See log. Not logger.';
  const out = buildFeatureDraft(spec, [post, member('log', 'MyPost')], 'en');
  expect(out.missing).toEqual(['missing']);
  expect(out.interactions).toEqual([{ slug: 'post', text: 'See log.' }]);
  expect(out.draft.conceptNames).toEqual({ MyPost: 'post', MyPost2: 'log' });
  expect(out.draft.syncs).toEqual([
    {
      name: 'mark',
      when: 'MyPost.publish(p)',
      where: 'MyPost.label(p) = "@log.tag(p)"',
      then: ['MyPost2.tag(p)'],
    },
  ]);
  expect(out.untranslated).toMatchObject([{ slug: 'post', sync: other }]);
});

it('예약어·기호가 있는 제목도 쓸 수 있는 이름을 만들고 이미 2판인 기능은 유지한다', () => {
  const out = buildFeatureDraft(spec, [member('post', 'where'), member('log', '1. log')], 'en');
  expect(out.draft.conceptNames).toEqual({ where2: 'post', _log: 'log' });
  const original = { ...out.draft, status: 'green' as const, purpose: 'Publish posts' };
  expect(buildFeatureDraft(original, [], 'ko')).toMatchObject({
    from: 2,
    language: 'en',
    draft: original,
  });
});
