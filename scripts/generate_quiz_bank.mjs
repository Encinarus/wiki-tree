#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const TREE = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'tech_society_tree.json'), 'utf8'));
const CONFIG = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'simulator_config.json'), 'utf8'));
const OUT_PATH = path.join(ROOT, 'data', 'quiz_bank.json');

const SCRATCH_DIR = '/Users/alek/.gemini/antigravity/brain/17c88b44-72ff-4604-b43a-a93ce393956e/scratch';
const SOURCES_PATH = path.join(SCRATCH_DIR, 'wiki_sources_71.json');
const BATCHES_DIR = path.join(SCRATCH_DIR, 'quiz_batches');

function hashStr(s) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h;
}

function shuffleChoices(seedKey, choices, origCorrectIdx) {
  const indexed = choices.map((text, idx) => ({ text, isCorrect: idx === origCorrectIdx }));
  let s = hashStr(seedKey);
  for (let i = indexed.length - 1; i > 0; i--) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const j = s % (i + 1);
    [indexed[i], indexed[j]] = [indexed[j], indexed[i]];
  }
  return {
    choices: indexed.map(x => x.text),
    correct_index: indexed.findIndex(x => x.isCorrect),
  };
}

function main() {
  if (!fs.existsSync(SOURCES_PATH)) {
    throw new Error(`Missing fetched Wikipedia sources file at ${SOURCES_PATH}. Run scripts/fetch_wiki_sources.mjs first.`);
  }
  const sources = JSON.parse(fs.readFileSync(SOURCES_PATH, 'utf8'));

  const curated = {};
  for (let b = 0; b < 7; b++) {
    const batchFile = path.join(BATCHES_DIR, `batch_${b}.json`);
    if (!fs.existsSync(batchFile)) {
      throw new Error(`Missing curated quiz batch ${batchFile}`);
    }
    const batchData = JSON.parse(fs.readFileSync(batchFile, 'utf8'));
    for (const [k, v] of Object.entries(batchData)) {
      curated[k] = v;
    }
  }

  const entries = {};
  for (const node of TREE.nodes) {
    const src = sources[node.id];
    const qData = curated[node.id];
    if (!src) throw new Error(`Missing fetched Wikipedia source for ${node.id}`);
    if (!qData) throw new Error(`Missing curated quizzes for ${node.id}`);

    const validAnchors = new Set(['lead', ...src.section_anchors.map(s => s.section_id)]);
    const questions = qData.questions.map((q) => {
      if (!validAnchors.has(q.section_anchor_ref)) {
        throw new Error(`Invalid section_anchor_ref "${q.section_anchor_ref}" in ${q.id}`);
      }
      const { choices, correct_index } = shuffleChoices(`${node.id}:${q.id}`, q.choices, q.correct_index);
      return {
        id: q.id,
        archetype: q.archetype,
        section_anchor_ref: q.section_anchor_ref,
        prompt: q.prompt,
        choices,
        correct_index,
        distractor_categories: q.distractor_categories,
        explanation: q.explanation,
      };
    });

    const ce = qData.cultural_exchange_question;
    const ceShuffled = shuffleChoices(`${node.id}:${ce.id}`, ce.choices, ce.correct_index);

    entries[node.id] = {
      node_id: node.id,
      article_snapshot: {
        title: src.wiki_title,
        canonical_url: src.canonical_url,
        revid: src.revid,
        offline_summary: src.lead,
        section_anchors: src.section_anchors,
      },
      questions,
      cultural_exchange_question: {
        id: ce.id,
        comparison_axis: ce.comparison_axis || 'regional_adaptation',
        native_equivalent_node_ids: node.prerequisites?.length ? node.prerequisites : [node.id],
        prompt: ce.prompt,
        choices: ceShuffled.choices,
        correct_index: ceShuffled.correct_index,
        explanation: ce.explanation,
      },
    };
  }

  const quizBank = {
    version: '2.0.0',
    api_fallback_policy: CONFIG.quiz_bank_schema.api_fallback_policy,
    distractor_rules: CONFIG.quiz_bank_schema.distractor_rules,
    entries,
  };

  fs.writeFileSync(OUT_PATH, JSON.stringify(quizBank, null, 2) + '\n', 'utf8');
  console.log(`Assembled quiz_bank.json (v2.0.0) for ${Object.keys(entries).length} nodes.`);
}

main();
