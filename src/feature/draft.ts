// @concept:feature-spec-bridge @concept:human-owns-contract
import { mentions } from '../concept/conceptReference.js';
import { NAME, tokenize } from '../concept/notationCore.js';
import { NotationError, parseNotation } from '../concept/notationParser.js';
import { renderV2 } from '../concept/notationRender.js';
import type { Concept } from '../schema/concept.js';
import type { Feature, FeatureSync } from '../schema/feature.js';
import type { Locale } from '../schema/initConfig.js';

function aliasFor(c: Concept, language: Locale, used: Set<string>): string {
  const title = c.title.replace(/\s+/gu, '').normalize('NFC');
  const base =
    NAME.test(title) && title !== '__proto__' ? title : '_' + c.slug.replaceAll('-', '_');
  for (let n = 1; ; n++) {
    const alias = n === 1 ? base : base + n;
    if (used.has(alias)) continue;
    try {
      parseNotation('typeParameters', alias, { version: 2, language });
      return alias;
    } catch (error) {
      if (!(error instanceof NotationError)) throw error;
    }
  }
}

// 원문에서 호출 머리만 한정한다. 따옴표 안의 @이름표나 호출처럼 보이는 문자는 그대로 둔다.
function convertSync(
  sync: FeatureSync,
  owner: string,
  aliases: Map<string, string>,
  language: Locale
): FeatureSync {
  function convert(kind: 'when' | 'where' | 'then', text: string) {
    const calls = parseNotation(kind, text).calls;
    let qualified = text;
    for (const call of calls.sort((a, b) => b.offset - a.offset)) {
      if (!call.target)
        qualified =
          qualified.slice(0, call.offset) + '@' + owner + '.' + qualified.slice(call.offset);
    }
    let rendered = renderV2(kind, parseNotation(kind, qualified).ir, language);
    for (const { offset, value } of tokenize(rendered, 2).reverse()) {
      if (!value.startsWith('@')) continue;
      const alias = aliases.get(value.slice(1));
      if (alias)
        rendered = rendered.slice(0, offset) + alias + rendered.slice(offset + value.length);
    }
    parseNotation(kind, rendered, { version: 2, mode: 'feature', language });
    return rendered;
  }
  return {
    name: sync.name,
    when: convert('when', sync.when),
    ...(sync.where === undefined ? {} : { where: convert('where', sync.where) }),
    then: sync.then.map((text) => convert('then', text)),
  };
}

export function buildFeatureDraft(feature: Feature, concepts: Concept[], locale: Locale) {
  const language = feature.notationLanguage ?? locale;
  const interactions: { slug: string; text: string }[] = [];
  const untranslated: { slug: string; sync: FeatureSync; code: string }[] = [];
  const names = new Set<string>();
  const aliases = new Map<string, string>();
  const bySlug = new Map(concepts.map((c) => [c.slug, c]));
  const missing: string[] = [];
  const syncs: FeatureSync[] = [];
  const result = {
    slug: feature.slug,
    from: feature.notationVersion ?? null,
    language,
    interactions,
    untranslated,
    missing,
  };
  if (feature.notationVersion === 2) return { ...result, draft: feature };
  for (const slug of new Set(feature.concepts)) {
    const c = bySlug.get(slug);
    if (!c) {
      missing.push(slug);
      continue;
    }
    const alias = aliasFor(c, language, names);
    names.add(alias);
    aliases.set(slug, alias);
  }
  for (const slug of aliases.keys()) {
    const c = bySlug.get(slug)!;
    for (const sync of c.sync ?? []) {
      try {
        syncs.push(convertSync(sync, slug, aliases, language));
      } catch (error) {
        if (!(error instanceof NotationError)) throw error;
        untranslated.push({ slug, sync, code: error.code });
      }
    }
    for (const text of c.actions.interaction.split(/\n+|(?<=[.!?。])\s+/u)) {
      if (feature.concepts.some((other) => other !== slug && mentions(text, other)))
        interactions.push({ slug, text });
    }
  }
  const draft: Feature = {
    ...feature,
    notationVersion: 2,
    notationLanguage: language,
    status: 'red',
    purpose: feature.description,
    conceptNames: Object.fromEntries(Array.from(aliases, ([slug, alias]) => [alias, slug])),
    syncs,
    operationalPrinciple: [],
    sources: [],
  };
  return { ...result, draft };
}
