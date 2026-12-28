// @concept:concept-shape @concept:globally-unique-slug @concept:viewer-readability @concept:concept-scope @concept:concept-provenance
import { z } from 'zod';
import { describeNotationIssue, notationIssues } from '../concept/notation.js';
import type { Locale } from './initConfig.js';

export const ConceptCategory = z.enum(['feature', 'behavior', 'role', 'permission', 'term']);
export type ConceptCategory = z.infer<typeof ConceptCategory>;

// 'none'은 `@concept:none `(개념 없음 명시) 예약 마커라 실제 개념 slug로 쓸 수 없다.
// 이름표 모양(kebab-case)의 단일 원본 — 기능 기록·뷰어 서버도 이것을 가져다 쓴다.
export const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const RESERVED_SLUGS = new Set(['constructor', 'prototype', '__proto__', 'none']);
export const SlugSchema = z
  .string()
  .regex(SLUG_RE, 'slug must be kebab-case')
  .refine((s) => !RESERVED_SLUGS.has(s), 'slug must not be a reserved name');
const slug = SlugSchema;

// 승인 상태: green = 검증된 source of truth, pending = 사용자 작성·정착 전(미적용),
// red = 미승인(자동추론 기본/거부). 기본값은 red(특권 상태 pending은 명시 지정만).
export const ConceptStatus = z.enum(['green', 'pending', 'red']);
export type ConceptStatus = z.infer<typeof ConceptStatus>;

// 개념이 어디서 왔는지 밝히는 근거 하나(concept-provenance). code/reference는 path로
// 코드 자리·참고자료 좌표를 가리키고, decision은 path 없이 판단만으로 성립한다 — 사람이 정한 것이
// 아니면(에이전트가 다른 개념·요청의 맥락에 기대 쓴 규칙) supports에 에이전트의 판단임과 기댄 것을 밝힌다.
export const ConceptSourceKind = z.enum(['code', 'reference', 'decision']);
export type ConceptSourceKind = z.infer<typeof ConceptSourceKind>;

export const ConceptSource = z
  .object({
    kind: ConceptSourceKind,
    path: z.string().default(''),
    locator: z.string().default(''),
    supports: z.string().default(''),
  })
  .refine((s) => s.kind === 'decision' || s.path.trim() !== '', {
    message: 'code/reference source requires a non-empty path',
  })
  .refine((s) => s.kind !== 'decision' || s.supports.trim() !== '', {
    message: 'decision source requires a non-empty supports',
  });
export type ConceptSource = z.infer<typeof ConceptSource>;

const StoredConcept = z.object({
  atomic: z.boolean().optional(),
  // 모르는 판(3 이상 등)도 읽는다 — 그 문서 하나의 결격(notationIssues)으로 알리고 개념 목록 읽기는 무너지지 않게.
  notationVersion: z.number().optional(),
  // 2판 문서를 쓸 때의 프로젝트 언어(ko·en). 틀린 값도 읽고 검사는 notationIssues가 한다.
  notationLanguage: z.string().optional(),
  typeParameters: z.array(z.string()).optional(),
  sync: z
    .array(
      z.object({
        name: z.string(),
        when: z.string(),
        where: z.string().optional(),
        then: z.array(z.string()),
      })
    )
    .optional(),
  slug,
  group: z
    .string()
    .regex(/^([a-z0-9]+(-[a-z0-9]+)*)(\/[a-z0-9]+(-[a-z0-9]+)*)*$/)
    .or(z.literal(''))
    .default(''),
  category: z.array(ConceptCategory).min(1, 'category must have at least one item'),
  number: z.number().int().positive().optional(),
  status: ConceptStatus.default('red'),
  title: z.string().min(1),
  // 같은 개념을 부르는 다른 이름들. 찾아오는 데에만 쓰이고 개념을 가리키는 열쇠는
  // 언제나 slug다 — 없어도 개념은 성립하므로 기본값은 빈 배열이다.
  aliases: z.array(z.string().min(1, 'alias must not be empty')).default([]),
  description: z.object({
    definition: z.string().min(1),
    analogy: z.string().default(''),
    components: z.array(z.string()).default([]),
    example: z.string().default(''),
  }),
  // 이 개념이 스스로 관리하는 대상. 개념이 사라지면 함께 사라지는 것들이며,
  // 허용·제한 행동이 바꾸는 것이 바로 이 대상이다. 옛 본문에는 없던 칸이라 기본값은 비어 있다.
  state: z
    .object({
      managed: z.array(z.string()).default([]),
    })
    .default({}),
  purpose: z.object({
    reason: z.string().min(1).max(2000),
    benefits: z.array(z.string()).default([]),
    vision: z.string().default(''),
    painPoints: z.array(z.string()).default([]),
  }),
  actions: z.object({
    signatures: z.array(z.string()).optional(),
    allow: z.array(z.string()).default([]),
    restrict: z.array(z.string()).default([]),
    interaction: z.string().default(''),
  }),
  principle: z.object({
    immutableRules: z.array(z.string()).default([]),
    // 작동 원리 — 이 개념이 목적을 이루는 전형적인 장면("이렇게 하면 이렇게 된다").
    // 1판은 시나리오 한 문장, 2판은 한 줄에 장면 하나인 배열(첫 줄이 목적 장면)이다.
    // 옛 본문에는 없던 칸이라 기본값은 빈 문자열이다. 1판 문서의 배열은 notationIssues가 결격으로 알린다.
    operationalPrinciple: z.union([z.string(), z.array(z.string())]).default(''),
    tradeoffs: z.string().default(''),
    lifecycle: z.array(z.string()).default([]),
  }),
  relations: z
    .object({
      prev: z.string().default(''),
      next: z.string().default(''),
      related: z.array(z.string()).default([]),
    })
    .default({}),
  codeLinks: z.array(z.string()).default([]),
  sources: z.array(ConceptSource).default([]),
});

export type Concept = z.infer<typeof StoredConcept>;

// 손으로 고친 문법 오류는 원문을 읽고 위치를 알릴 수 있어야 한다. 필드 타입과 지원 판은 읽을 때도 검증한다.
export function parseStoredConcept(input: unknown): Concept {
  return StoredConcept.parse(input);
}

export function conceptSchemaForWrite(knownSlugs?: readonly string[], locale: Locale = 'ko') {
  return StoredConcept.superRefine((c, ctx) => {
    for (const issue of notationIssues(c, knownSlugs, locale)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: [issue.field],
        message: describeNotationIssue(issue),
      });
    }
  }).transform((c) => {
    if (!c.typeParameters?.length) delete c.typeParameters;
    if (!c.actions.signatures?.length) delete c.actions.signatures;
    if (!c.sync?.length) delete c.sync;
    return c;
  });
}

export const ConceptSchema = conceptSchemaForWrite();

export function parseConcept(input: unknown): Concept {
  return ConceptSchema.parse(input);
}
