#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const TREE_PATH = path.join(ROOT, 'data', 'tech_society_tree.json');
const SCRATCH_DIR = '/Users/alek/.gemini/antigravity/brain/17c88b44-72ff-4604-b43a-a93ce393956e/scratch';
const SOURCES_OUT = path.join(SCRATCH_DIR, 'wiki_sources_71.json');
const INPUTS_DIR = path.join(SCRATCH_DIR, 'wiki_inputs');
const BATCHES_DIR = path.join(SCRATCH_DIR, 'quiz_batches');

const UA = 'WikiTreeContentSync/1.0 (https://github.com/Encinarus/wiki-tree)';

const SKIP_HEADINGS = new Set([
  'see also',
  'references',
  'notes',
  'bibliography',
  'further reading',
  'external links',
  'gallery',
  'sources',
  'citations',
  'footnotes',
  'explanatory notes',
  'works cited',
]);

const PRIORITY_RE = /history|origin|prehistor|ancient|antiquit|early|background|development|evolution|technique|process|construction|mechanism|design|method|use|practice|impact|significance|legacy|society|diffusion|spread|archaeolog|typolog|overview/i;

function cleanWikiText(raw) {
  return (raw || '')
    .replace(/\[[0-9a-zA-Z]+\]/g, '')
    .replace(/\u00a0/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function trimToSentence(text, minLen, maxLen) {
  const clean = cleanWikiText(text).replace(/\n+/g, ' ').replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const slice = clean.slice(0, maxLen);
  // Find sentence boundary (period/exclamation/question followed by space or end)
  const sentRe = /[.!?](?=\s|$)/g;
  let bestEnd = -1;
  let m;
  while ((m = sentRe.exec(slice)) !== null) {
    if (m.index + 1 >= minLen) {
      bestEnd = m.index + 1;
    }
  }
  if (bestEnd > 0) return slice.slice(0, bestEnd).trim();
  // Fallback: any sentence boundary before maxLen
  const anyEnd = Math.max(slice.lastIndexOf('. '), slice.lastIndexOf('! '), slice.lastIndexOf('? '));
  if (anyEnd > 120) return slice.slice(0, anyEnd + 1).trim();
  // Fallback: clean word boundary with period
  const sp = slice.lastIndexOf(' ');
  return (sp > 100 ? slice.slice(0, sp) : slice).replace(/[,;:\s]+$/, '') + '.';
}

function parseExtractSections(extract) {
  const lines = (extract || '').split('\n');
  const leadLines = [];
  const sections = [];
  let current = null;

  for (const line of lines) {
    const match = line.match(/^(={2,4})\s*(.+?)\s*\1$/);
    if (match) {
      const level = match[1].length;
      const heading = match[2].trim();
      if (current) {
        current.text = cleanWikiText(current.lines.join('\n'));
        sections.push(current);
      }
      current = { level, heading, lines: [] };
    } else if (current) {
      current.lines.push(line);
    } else {
      leadLines.push(line);
    }
  }
  if (current) {
    current.text = cleanWikiText(current.lines.join('\n'));
    sections.push(current);
  }

  return {
    lead: cleanWikiText(leadLines.join('\n')),
    sections: sections.filter(s => !SKIP_HEADINGS.has(s.heading.toLowerCase())),
  };
}

function selectTopSections(sections) {
  const candidates = sections
    .map((s, idx) => {
      const len = s.text.replace(/\s+/g, ' ').trim().length;
      const levelBonus = s.level === 2 ? 25 : 5;
      const topicBonus = PRIORITY_RE.test(s.heading) ? 60 : 0;
      const lenBonus = Math.min(40, Math.floor(len / 80));
      const earlyBonus = Math.max(0, 15 - idx);
      return {
        idx,
        heading: s.heading,
        level: s.level,
        text: s.text,
        len,
        score: levelBonus + topicBonus + lenBonus + earlyBonus,
      };
    })
    .filter(s => s.len >= 120);

  let chosen = [...candidates]
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .sort((a, b) => a.idx - b.idx);

  if (chosen.length === 0) {
    chosen = sections
      .filter(s => s.text.trim().length >= 50)
      .slice(0, 3)
      .map((s, idx) => ({ idx, heading: s.heading, level: s.level, text: s.text, len: s.text.length }));
  }

  return chosen.map((s, i) => ({
    section_id: `sec_${i + 1}`,
    heading: s.heading,
    anchor_slug: s.heading.trim().replace(/\s+/g, '_'),
    offline_excerpt_markdown: trimToSentence(s.text, 240, 680),
  }));
}

async function fetchOneArticle(title) {
  const qs = new URLSearchParams({
    action: 'query',
    format: 'json',
    redirects: '1',
    prop: 'revisions|extracts|info',
    rvprop: 'ids',
    inprop: 'url',
    explaintext: '1',
    exlimit: '1',
    titles: title,
  });
  const url = `https://en.wikipedia.org/w/api.php?${qs.toString()}`;
  const res = await fetch(url, {
    headers: {
      'User-Agent': UA,
      Accept: 'application/json',
    },
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for "${title}"`);
  }
  const data = await res.json();
  const pages = Object.values(data.query?.pages || {});
  const page = pages[0];
  if (!page || page.missing !== undefined) {
    throw new Error(`Missing page for "${title}"`);
  }
  return {
    canonical_title: page.title,
    canonical_url: page.fullurl || `https://en.wikipedia.org/wiki/${encodeURIComponent(page.title.replace(/ /g, '_'))}`,
    revid: page.revisions?.[0]?.revid || 0,
    extract: page.extract || '',
  };
}

async function main() {
  fs.mkdirSync(INPUTS_DIR, { recursive: true });
  fs.mkdirSync(BATCHES_DIR, { recursive: true });

  const tree = JSON.parse(fs.readFileSync(TREE_PATH, 'utf8'));
  const results = {};

  for (let i = 0; i < tree.nodes.length; i++) {
    const node = tree.nodes[i];
    const primary = node.wikipedia_articles.find(a => a.role === 'primary') || node.wikipedia_articles[0];
    const fetched = await fetchOneArticle(primary.title);
    const { lead, sections } = parseExtractSections(fetched.extract);
    let sectionAnchors = selectTopSections(sections);
    const trimmedLead = trimToSentence(lead, 240, 700);

    // Ensure every node has at least 1 section anchor if the article was very short
    if (sectionAnchors.length === 0 && lead.length > 0) {
      sectionAnchors = [
        {
          section_id: 'sec_1',
          heading: fetched.canonical_title,
          anchor_slug: fetched.canonical_title.replace(/\s+/g, '_'),
          offline_excerpt_markdown: trimmedLead,
        },
      ];
    }

    results[node.id] = {
      node_id: node.id,
      node_name: node.name,
      era: node.era,
      prerequisites: node.prerequisites || [],
      requested_title: primary.title,
      wiki_title: fetched.canonical_title,
      canonical_url: fetched.canonical_url,
      revid: fetched.revid,
      lead: trimmedLead,
      section_anchors: sectionAnchors,
    };

    if ((i + 1) % 10 === 0 || i === tree.nodes.length - 1) {
      console.log(`Fetched ${i + 1}/${tree.nodes.length}: ${node.id} -> "${fetched.canonical_title}" (rev ${fetched.revid}, lead=${trimmedLead.length}c, sections=${sectionAnchors.length})`);
    }
  }

  fs.writeFileSync(SOURCES_OUT, JSON.stringify(results, null, 2) + '\n', 'utf8');

  // Split deterministically into 7 batches (10-11 nodes each)
  const items = Object.values(results);
  const numBatches = 7;
  const chunkSize = Math.ceil(items.length / numBatches);
  for (let b = 0; b < numBatches; b++) {
    const slice = items.slice(b * chunkSize, (b + 1) * chunkSize);
    const outFile = path.join(INPUTS_DIR, `input_${b}.json`);
    fs.writeFileSync(outFile, JSON.stringify(slice, null, 2) + '\n', 'utf8');
  }

  // Summary validation
  const badRevid = items.filter(x => !x.revid || x.revid <= 0);
  const shortLead = items.filter(x => x.lead.length < 120);
  const noSec = items.filter(x => x.section_anchors.length === 0);
  console.log({
    totalNodes: items.length,
    badRevid: badRevid.length,
    shortLead: shortLead.map(x => `${x.node_id}(${x.lead.length})`),
    noSec: noSec.length,
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
