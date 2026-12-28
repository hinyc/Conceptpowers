// @concept:feature-spec-bridge @concept:globally-unique-slug
import { z } from 'zod';
import { ConceptSource, ConceptStatus, SlugSchema } from './concept.js';

// feature는 "기능"의 1급 엔티티. 관련 개념(concepts)과 구현 경로(codePaths)의 단일 원본이다.
// concept↔feature 역방향(개념→기능)은 뷰어가 이 선언으로부터 파생한다.
// 이름표 규칙(모양·예약어)은 개념과 같은 하나를 쓴다.
const slug = SlugSchema;
const group = z
  .string()
  .regex(/^([a-z0-9]+(-[a-z0-9]+)*)(\/[a-z0-9]+(-[a-z0-9]+)*)*$/)
  .or(z.literal(''))
  .default('');

const FeatureSyncSchema = z.object({
  name: z.string().default(''),
  when: z.string(),
  where: z.string().optional(),
  then: z.array(z.string()).default([]),
});
export type FeatureSync = z.infer<typeof FeatureSyncSchema>;

const v2 = {
  notationLanguage: z.enum(['ko', 'en']).optional(),
  purpose: z.string().optional(),
  conceptNames: z.record(slug).optional(),
  syncs: z.array(FeatureSyncSchema).optional(),
  operationalPrinciple: z.array(z.string()).optional(),
  status: ConceptStatus.optional(),
  sources: z.array(ConceptSource).optional(),
};

export const FeatureSchema = z
  .object({
    slug,
    group,
    title: z.string().min(1),
    description: z.string().default(''),
    concepts: z.array(slug).default([]),
    codePaths: z.array(z.string()).default([]),
    notationVersion: z.literal(2).optional(),
    ...v2,
  })
  .superRefine((value, ctx) => {
    if (value.notationVersion === 2) {
      if (!value.notationLanguage)
        ctx.addIssue({
          code: 'custom',
          path: ['notationLanguage'],
          message: 'E_LANGUAGE: notationLanguage must be ko or en',
        });
      return;
    }
    for (const field of Object.keys(v2) as (keyof typeof v2)[]) {
      if (value[field] !== undefined)
        ctx.addIssue({ code: 'custom', path: [field], message: 'Requires notationVersion: 2' });
    }
  });

export type Feature = z.infer<typeof FeatureSchema>;

export function parseFeature(input: unknown): Feature {
  return FeatureSchema.parse(input);
}
