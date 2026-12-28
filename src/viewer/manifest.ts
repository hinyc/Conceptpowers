// @concept:generated-not-hand-edited @concept:globally-unique-slug @concept:feature-spec-bridge
// src/viewer/manifest.ts
// 개념은 data/*.json에서 읽고, 기능은 상세 화면과 개념별 맞물림 목록에 쓸 본문을 함께 싣는다.
import type { Concept, ConceptStatus, ConceptCategory } from '../schema/concept.js';
import type { Feature } from '../schema/feature.js';
import { type Locale } from '../schema/initConfig.js';
import { notationIssues, type NotationIssue } from '../concept/notation.js';
import { buildGraphData, type GraphData } from './graph.js';

export interface ConceptEntry {
  slug: string;
  group: string;
  title: string;
  status: ConceptStatus;
  category: ConceptCategory[];
  // 찾아오는 길을 넓히는 다른 이름들(globally-unique-slug). 가리키는 열쇠는 언제나 slug다.
  aliases: string[];
  url: string;
  codeLinks: string[];
  notationIssues?: NotationIssue[];
}

export type FeatureEntry = Feature;

export interface Manifest {
  version: 1;
  locale: Locale;
  concepts: ConceptEntry[];
  features: FeatureEntry[];
  graph: GraphData;
}

// 뷰어 루트(concepts/viewer/) 기준 상대 URL. 데이터: base/concepts/data.
const conceptUrl = (c: Pick<Concept, 'group' | 'slug'>) =>
  `../data/${c.group ? `${c.group}/` : ''}${c.slug}.json`;

// 개념의 표시용 코드 링크 = concept.codeLinks ∪ mapping.json(@concept 태그) 경로.
const own = (o: Record<string, string[]>, k: string) =>
  Object.prototype.hasOwnProperty.call(o, k) ? o[k] : [];
const mergeLinks = (c: Concept, codeLinksBySlug: Record<string, string[]>) => [
  ...new Set([...(c.codeLinks ?? []), ...own(codeLinksBySlug, c.slug)]),
];

export function buildManifest(
  concepts: Concept[],
  features: Feature[],
  locale: Locale,
  codeLinksBySlug: Record<string, string[]> = {}
): Manifest {
  const slugs = concepts.map((c) => c.slug);
  const defined = new Set(slugs);
  return {
    version: 1,
    locale,
    concepts: concepts.map((c) => {
      const issues = notationIssues(c, slugs, locale);
      return {
        slug: c.slug,
        group: c.group ?? '',
        title: c.title,
        status: c.status,
        category: c.category,
        aliases: c.aliases,
        url: conceptUrl(c),
        codeLinks: mergeLinks(c, codeLinksBySlug),
        ...(issues.length ? { notationIssues: issues } : {}),
      };
    }),
    features: features.map((f) => ({
      ...f,
      group: f.group ?? '',
      // 갈 곳이 없는 참조는 딱지로 그릴 수 없으므로 정의된 개념만 남긴다.
      concepts: f.concepts.filter((slug) => defined.has(slug)),
    })),
    graph: buildGraphData(concepts, codeLinksBySlug, features),
  };
}
