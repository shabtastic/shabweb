// Tests for cv.html's publication display rule.
//
// Run directly, no test runner:   node data/test-pub-trim.mjs
//
// cv.html shows a *slice* of the selected publications — the last
// WINDOW_YEARS, capped at MAX_ENTRIES per subsection — while the "View full
// CV" links carry the complete record. That means tuning either number, or a
// routine `node data/sync-bib.js` that adds a few recent papers, can silently
// push an older paper off the page. Nothing about that failure is visible: no
// error, no console warning, just one fewer row.
//
// So the cases that would actually matter to a reader are asserted here
// against the real data/publications.json. One is a hard requirement Shabnam
// stated explicitly; the rest guard the rule's edges.
//
// The rule itself is extracted from cv.html between marker comments rather
// than duplicated, so this can't drift from what the page runs. If the markers
// move or disappear, this fails loudly instead of testing a stale copy.

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const html = readFileSync(join(root, 'cv.html'), 'utf8');
const pubs = JSON.parse(readFileSync(join(root, 'data', 'publications.json'), 'utf8'));

function extract(name) {
  const start = `// ── ${name} (start) ──`;
  const end = `// ── ${name} (end) ──`;
  const a = html.indexOf(start);
  const b = html.indexOf(end);
  if (a < 0 || b < 0) {
    throw new Error(`cv.html is missing the ${name} markers (start=${a}, end=${b})`);
  }
  return html.slice(a + start.length, b);
}

// PRESENTATION_TYPES lives outside the marked blocks; BUCKETS references it.
const PRESENTATION_TYPES = ['talk', 'poster', 'symposium', 'invited-talk'];
const { trimForDisplay, WINDOW_YEARS, MAX_ENTRIES } = new Function(
  `${extract('PUB-TRIM')}; return { trimForDisplay, WINDOW_YEARS, MAX_ENTRIES };`
)();
const BUCKETS = new Function(
  'PRESENTATION_TYPES',
  `${extract('BUCKETS')}; return BUCKETS;`
)(PRESENTATION_TYPES);

let failures = 0;
function check(name, cond, detail) {
  if (cond) { console.log(`  ok   ${name}`); return; }
  failures++;
  console.log(`  FAIL ${name}${detail ? ` — ${detail}` : ''}`);
}

// Mirror cv.html's own filter and ordering before trimming. Talks and posters
// are excluded from the page entirely (they live in the full CV only).
const selected = pubs.filter(p => p.keywords && p.keywords.includes('selected')
  && !PRESENTATION_TYPES.includes(p.pubType));
selected.sort((a, b) => b.year - a.year || b.paperWeight - a.paperWeight);

const shown = {};
for (const b of BUCKETS) {
  shown[b.id] = trimForDisplay(selected.filter(p => b.types.includes(p.pubType)));
}
const allShown = Object.values(shown).flat();
const has = (id) => allShown.some(p => p.id === id);

// ── The paper that must not disappear ────────────────────────────────

// Knutson2024brain is Shabnam's explicit "must always show" — it anchors the
// neuroforecasting line. An earlier design that stopped as soon as it had N
// entries dropped it, because it halted at 2025-26 and never reached 2024.
check('Knutson2024brain is shown', has('Knutson2024brain'),
  `preprints shown: ${shown['pub-list-preprints'].map(p => p.year + ' ' + p.id).join(', ')}`);

// Awards deliberately get no such guarantee (Shabnam's call, 2026-12-22): the
// list is recency only, so an awarded paper may age off like any other.

// ── The rule's edges ──────────────────────────────────────────────────────

// Synthetic entries, so this doesn't depend on how many papers a subsection
// happens to hold after a given sync.
{
  const thisYear = new Date().getFullYear();
  const recent = Array.from({ length: MAX_ENTRIES + 3 }, (_, i) => ({ id: `r${i}`, year: thisYear }));
  check('the cap is applied', trimForDisplay(recent).length === MAX_ENTRIES);

  const oldestKept = { id: 'edge', year: thisYear - WINDOW_YEARS + 1 };
  const tooOld = { id: 'old', year: thisYear - WINDOW_YEARS };
  const out = trimForDisplay([recent[0], oldestKept, tooOld]).map(p => p.id);
  check('the window is applied', out.join() === 'r0,edge', `kept: ${out.join()}`);
}

check('empty input returns empty, does not throw',
  trimForDisplay([]).length === 0);

// Every selected entry must land in some subsection. cv.html console.warns on
// an orphan, but nobody reads the console; a new pubType from the bib would
// otherwise vanish from the page entirely.
{
  const bucketed = new Set(BUCKETS.flatMap(b => b.types));
  const orphans = [...new Set(selected.filter(p => !bucketed.has(p.pubType)).map(p => p.pubType))];
  check('every selected pubType has a subsection', orphans.length === 0,
    `unbucketed: ${orphans.join(', ')}`);
}

// Presentations are left to the full CV. If a bucket for them comes back, or
// cv.html stops filtering them out, they'd reappear without anyone deciding to.
check('no presentation subsection or bucket on the page',
  !html.includes('pub-list-presentations')
    && !BUCKETS.some(b => b.types.some(t => PRESENTATION_TYPES.includes(t)))
    && /!PRESENTATION_TYPES\.includes\(p\.pubType\)/.test(html));

// A single mistyped year must not drag the cutoff forward and empty the list.
{
  const real = selected.filter(p => p.pubType === 'preprint');
  const withTypo = [{ ...real[0], id: 'typo', year: 2062 }, ...real];
  const out = trimForDisplay(withTypo);
  check('a mistyped future year does not empty the subsection',
    out.length > 1, `got ${out.length} entries`);
}

// Ordering is what makes the cap meaningful — newest survives the slice.
check('output stays newest-first', (() => {
  const out = shown['pub-list-preprints'];
  return out.every((p, i) => i === 0 || out[i - 1].year >= p.year);
})());

// A subsection whose entries are all ancient renders nothing, so its heading
// hides rather than standing over an empty list.
check('an all-stale subsection trims to empty',
  trimForDisplay([{ id: 'x', year: 1999, pubType: 'journal' }]).length === 0);

console.log(failures === 0
  ? `\nall pub-trim tests passed (${allShown.length} entries shown at ${WINDOW_YEARS}yr/${MAX_ENTRIES})`
  : `\n${failures} failure(s)`);
process.exit(failures === 0 ? 0 : 1);
