// @concept:feature-spec-bridge @concept:settled-status @concept:pending-diff @concept:concept-provenance
// src/store/featureStore.ts
import { readFile, rm } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { cpPaths } from '../paths.js';
import { writeFileAtomic } from '../util/atomicWrite.js';
import { parseFeature, type Feature } from '../schema/feature.js';
import { walkJson } from './walkJson.js';
import { readProjectLocale } from '../init/readConfig.js';
import { listConcepts } from './conceptStore.js';
import { SlugSchema, type ConceptStatus } from '../schema/concept.js';
import { checkFeature, featureContract, type FeatureIssue } from '../feature/check.js';
import { featureRefusals } from '../feature/evidence.js';

export function fileFor(root: string, f: Feature): string {
  const dir = cpPaths(root).features;
  return f.group ? join(dir, f.group, `${f.slug}.json`) : join(dir, `${f.slug}.json`);
}

function approvedFile(root: string, slug: string): string {
  return join(cpPaths(root).approvedDir, 'features', SlugSchema.parse(slug) + '.json');
}

async function approvedRaw(root: string, slug: string): Promise<string | null> {
  try {
    return await readFile(approvedFile(root, slug), 'utf8');
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') return null;
    throw e;
  }
}

export async function readApprovedFeature(root: string, slug: string): Promise<Feature | null> {
  const raw = await approvedRaw(root, slug);
  if (raw === null) return null;
  const feature = parseFeature(JSON.parse(raw));
  if (feature.slug !== slug || feature.status !== 'green')
    throw new Error(`Invalid approved feature: ${slug}`);
  return feature;
}

async function persist(
  root: string,
  feature: Feature,
  target = fileFor(root, feature)
): Promise<Feature> {
  await writeFileAtomic(target, JSON.stringify(feature, null, 2) + '\n');
  return feature;
}

export async function writeFeature(
  root: string,
  input: unknown,
  onWarning?: (issue: FeatureIssue) => void
): Promise<Feature> {
  const [locale, existing] = await Promise.all([readProjectLocale(root), listFeatures(root)]);
  const before =
    input && typeof input === 'object' && 'slug' in input
      ? existing.find((f) => f.slug === input.slug)
      : undefined;
  // 판을 올리는 최초 작성에서만 생략된 문서 언어를 프로젝트 언어로 채운다.
  const feature = parseFeature(
    input && typeof input === 'object' && 'notationVersion' in input && input.notationVersion === 2
      ? { notationLanguage: before?.notationLanguage ?? locale, ...input }
      : input
  );
  const target = fileFor(root, feature);
  const duplicate = existing.find((f) => f.slug === feature.slug && fileFor(root, f) !== target);
  if (duplicate) {
    throw new Error(`Duplicate feature slug: ${feature.slug} already exists (globally unique)`);
  }
  if (feature.notationVersion !== 2) {
    if (before?.notationVersion === 2)
      throw new Error('Cannot overwrite a version 2 feature with a legacy document');
    return persist(root, feature);
  }
  const issues = checkFeature(feature, await listConcepts(root), existing, locale);
  const errors = issues.filter((i) => i.severity === 'error');
  if (errors.length)
    throw new Error(
      errors.map((i) => `${i.field}:${i.position} — ${i.message} (${i.code})`).join('\n')
    );
  for (const issue of issues) onWarning?.(issue);
  // 파일로 지정한 상태로 승격할 수 없다. 계약 외의 변경은 색을 유지한다.
  feature.status = before?.status ?? 'red';
  if (!before || feature.status !== 'green') return persist(root, feature);
  if (featureContract(before) === featureContract(feature)) {
    if (feature.syncs?.length && !feature.sources?.length)
      throw new Error(
        locale === 'ko'
          ? '맞물림이 있는 기능에는 근거가 하나 이상 필요합니다.'
          : 'A feature with syncs requires at least one source.'
      );
    return persist(root, feature);
  }
  const file = approvedFile(root, feature.slug);
  const previous = await approvedRaw(root, feature.slug);
  await writeFileAtomic(file, JSON.stringify(before, null, 2) + '\n');
  try {
    return await persist(root, { ...feature, status: 'pending' });
  } catch (error) {
    if (previous === null) await rm(file, { force: true });
    else await writeFileAtomic(file, previous);
    throw error;
  }
}

export async function setFeatureStatus(
  root: string,
  slug: string,
  status: ConceptStatus
): Promise<Feature> {
  const entries = await listFeatureEntries(root);
  const entry = entries.find(({ feature }) => feature.slug === slug);
  if (!entry || entry.feature.notationVersion !== 2)
    throw new Error(`Version 2 feature not found: ${slug}`);
  const { feature, rel } = entry;
  const from = feature.status ?? 'red';
  if (from === 'green' || (status !== 'green' && !(from === 'pending' && status === 'red')))
    throw new Error(`Illegal status transition: ${from} → ${status} (${slug})`);
  if (status === 'green') {
    const reasons = await featureRefusals(
      root,
      feature,
      await listConcepts(root),
      entries.map(({ feature }) => feature)
    );
    if (reasons.length) throw new Error(reasons.map((r) => r.message).join('; '));
  }
  const updated = await persist(root, { ...feature, status }, join(root, rel));
  if (status === 'green') await rm(approvedFile(root, slug), { force: true });
  return updated;
}

export async function listFeatureEntries(root: string) {
  const files = await walkJson(cpPaths(root).features);
  const features: { feature: Feature; rel: string }[] = [];
  for (const file of files) {
    try {
      features.push({
        feature: parseFeature(JSON.parse(await readFile(file, 'utf8'))),
        rel: relative(root, file),
      });
    } catch (error) {
      throw new Error(`Failed to parse feature file: ${file} — ${(error as Error).message}`);
    }
  }
  return features;
}

export async function listFeatures(root: string): Promise<Feature[]> {
  return (await listFeatureEntries(root)).map(({ feature }) => feature);
}

export async function readFeature(root: string, slug: string): Promise<Feature | null> {
  return (await listFeatures(root)).find((f) => f.slug === slug) ?? null;
}
