# Shabnam Hakimi — Website Context for Claude Code

## Project overview
Static HTML site, no framework, no build step. Four pages.
Shared CSS (tokens, reset, nav + hamburger, footer, cursor) is in `style.css`,
linked by the five full-nav pages; everything page-specific is inline in each
file's `<style>` block. See "Shared stylesheet" below.
All content is hardcoded HTML — edit in place.

## File structure
```
index.html              — Main page (hero, about, research, featured projects, CV, contact)
style.css               — Shared CSS for the 5 full-nav pages (see "Shared stylesheet")
graph.html              — Scientific knowledge graph visualization
cv.html                 — Data-driven CV (selected publications from JSON, education, positions)
cv-viewer.html          — PDF viewer (fetches CV PDF from CV repo)
projects.html           — Scientific research projects (Ongoing | Past | Tools & Datasets)
extracurriculars.html   — Personal & side projects (creative, side projects, writing)
graph/graph.json        — Graph data: 339 nodes, 707 edges, 7 clusters, 48 papers in meta.papers
graph/tool/index.js     — CLI tool: node graph/tool/index.js add --doi <doi> to add papers to graph.json
graph/editor.html       — Graph editor (existing, untouched)
data/sync-bib.js        — Syncs CV bib files → publications.json + graph.json
data/publications.json  — Derived from CV bib files
figures/linkedin-banner/ — LinkedIn banner (banner.html draws it, banner.png is the 1584×396 export); excluded from the deploy
slides/                 — Slide template in the site's style: build.js → hakimi-template.pptx (`cd slides && npm install && npm run build`); 17 layouts, works in Google Slides + Keynote; excluded from the deploy. Repo is public: keep sample text generic (no employer, no "job talk"). Google Slides import rules, each learned the hard way (all handled in build.js's post-processing): the master must have title + body placeholders or the theme font falls back to Arial; theme-level fonts must be family names ("DM Sans", never "DM Sans Light"); background images go on the master once, not per layout; slide numbers are plain fields, not placeholders; Google ignores custom placeholder prompts. `approach-figure.pptx` (also a slide in the template) is the homepage approach figure in native, editable shapes: `approach_shapes.py` reads the SVG from `figures/approach.py` and sorts it into six reveal steps, `approach.js` draws them, groups each step and fades the groups in one click at a time. So after editing `figures/approach.py`, rerun the slides build too (it needs python3)
```

## Design system
```css
--paper:    #f5f2ec    /* warm off-white, graph paper background */
--ink:      #111118    /* near-black body text */
--ink-blue: #1a2c6b    /* deep blue accent, pen/marker feel */
--ink-dim:  rgba(17,17,24,0.55)   /* darkened 2026-07-23 for legibility */
--ink-faint:rgba(17,17,24,0.15)
--blue-g:   rgba(80,140,200,0.20)   /* minor grid lines */
--blue-G:   rgba(80,140,200,0.42)   /* major grid lines */

/* Highlighter palette */
--h-yellow: #FFFF77   /* laser lemon */
--h-slate:  #7777FF   /* slate blue */
--h-helio:  #C977FF   /* heliotrope */
--h-violet: #FF77E4   /* violet web */
--h-red:    #FF7792   /* ultra red */
--h-cheese: #FFAE77   /* mac & cheese */
--h-mint:   #77FFE4   /* mint */
--h-lime:   #AAFF77   /* lime green */

/* Fonts */
--sans: 'DM Sans', sans-serif        /* headings, titles, hero name */
--mono: 'Space Mono', monospace      /* nav, labels, body, all UI text */
```

Graph paper background is CSS `background-image` with 4 gradients:
- Major grid: 80px × 80px at `--blue-G` opacity
- Minor grid: 16px × 16px at `--blue-g` opacity

## Navigation structure
```
SH    ABOUT    RESEARCH    EXTRACURRICULARS    CONTACT
                ↓ (hover only)
           Publications · CV
```
- Sub-links are `position: absolute`, out of flow — don't affect nav height
- Appear on hover over RESEARCH `li` via `max-height` + `opacity` transition
- Nav stays single-height at rest, equal spacing between all items
- graph.html uses a simple `#back` link, no full nav

Nav HTML pattern (index, cv, projects, extracurriculars, about-this-site):

**Any page using this full nav MUST also carry the mobile hamburger** — the
`.nav-toggle` button before `</nav>`, `<link rel="stylesheet" href="style.css">`
before its `<style>` (the hamburger CSS lives there now, since 2026-10-03), and
the `nav-open` toggle IIFE before `</body>`. Without it the nav overflows the
viewport below 768px (`Contact` ran 62px off-screen at 360px).
`about-this-site.html` was written after the 2026-07-26 mobile-nav pass and
missed all three until 2026-09-04 — copy the button and IIFE from
`projects.html` verbatim rather than reimplementing. Pages using
the `.back-bar` mini-nav instead (graph, graph-methodology) are unaffected,
as are 404 and cv-viewer, which have no nav.

```html
<nav>
  <a href="index.html" class="nav-logo">
    <span class="nav-logo-hl" id="nav-logo-hl"></span>
    <span class="nav-logo-text">SH</span>
  </a>
  <ul class="nav-links">
    <li><a href="...">About</a></li>
    <li><a href="...">Research</a>
      <div class="nav-sub-links">
        <a href="graph.html">Graph</a>
        <a href="projects.html">Projects</a>
        <a href="cv.html">CV</a>
      </div>
    </li>
    <li><a href="extracurriculars.html">Extracurriculars</a></li>
    <li><a href="...#contact">Contact</a></li>
  </ul>
</nav>
```
graph.html uses a mini-bar at top-left instead of full nav: `← Shabnam Hakimi   Research: Graph · Projects · CV`
Key CSS:
```css
.nav-links li { position: relative; }
.nav-sub-links {
  position: absolute; top: 100%; left: 0;
  max-height: 0; overflow: hidden; opacity: 0;
  transition: max-height 0.25s ease, opacity 0.2s ease, padding 0.25s ease;
}
.nav-links li:hover .nav-sub-links {
  max-height: 2rem; opacity: 1; padding-top: 0.3rem;
}
```

## SH Logo
Cycles through highlighter colors slowly at rest, faster on hover.
```html
<a href="index.html" class="nav-logo">
  <span class="nav-logo-hl" id="nav-logo-hl"></span>
  <span class="nav-logo-text">SH</span>
</a>
```
JS at bottom of each page initializes the cycle. The `nav-logo-hl` span is
`position:absolute`, `top:28%`, `height:40%`, creating a mid-stroke highlight band.

## Cursor
Custom `+` crosshair in Space Mono Bold. Scales to 1.9× and turns ink-blue on hover
over `a` and `button` elements. `cursor: none` on `body`, `a`, `button`.

## Content locations in index.html
| Section | HTML selector |
|---|---|
| Hero tagline | `<p class="hero-tagline">` |
| About copy | `<div class="about-text">` |
| Research areas | `<div class="research-grid">` — 8 `.research-item` divs; below-1000px fallback + source text for the area graph, see "Research visual" below |
| Featured projects | `<div class="work-list">` — `.work-item` divs |
| CV entries | `<div class="cv-layout">` |
| Contact links | `<div class="contact-links">` |

## Research visual (index.html)
Two generated SVGs replace the old flat research grid at ≥1000px; below that,
a reduced mobile figure plus the original `.research-grid` show instead. The
breakpoint is a single `@media (min-width: 1000px)` block layered on
narrow-first defaults (mobile figure + grid shown, desktop figure + area
graph hidden) — one query, not two, so there's no fractional-viewport gap
either state could fall through.
- **Approach figure** — the state-estimation figure (how the research program
  approaches problems). Desktop version: `figures/approach.py`, viewBox
  1040×448. Narrow variant for <1000px: `figures/approach_mobile.py`
  (imports `approach.py`), viewBox 336×329, capped at `max-width: 420px`.
- **Area graph** — eight research-area nodes in a ring, edges weighted by
  shared concepts pulled from `graph/graph.json`. Titles only at rest;
  each node's description opens radially outward on click. Generated by
  `figures/area_graph.py` (rendering) + `figures/area_graph_data.py` (graph
  loading, cluster-pair weights, the circular layout solver), which scrape
  the area titles verbatim out of index.html's `.research-grid` `<h3>`s.
  **Interaction (changed 2026-08-14):** the node group is a plain button —
  clicking anywhere in it (disc, title, ▾ marker) opens that area's card, and
  selection shows as a highlighter band behind the title in the cluster's
  palette colour (`HL_ALPHA` in `area_graph.py`, per-hue because the palette's
  blues outweigh its yellows at equal alpha). The band doubles as the
  `:focus-visible` indicator, replacing Chrome's default ring, which boxed the
  whole group because a `<g>` has no geometry of its own. The link to
  `projects.html#section-…` lives **inside the card**, wrapping panel and text,
  with a `projects →` row as its affordance (the string is graph.html's, not
  new copy). Never put the link back in the button group — that's the ARIA
  nesting anti-pattern, and `test_the_link_lives_in_the_card_not_the_button`
  fails if you do.

The `.research-grid` markup stays in the DOM permanently — it is both the
small-screen fallback AND the source of truth the area graph is generated
from, not just a legacy leftover. That makes `index.html`'s eight
`.research-item` titles and descriptions the de-facto canonical copy for the
eight research areas — `figures/area_graph.py` scrapes them from here, not
from `graph/graph.json`'s cluster names or from `projects.html`'s section
copy. The eight `<h3>` titles must also byte-match `graph.json`'s
`meta.clusters[].name` (the scraper asserts this at import time); if you
rename an area, edit index.html, `projects.html`, and `graph.json` together
so none of the three silently drifts from the others.

**Never hand-edit the SVG inside index.html.** Edit the generator, then:

    python3 figures/build.py

`build.py`'s `inject()` splices generated SVG between
`<!-- FIGURE:name -->` / `<!-- /FIGURE:name -->` markers; it refuses to
inject a payload that contains a literal copy of its own markers, and raises
on a missing marker rather than silently no-opping.

Tests (22 total, plain-assert, run directly — no test runner):
`python3 figures/test_generators.py` (11), `figures/test_build.py` (6),
`figures/test_sync.py` (5, fails if the injected SVG in index.html is stale
relative to the generators — rerun `python3 figures/build.py` if so).
`test_sync.py` also locks the eight area titles and descriptions verbatim
against index.html's `.research-grid`, and asserts the three `FIGURE:`
marker blocks stay before `.research-grid` (see the comment next to
`parse_research_grid()` in `area_graph.py` for why that ordering matters).
Design doc: `docs/superpowers/specs/2026-08-06-homepage-research-visual-design.md`.
Every word in both figures is Shabnam's, verbatim — never reword a label to
make it fit; drop it instead.

## Node schema (graph/graph.json)
Each node: `{id, label, weight, cluster, level, nodes_contributed?}`.
- `level` (added 2026-05-09): one of `theory | construct | method | mechanism | domain`. graph.html only renders `construct + theory` by default (see `VISIBLE_LEVELS` in graph.html). Reclassify all with `node graph/tool/classify-levels.js --all` (uses claude-opus-4-7).
- After any change to `graph.json`, run `node data/inline-graph.js` to sync the inlined data blocks in `index.html` and `graph.html`, **and** `python3 figures/build.py` to regenerate the area graph on index.html (see "Research visual" above) — it also derives from `graph.json` (cluster pair weights, node sizing, ring order), so a `graph/tool/index.js add` or lift/merge run that skips this step ships a stale area graph. `figures/test_sync.py` catches the staleness but only if someone remembers to run it.
- Labels render lowercase site-wide (applied at render time and requested in the extraction prompt).

## Cluster color tokens (used on cv.html, projects.html)
`class="c0"` through `c6` on a parent element sets `--cc` to the cluster's highlighter color. Children that style themselves with `var(--cc)` (e.g., `.pub-cluster`, `.project-cluster`) pick it up.
Cluster color for yellow (c4) uses `#9a7c00` (dark amber) for legibility on light bg.

## Research clusters (graph.html + cv.html + projects.html)
Renamed 2026-07-22 to match the site's research themes; see
`docs/superpowers/specs/2026-07-22-graph-cluster-rename-design.md` for the
full paper-to-cluster mapping and the rationale behind each boundary.
| # | Name | Color |
|---|---|---|
| 0 | Motivated Learning, Decision Making, & Self Regulation | `#7777FF` slate blue |
| 1 | Creativity & Design | `#C977FF` heliotrope |
| 2 | Psychology-Guided Generative AI | `#FF77E4` violet web |
| 3 | Intervention Science & Applied Behavior Change | `#FF7792` ultra red |
| 4 | Preference Elicitation & Prediction | `#FFFF77` laser lemon (display as `#9a7c00`) |
| 5 | Social, Cognitive, & Affective Neuroscience | `#FFAE77` mac & cheese |
| 6 | Consumer Psychology & Market Forecasting | `#77FFE4` mint |
| 7 | Agent State Inference | `#AAFF77` lime green |

## Extracurriculars page structure
Three sections: Creative, Side projects, Writing. Static anchor index at top (no filtering JS).
Each `.project-item` has `data-type` of `creative`, `side-project`, or `writing` and a colored `.project-type` label.

## Projects page structure (scientific research)
Three sections: Ongoing, Past, Tools & Datasets. Static anchor index at top.
Each `.project-item` has a `c0`–`c6` cluster class (parent-level), and renders a `.project-cluster` pill in cluster color plus free-form `.project-tag` chips. `.project-status` shows status sub-label (Active / Completed / Released, etc.).

## Eulerian doodles (cv.html + projects.html + extracurriculars.html)
5 animated Eulerian graph doodles per page, rendered on a fixed canvas behind all content.
Each doodle cycles through 12 graphs in order, one highlighter color at a time.
Key constants at the top of the doodle JS block:
```js
const DOODLES_ENABLED = true;  // toggle off with false
const COUNT = 5;               // number of doodles
const SIZE  = 160;             // px — 2× major grid cell (80px)
const OP    = 0.15;            // opacity
```
Positions use golden ratio horizontal spacing across the page height.

## cv.html publications — structure and display rule
The publications area mirrors the LaTeX CV's `\cvsection{Publications}` and its
`\cvsubsection` headings: one **Selected Recent Publications** section over
Journals / Preprints & Working Papers / Conference Proceedings / Reviews, Book
Chapters & Commentaries / Science Communication. The last two have nothing
tagged `selected` today and hide themselves; they stay so the mirror is
complete. Buckets live in the `BUCKETS` array — keep it in step with `cv.tex` —
and a `console.warn` fires for any selected `pubType` with no bucket.

**Conference Presentations is deliberately left off** (Shabnam's call,
2026-10-03) — the one cv.tex subsection not mirrored. Talks/posters are
filtered out of `selected` via `PRESENTATION_TYPES` (same exclusion as
index.html's recent-pubs list), not merely un-bucketed, so the orphan warning
stays quiet. They remain in `publications.json` and the full CV. The test
fails if a presentations bucket or list comes back.

Headings deliberately **drop cv.tex's "Peer-Reviewed" qualifier**. It was
dropped when presentations (abstract-reviewed) were still shown; preprints are
still the only unrefereed category and their heading says so. Don't reinstate
it from cv.tex.

**The page shows a slice, not everything** — `WINDOW_YEARS = 6` and
`MAX_ENTRIES = 9` per subsection, whichever binds first; the two "View full CV"
links carry the complete record. So a paper can be in `publications.json`,
tagged `selected`, and still not appear. **If a paper "disappears" from the
page, check this rule before suspecting the bib sync.** Recency
alone decides: **awards get no special treatment** (Shabnam's call, 2026-12-22,
after the Nandy 2024 Best Paper aged off), so don't pin awarded papers or raise
the cap to keep one. The window is what keeps Journals from collapsing to a
single 2026 entry. Run `node data/test-pub-trim.mjs` (9 plain-assert checks, no
runner) if you touch either number — it extracts the rule from cv.html
between `PUB-TRIM` / `BUCKETS` marker comments, so keep those intact.

## CTA / link contrast
Outlined controls used to use `rgba(26,44,107,0.25)`, which computes to
**1.62:1** against the paper — well under the 3:1 a UI boundary needs, so the
text read fine but the button shape was close to invisible. Link and CTA
borders are now `rgba(26,44,107,0.55)` (3.26:1), the first alpha that passes.
`cv.html`'s `.full-cv-link` is the one **filled** CTA outside the homepage hero,
since it's that page's primary action.

Hover states that swap to `--h-slate` must also switch the text to `var(--ink)`:
paper on slate is only **3.20:1** and fails the 4.5:1 text minimum. `ink` on
slate is 5.25:1.

The one `rgba(26,44,107,0.25)` left in the repo is graph.html's scrollbar thumb,
which is decoration, not an affordance — leave it.

**These values are still duplicated across pages** — the CTA/link rules are
page-specific and stayed inline when `style.css` was extracted — so change
them together or they drift.

## Shared stylesheet
`style.css` (extracted 2026-10-03) holds what was byte-identical across the five
full-nav pages — index, cv, projects, extracurriculars, about-this-site: tokens
(`:root`), reset, `body` + graph-paper background, the whole nav block and mobile
hamburger, footer, `.cursor`, `.page-eyebrow`. ~750 duplicated lines went. It
was verified by diffing every element's computed style against `main` at seven
widths (1280/850/769/768/740/700/375) plus hover and nav-open states: zero
rendered differences.

**It is linked BEFORE each page's inline `<style>`, which flips the cascade for
everything that moved.** A shared rule now loses any same-specificity tie to an
inline rule — including inline rules that used to sit *above* it and lose. The
extraction hit this twice on index.html: `nav, section, footer { position:
relative; z-index: 10 }` (dead for `nav` before, would have un-fixed the nav)
and a `max-width: 900px` `.nav-links { gap }` that would have beaten the
hamburger's `gap: 0` (now scoped `(768px < width <= 900px)`). So before adding
an inline rule that touches nav/footer/cursor properties, check it doesn't now
outrank style.css by accident; and before moving a rule *into* style.css,
check no page has an inline rule it would now lose to.

Not linked by graph, graph-methodology, 404, or cv-viewer — standalone layouts,
and graph.html's tokens are deliberately fainter (`--blue-G` 0.40, not 0.42).
index.html keeps its own `.cursor` (bigger, scaled) and two index-only tokens.
Rules shared only by projects and extracurriculars (`.project-item` etc.) stayed
inline: extracurriculars is a placeholder due to be rebuilt, so share them then
if they still match.

## Content card
cv.html, projects.html, and extracurriculars.html have a semi-transparent content card
(`rgba(245,242,236,0.80)`) wrapping all content. index.html is full-bleed (intentional).
graph.html has its own full-screen canvas UI.

## Known TODOs (priority order)
1. **Fill in extracurriculars.html** — still a placeholder template. projects.html was rebuilt with real content 2026-07-24. Blocked on Shabnam filling 4 content blanks in site-content.md.
2. ~~**Homepage research visual (index.html)**~~ — done and live 2026-08-18 (pushed to origin/main; Vercel deploys on push). The band heading is Shabnam's: "Better estimates of internal states for better interventions". Two deliberate calls that should not silently regress: it ships **static** (index.html's hero already runs a canvas animation; a second animated element is a separate call, deferred), and the 2026-08-14 a11y fix — the projects link lives inside the card, never back in the button group — must stay. Full detail in "Research visual" above.
3. ~~**Review/edit about copy on index.html**~~ — done. Shabnam rewrote the About section copy (2026-07-26) in her own voice.
4. ~~**CV PDF link**~~ — done. Contact section links to cv-viewer.html.
5. ~~**Mobile CSS pass**~~ — done. Nav overflow fixed on all pages; cursor reset on mobile; graph.html stacks canvas/sidebar.
6. ~~**Inline graph sync**~~ — done. `node data/inline-graph.js` re-inlines `graph/graph.json` into both `index.html` and `graph.html`. Run after `node graph/tool/index.js add` or `node data/sync-bib.js`. The `clusterData` block in graph.html is still hard-coded with friendly cluster names (separate from `graphData.meta.clusters`); leave for now unless cluster names change.
7. ~~**Nav active state**~~ — done. Passive scroll listener replaces broken IntersectionObserver.
8. ~~**Concept extraction**~~ — done. 48/49 papers have graph nodes; Bachman2020journal intentionally excluded (scicomm keyword, no research concepts). `rebuild-from-corpus.js` filters `EXCLUDED_KEYWORDS = ['scicomm', 'commentary', 'unlisted']`.

## Related repos (corpus lives elsewhere)
The personal-research corpus pipeline (matches CV publications to local PDFs/DOCs across `~/Downloads/{fromSugarSync,Projects,Project Archive,fromInternet}`) lives in a separate private repo: `~/projects/research-corpus`. It reads `data/publications.json` from here via `$WEBSITE_DATA_DIR` (defaults to `~/projects/website/data`) and writes its own `corpus-catalog.json`. v1 (2026-05-16) ships matching + acquisition labeling; v2+ (policy classification, PDF hosting on cv.html, concept re-extraction into graph.json) is parked. See `docs/spec.md` and `docs/plan.md` in that repo.

## CV source
Shabnam has a private local LaTeX CV repo with `.bib` files.
Some bib entries are tagged `selected` — use these for featured publications.

## Real contact info
- Email (site contact link, index.html): hello@shabnamhakimi.com
- Email (on the CV): mail@shabnamhakimi.com
- Email (TRI work address): shabnam@tri.global
  The site and the CV deliberately use DIFFERENT addresses — hello@ vs mail@,
  both on her own domain. This is not drift; don't "fix" either to match the
  other. (mail@ is also what index.html used before 2026-08-16.)
- Google Scholar: https://scholar.google.com/citations?user=KVRrn40AAAAJ
- GitHub: shabtastic
- LinkedIn: https://www.linkedin.com/in/shabnam-hakimi-8a85166

## Graph animation notes (index.html)
- Marching-squares contour lines driven by spreading activation
- Collins & Loftus (1975) spreading activation model
- 7 base Gaussian hills + node activation peaks
- Contour lines in single ink-blue color (opacity + weight only encode intensity)
- Animation canvas: `id="field-canvas"`, `mix-blend-mode` not set (paper bg shows through)

## Graph page notes (graph.html)
- Force-directed layout, 400 iterations, cluster gravity
- Topographic contour overlay beneath nodes (same marching squares algorithm)
- Cluster overlay: "projects →" button in sidebar opens a full-screen overlay
  showing papers from `graph.json` meta.papers for that cluster
- Spreading activation: DECAY=0.22, SPREAD=0.22, interaction cooldown=5s
- Edge weights encoded as line thickness (w^1.5 × 2.0px) + opacity (w^1.8 × 0.22)
- Edge pulses: small dots traveling along active edges (spawn rate 0.18)
- **Node labels are placed, not just drawn** (fixed 2026-08-31). Label text is a
  fixed pixel size while node spacing scales with the viewport, so on a phone
  clicking a node stacked its exposed neighbours' labels on top of each other.
  `placeLabelBoxes()` now tries four slots per label (below → above → right →
  left), takes the first that clears everything already placed and stays inside
  the node band, and **drops** an optional label that fits nowhere — a dropped
  label leaves a lit node, a stacked one leaves two unreadable ones. The clicked
  or hovered label is placed first and never dropped. Tests:
  `node graph/test-label-placement.mjs` (8, plain-assert, no runner) — it
  extracts the function from graph.html between the `LABEL-PLACEMENT` marker
  comments, so keep those markers intact.
- `#title-block` and `#stats-bar` live inside `#canvas-footer`, one flex
  container — a row at ≥768px (visually identical to the old absolute
  positioning), a `column-reverse` stack below. They used to be pinned
  independently to opposite bottom corners and overlapped by 379×20px on a
  phone. Don't re-pin either one on its own.
- `TOP_PAD` / `BOTTOM_PAD` (the canvas margins that keep nodes off the nav and
  footer) are **measured from the live element rects** in `measurePads()` at each
  resize, not hardcoded — the mobile nav wraps to two rows and the footer stacks,
  which the old fixed 48/64 didn't cover.
