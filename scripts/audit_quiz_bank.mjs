#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const TREE = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'tech_society_tree.json'), 'utf8'));
const QB = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'quiz_bank.json'), 'utf8'));
const SCRATCH_SOURCES = '/Users/alek/.gemini/antigravity/brain/17c88b44-72ff-4604-b43a-a93ce393956e/scratch/wiki_sources_71.json';
const SOURCES = fs.existsSync(SCRATCH_SOURCES) ? JSON.parse(fs.readFileSync(SCRATCH_SOURCES, 'utf8')) : null;

const STOP = new Set([
  'which', 'where', 'about', 'their', 'there', 'these', 'those', 'other', 'after', 'before',
  'through', 'across', 'between', 'around', 'under', 'using', 'would', 'could', 'should',
  'being', 'while', 'since', 'based', 'often', 'large', 'small', 'first', 'rather', 'than',
  'only', 'during', 'allowed', 'enabled', 'rather', 'multiple', 'single', 'within', 'without',
  'instead', 'along', 'early', 'ancient', 'human', 'humans', 'people', 'societies', 'society',
  'communities', 'regions', 'regional', 'period', 'century', 'centuries', 'years'
]);

function stem(w) {
  return w.replace(/(ings?|ations?|ities|ments?|ness|ers?|ors?|ied|ies|ed|es|s)$/i, '');
}

function tokens(s) {
  return [...new Set(
    (s || '')
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter(w => w.length >= 4 && !STOP.has(w))
  )];
}

function tokenCoverage(answer, sourceText) {
  const ansToks = tokens(answer);
  if (ansToks.length === 0) return 1;
  const srcNorm = (sourceText || '').toLowerCase();
  const srcToks = tokens(sourceText);
  const srcStems = new Set(srcToks.map(stem));
  let hits = 0;
  for (const t of ansToks) {
    if (srcNorm.includes(t) || srcStems.has(stem(t))) hits++;
  }
  return +(hits / ansToks.length).toFixed(2);
}

const hardViolations = [];
const lengthFlags = [];
const lowGroundingFlags = [];
const indexDist = [0, 0, 0, 0];
let totalQs = 0;
let sumRefCov = 0;
let sumAllCov = 0;

for (const node of TREE.nodes) {
  const entry = QB.entries[node.id];
  if (!entry) {
    hardViolations.push(`${node.id}: missing entry`);
    continue;
  }
  const snap = entry.article_snapshot;
  if (!snap.revid || snap.revid <= 0) hardViolations.push(`${node.id}: invalid revid`);
  if (SOURCES && SOURCES[node.id] && snap.revid !== SOURCES[node.id].revid) {
    hardViolations.push(`${node.id}: revid mismatch`);
  }

  const sectionMap = { lead: snap.offline_summary };
  for (const s of snap.section_anchors) {
    sectionMap[s.section_id] = s.offline_excerpt_markdown;
  }
  const combinedSource = [snap.offline_summary, ...snap.section_anchors.map(s => s.offline_excerpt_markdown)].join(' ');

  if (entry.questions.length !== 4) hardViolations.push(`${node.id}: expected 4 questions, got ${entry.questions.length}`);
  const archetypes = new Set(entry.questions.slice(0, 3).map(q => q.archetype));
  for (const reqArch of ['mechanism', 'origin', 'consequence']) {
    if (!archetypes.has(reqArch)) hardViolations.push(`${node.id}: q1-q3 missing archetype ${reqArch}`);
  }

  const allQs = [
    ...entry.questions.map(q => ({ ...q, isCe: false })),
    { ...entry.cultural_exchange_question, section_anchor_ref: null, isCe: true },
  ];

  for (const q of allQs) {
    totalQs++;
    if (!q.isCe && !sectionMap[q.section_anchor_ref]) {
      hardViolations.push(`${q.id}: invalid section_anchor_ref "${q.section_anchor_ref}"`);
    }
    if (!Array.isArray(q.choices) || q.choices.length !== 4) {
      hardViolations.push(`${q.id}: must have 4 choices`);
      continue;
    }
    if (q.correct_index < 0 || q.correct_index > 3) {
      hardViolations.push(`${q.id}: invalid correct_index`);
      continue;
    }
    indexDist[q.correct_index]++;

    const checks = [q.prompt, ...q.choices];
    for (const txt of checks) {
      if (/[+-]\d+%|[+-]0\.\d+/.test(txt)) hardViolations.push(`${q.id}: game stat leak -> "${txt}"`);
      if (/social_cohesion|admin_load|health_sanitation|food_surplus/.test(txt)) hardViolations.push(`${q.id}: raw metric leak -> "${txt}"`);
      if (/\bEra\s*[1-5]\b|soft-?locked?|WikiTree|\bunlocking\b/i.test(txt)) hardViolations.push(`${q.id}: meta jargon -> "${txt}"`);
      if (/Bessemer|clockwork|steam locomotive|telegraphically|rotary press|Roman shipyards|Arctic ice camps|monastic estates/i.test(txt)) hardViolations.push(`${q.id}: banned cliché distractor -> "${txt}"`);
      if (/All of the above|None of the above|Both A and B/i.test(txt)) hardViolations.push(`${q.id}: forbidden pattern -> "${txt}"`);
    }
    for (const c of q.choices) {
      if ((c.match(/\(/g) || []).length !== (c.match(/\)/g) || []).length) {
        hardViolations.push(`${q.id}: unbalanced parens -> "${c}"`);
      }
      if (/\.\.\.$/.test(c.trim())) {
        hardViolations.push(`${q.id}: truncated choice -> "${c}"`);
      }
    }

    const lens = q.choices.map(c => c.length);
    const minL = Math.min(...lens);
    const maxL = Math.max(...lens);
    const cLen = lens[q.correct_index];
    const wrongAvg = lens.filter((_, i) => i !== q.correct_index).reduce((a, b) => a + b, 0) / 3;
    if (cLen / wrongAvg > 1.85 || maxL / minL > 2.2) {
      lengthFlags.push({ id: q.id, cLen, wrongAvg: +wrongAvg.toFixed(1), minL, maxL });
    }

    const ans = q.choices[q.correct_index];
    const refText = q.section_anchor_ref ? sectionMap[q.section_anchor_ref] : combinedSource;
    const refCov = tokenCoverage(ans, refText);
    const allCov = tokenCoverage(ans, combinedSource);
    sumRefCov += refCov;
    sumAllCov += allCov;

    if (allCov < 0.35 || (!q.isCe && refCov < 0.25)) {
      lowGroundingFlags.push({ id: q.id, ref: q.section_anchor_ref, refCov, allCov, ans });
    }
  }
}

console.log(JSON.stringify({
  summary: {
    nodes: Object.keys(QB.entries).length,
    totalQuestions: totalQs,
    correctIndexDistribution: indexDist,
    hardViolationCount: hardViolations.length,
    lengthFlagCount: lengthFlags.length,
    lowGroundingCount: lowGroundingFlags.length,
    avgRefSectionTokenCoverage: +(sumRefCov / totalQs).toFixed(2),
    avgEntryTokenCoverage: +(sumAllCov / totalQs).toFixed(2),
  },
  hardViolations: hardViolations.slice(0, 30),
  lengthFlags: lengthFlags.slice(0, 20),
  lowGroundingFlags: lowGroundingFlags.slice(0, 25),
}, null, 2));
