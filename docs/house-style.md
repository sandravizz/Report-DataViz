# Report Viz house style

The rules every report branch shares. Individual mechanisms have their own
explainer in `docs/`; this is the layer above them — the decisions that are
already settled, so a new report starts from them instead of re-deriving them.

## The branch model

Each report lives on its own branch (`main` = the Global Justice report,
`findevlab`, `carta-demo`, `paris-demo`, `iw`, `kiel-institute`, `template`),
each with its own Vercel project and link; `iea` is retired. Branches are
copies, not imports — the components are duplicated per branch, so a shared
improvement is applied branch by branch. Which branch has which improvement is
tracked in [improvements.md](improvements.md); a new report starts from the
branch with the most ticks.

Consequence: anything reusable is written as a **portable doc** in `docs/`, and
that doc travels with the change to each branch it is applied to.

## Layout

**Text is as tall as its text; figures are exactly one screen.** This is the
core rhythm and it is not negotiable. A text block is never `min-h-screen` —
a three-paragraph chapter is taller than a screen, a one-paragraph chapter is
much shorter, and nothing is padded out to fill space it does not need. Only the
figure surface pins: `sticky top-0 h-screen` in `ScrollySection.svelte`.

**One breakpoint for the scrolly system: `lg` (87.5rem = 1400px), in rem.**
Below it the reader gets the stacked layout with the Interpretation button,
above it the pinned figure with its description column. `chart-theme.js`'s
`DESKTOP_MIN` must match it. Breakpoints are written in rem, never px:
Tailwind v4 cannot order a px breakpoint against its rem ones, and `md:` then
silently beats `lg:`.

**The figure and its description are a centred pair** (lg+): the figure takes
what the 16rem description column leaves, up to 1280px, with 40px gaps —
`--fig-w`, `--fig-left`, `--desc-left` in `tailwind.css`.

## Surfaces

**One ground everywhere**: text blocks and pinned figures both sit on
`base-200`. Line casings, label halos (`chartSurface`) and the PNG export's
background use the same colour, so nothing shows a seam. Dark bands — the
cover, the chapter dividers, the ending screen — are the only other grounds.

**Section backgrounds are never `lg:`-scoped.** A section's ground colour must
be the same on a phone as on a desktop. Scoping it to `lg` leaves mobile
readers on a different-coloured page.

## Page structure

Cover → Highlights (a short summary, as tall as its text) → chapters → ending
screen + footer. A chapter opens on a **divider band** under half a screen
tall, then its sub-chapters: a text block, then that block's figure run.
Chapter → sub-chapter → figure is the hierarchy; sub-chapter titles are
optional. **A report ends on text**, never on a pinned figure straight into
the ending screen.

## Chrome

**The header is fixed and holds only the Index button.** Transparent with
white controls over the cover and the ending screen, a `base-200` bar
everywhere else. The cover carries the publisher's logo and links itself.

**The Index is a full-page sheet**: a native `<dialog>` opened with
`showModal()`, dropping down like a blind, listing chapters and their
sub-chapters (or figures) numbered 1.0, 1.1… The same at every size, the word
"Index" on phones too. Its title links back to the cover.

**The place line** (`ChapterRail.svelte`, lg+) sits beside the Index button
and names the current chapter (› sub-chapter); it hides over the cover, the
chapter bands and the ending.

**The accent dot cursor belongs to the cover, and nowhere else.**
`CursorDot.svelte`, mounted once at the top of `+page.svelte`, replaces the
system pointer over the Landing only — a 9px accent dot inside a 28px
`accent/35` halo, no lag and no animation. The scoping is the decision: the
cover is uniformly dark, so the accent reads at full strength with no rescuing
hairline, and it has no charts for a filled disc to cover and no running text to
lose an I-beam over. The report proper keeps the pointer the reader came with.
The zone is an attribute on Landing's root section, not an id in the component.
Inside it, links and buttons keep the system hand — the dot owns empty space
only, never an affordance.
The *paint* is decided per branch, because it is a contrast decision against
that branch's cover — the dot is whatever reads there, the halo is always the
accent at 35%. Table of what each branch uses, and why:
[cursor-dot.md](cursor-dot.md).

**The landing fits one screen.** Cover type is sized against `vh` as well as
`vw` so it never pushes past the fold.

**The ending screen** is one screen with the footer: the report's title,
publisher and year, a "Full report" and a "More from …" button. On `main` the
pitch (portrait and text) sits beside it on the left.

**The footer is a slim bottom bar**: content credit left, production credit
right, no logo.

## Colour

**Colour means something.** Anything the reader is not meant to look at is a
grey, and all the greys come from one ramp carrying a trace of the ink's own hue
at 7–8% saturation — that is what keeps them reading as part of the palette
rather than as generic grey.

Role mapping when a new brand palette arrives: lightest → ground, darkest → ink,
axis grey derived from the ground's own hue, and **one colour reserved as the
accent**. The accent is spent only on things that *point* — underlines in
running text, hovered navigation, credit links — and is kept **out of
`colors.js`** so no chart series can ever pick it up.

**Never pure `#000000` for body text on a warm or tinted ground.** Tint the ink
toward the accent's hue family instead (here `#1F281D`, 13.4:1 on the chapter
ground) so the accent never reads as a foreign object on the page.

**But tint it, do not colour it.** The ink carries the accent's hue; it does not
wear it. `main` started at `#103900` — the same hue at OKLCH chroma 0.095 — and
the running text read as *green text* rather than as ink. The working range for
a tinted near-black is roughly **chroma 0.015–0.03**: below that it is a neutral
grey and the relationship to the accent is lost, above it the hue starts
arriving before the words. Hold the hue, cut the chroma, drop the lightness a
step to buy back the contrast.

**Buttons speak two words.** A hairline OUTLINE means download (the PNG | CSV
split button, Full report); a SOFT FILL — ink at 6% — means opens something
(Index, Interpretation, More from …). Labels roll letter by letter on hover
(`RollText`). Links and marked phrases take the accent as a *rule* instead: a 3px
underline 1px under the baseline (2026-12-22, was 2px at 4px; the spring
green is too faint on the light ground to sit far below the words). Details: [figure-footer-controls.md](figure-footer-controls.md).

## Type

**Grayscale antialiasing is on, in the base layer, on every branch.**
`-webkit-font-smoothing: antialiased` + `-moz-osx-font-smoothing: grayscale` on
`html` in `tailwind.css`. Browsers default to subpixel antialiasing, which
fringes every glyph edge with colour and reads as a smear at caption sizes.
Next.js scaffolds this for free by writing Tailwind's `antialiased` onto
`<body>`; SvelteKit scaffolds nothing, so it is written once by hand. On `html`
in `@layer base`, never as a utility on one element — a class can be missed by
whatever is added next, an inherited base rule cannot.

**Quiet text clears 4.5:1, and the alpha is computed per branch — never
copied.** Grayscale antialiasing draws glyphs a hair lighter, so faint text has
to carry enough contrast to still have an edge. `text-base-content/50` was the
old default and it fails everywhere: 2.70:1 on `iw`, 3.98:1 even on a
pure-black branch. But the replacement is not one number — `/50` is an alpha on
each branch's own ink, so `/70` rescues `iw`'s light navy and overshoots pure
black to 8.5:1, turning a quiet caption into near-body-weight grey. Compute the
smallest alpha clearing 4.5:1 against the surface the text sits on, round up to
the nearest 5. Controls stay one step above the captions beside them.

**Running text is the strongest ink on the page.** The chapter paragraphs and
the pitch carry no alpha where the alpha was costing them:
`/80` beside a full-strength `DescriptionColumn` had the short annotation
reading stronger than the passage. The tell is selection — if a passage reads
better highlighted, it is under-inked. Measured per branch, not copied: below
~8:1 the alpha comes off, above it `/80` already reads, and on a pure-black
branch removing it would put `#000000` under long-form reading, which the
Colour rule above forbids.

Locked spec, the per-branch table, and the list of files it touches
(`downloadFigure.js`'s `MUTED` is the easy one to miss):
[type-rendering.md](type-rendering.md).

**A figure's text has five levels, one clear step apart** (2026-12-22, option
C of the chart-text comparison). Title, subtitle, chart text (annotations,
legend, end labels), axis labels, source. The subtitle is always bigger than
anything inside the plot; title and subtitle differ by size and weight only
(the subtitle is light, in full ink, the Reuters way); inside the plot all text
is one size and colour ranks it (speaking text in ink, axis numbers in the
green-grey). On `main`: title 20 / subtitle 16 light / chart text 14 /
source 12 on desktop; 16 / 14 light / 12 / 11 on phones. The rules, the
reasons and the FT and Reuters values:
[typography.md](../.claude/skills/dataviz/references/typography.md). The
story of how it was found: [design-journal.md](design-journal.md).

## Charts

**Trace the element to its LayerChart `props.<key>` hook before writing custom
styling or markup.** Hand-rolled markup next to a prop that already exists is
the main way these charts drift apart from each other.

**Digitized values draw, they do not claim.** A series pixel-traced off a source
PDF is good enough to render the shape of the chart. Every *number* that appears
in the copy comes from the source text, never off the trace.

**Axes, Bloomberg style.** The x axis is an ink line with a short tick under
each label; year labels are full at the ends and ’yy between (on `main`,
century years are full too). Y labels sit on top of their gridlines; the y
axis changes side only when Sandra names the axis and the side. Gridlines are
the ink at 10%.

**Tooltips pin on tap or click** (`tapTooltip.svelte.js`), in one card style
(`tooltipCard`), so they work on phones.

**Thousands take a comma.** 4,590, not 4590 — as the source PDF and the
report copy write it. Axis labels, value labels and tooltips get it from
`formatNumber` in `src/lib/format.js`, which every chart panel routes its value
formatter through; hand-written copy (descriptions, annotation labels, chapter
text) is written that way by hand to match. Years are the exception and stay
bare: 2100, never 2,100.

## How work lands

Verification is visual and it is Sandra's. Agents do not start a dev server,
open a browser, or run a build to "check" a change — the change is finished in
the code, and Sandra eye-checks it on her own localhost.

Design options are **shown, not described**: for a font, colour, or image
choice, build a live rendered comparison rather than writing a paragraph about
the candidates.

Branch READMEs stay thin. Reusable mechanisms get a portable `docs/*.md`;
template-level documents live on `main`.
