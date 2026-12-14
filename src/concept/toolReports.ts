// @concept:human-owns-contract @concept:concept-shape
// src/concept/toolReports.ts
// 바뀐 개념 목록·중복 탐지 결과를 사람이 읽는 표로 옮긴다(--json이 아닐 때). 문구는 프로젝트 언어를 따른다.
import type { Locale } from '../schema/initConfig.js';
import { conceptToolText, type ConceptToolText } from '../i18n/conceptTools.js';
import type { ChangedConcept, ChangedReport } from './changed.js';
import type { DedupeReport } from './dedupe.js';

const MAX_REASON = 60;
const MAX_RULE = 90;

const clip = (text: string, max: number): string => {
  const flat = text.replace(/\s+/g, ' ').trim();
  return flat.length > max ? `${flat.slice(0, max - 1)}…` : flat;
};

// 칸 너비를 맞춘 표 — 한글 너비 차이는 맞추지 않는다(구분자는 ' | ').
function table(rows: string[][]): string {
  const widths = rows[0].map((_, i) => Math.max(...rows.map((r) => (r[i] ?? '').length)));
  return rows
    .map((r) =>
      r
        .map((cell, i) => cell.padEnd(widths[i]))
        .join(' | ')
        .trimEnd()
    )
    .join('\n');
}

function statusCell(c: ChangedConcept, t: ConceptToolText): string {
  if (c.kind === 'new') return `${c.status} (${t.changedNew})`;
  if (c.kind === 'deleted') return t.changedDeleted;
  if (c.kind !== 'status') return c.status;
  return c.baseStatus === c.status
    ? `${c.status} (${t.changedResettled})`
    : `${c.baseStatus} → ${c.status} (${t.changedStatusOnly})`;
}

export function formatChangedReport(report: ChangedReport, locale: Locale): string {
  const t = conceptToolText[locale];
  const base = report.base === 'approved' ? t.changedBaseApproved : report.base;
  const lines = [t.changedTitle(base)];
  if (report.concepts.length === 0) return [...lines, t.changedNone].join('\n') + '\n';
  const body = report.concepts.map((c) => {
    const flag = [c.flags.rulesLoosened ? 'R' : '', c.flags.codeChanged ? 'C' : '']
      .filter(Boolean)
      .join('');
    const by =
      c.settledBy === 'auto-approver'
        ? t.settledByAuto
        : c.settledBy === 'human'
          ? t.settledByHuman
          : '-';
    return [
      flag ? `⚠${flag}` : '',
      c.slug,
      statusCell(c, t),
      by,
      clip(c.reason, MAX_REASON) || '-',
      c.diff,
    ];
  });
  return [...lines, table([t.changedHeader, ...body]), t.changedLegend].join('\n') + '\n';
}

export function formatDedupeReport(report: DedupeReport, locale: Locale): string {
  const t = conceptToolText[locale];
  const lines = [
    t.dedupeTitle(report.concepts, report.rules),
    '',
    t.dedupePairsTitle(report.pairs.length),
  ];
  report.pairs.forEach((p, i) => {
    lines.push(
      `${i + 1}. ${p.similarity.toFixed(2)}  ${p.a.slug} ${p.a.field}  ↔  ${p.b.slug} ${p.b.field}  (${p.owner ? t.dedupeOwner(p.owner) : t.dedupeOwnerUnknown})`,
      `   - ${clip(p.a.text, MAX_RULE)}`,
      `   - ${clip(p.b.text, MAX_RULE)}`
    );
  });
  if (report.pairs.length === 0) lines.push(t.dedupeNone);
  lines.push('', t.dedupeTermsTitle(report.terms.length));
  for (const term of report.terms) {
    const where = term.concepts.map((c) => `${c.slug}(${c.rules})`).join(', ');
    const owner = term.definedBy ? t.dedupeDefinedBy(term.definedBy) : t.dedupeUndefined;
    lines.push(`- "${term.term}" — ${owner} — ${where}`);
  }
  if (report.terms.length === 0) lines.push(t.dedupeNone);
  return lines.join('\n') + '\n';
}
