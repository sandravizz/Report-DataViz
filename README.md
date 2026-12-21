# The Global Justice Report, interactive

An interactive, visualization-first version of [*The Global Justice Report*](https://globaljusticeproject.wid.world/global-justice-report/), a quantified plan for reconciling global socioeconomic equality with planetary habitability through 2100. The reader scrolls through the story while pinned charts step through the data. Every figure has a PNG and a CSV download, so the same charts can be reused in static formats from a single source. It shows a selection of the report's figures, not the whole report.

## The Branch Model

Each report lives on its own branch: `main` is the Global Justice report; `findevlab`, `carta-demo`, `paris-demo`, `iw`, `kiel-institute` and `template` are the others, each with its own Vercel project and link. Branches are copies, not imports, so a shared improvement is applied branch by branch and tracked in [`docs/improvements.md`](docs/improvements.md). On 2026-12-16 `main` took paris-demo's framework. The settled cross-branch rules live in [`docs/house-style.md`](docs/house-style.md).

## Tech Stack

- [SvelteKit](https://kit.svelte.dev/) (Svelte 5, runes mode)
- [Tailwind CSS](https://tailwindcss.com/) + [daisyUI](https://daisyui.com/)
- [LayerChart Next](https://next.layerchart.com/) + [D3](https://d3js.org/) for charts
- [Vite](https://vitejs.dev/)
- [Vercel Web Analytics](https://vercel.com/analytics)

## Getting Started

Requires Node `24.18.0` (see `.nvmrc`).

```bash
npm install
npm run dev
```

Other scripts:

```bash
npm run build     # production build
npm run preview   # preview the production build
```

## Project Structure

```
src/
  lib/
    components/
      Landing.svelte          # cover: photo, title, publisher's logo and links
      Header.svelte           # fixed Index button + the full-page Index sheet
      ChapterRail.svelte      # place line beside the Index button, lg+
      CursorDot.svelte        # accent dot cursor, cover only
      ScrollySection.svelte   # the pinned figure surface + its scroll budget
      ChartDisplay.svelte     # figure chrome: number, progress rail, title
      DescriptionColumn.svelte # interpretation text (lg+), modal below
      FigureFooter.svelte     # source line, PNG | CSV download
      Footer.svelte           # slim bottom bar
      RollText.svelte         # letter-roll button labels
      charts/                 # ChartPanel dispatch + bar/line panels
    data/
      figures/                # one file per figure (configuration)
      figures/csv/            # each figure's data, read via parse-csv.js
      annotation-presets.js   # circled callouts, hatched projection bands
      index.js                # figure registry
    colors.js                 # single source for chart colors
    chart-theme.js            # axes, gridlines, tooltips, breakpoint
    format.js                 # number formatting
    tapTooltip.svelte.js      # tooltips that pin on tap/click
    hoverGlide.svelte.js      # gliding hover block (Index)
    figure-progress.js        # a figure's own scroll progress
    utils/                    # figure PNG export
  routes/                     # +page.svelte: chapters, highlights, ending
  styles/                     # Tailwind, fonts, daisyUI theme
static/                       # cover photo, logo, portrait, share image
docs/                         # portable explainers, see below
```

## Reading Experience

**Text is as tall as its text; figures are exactly one screen.** Only the figure surface pins (`ScrollySection.svelte`), and a multi-step figure spends its pinned scroll advancing one step at a time. The scrolly system keys to one breakpoint, `lg` (87.5rem = 1400px).

The page runs: cover, Highlights, then each chapter (a divider band, its text, its figures), a closing text block, and the ending screen with the pitch, the colophon and the footer bar. The fixed header holds the Index button; the Index sheet lists chapters and their figures. On desktop a place line beside it names the current chapter.

Each figure carries a reading-progress rail above its title. Below `lg` the interpretation text moves into a modal behind a button beside the figure number. Over the cover only, the system pointer is replaced by the accent dot cursor.

## Working with Figures

Each figure lives in its own file in `src/lib/data/figures/`: title, subtitle, description, source (`sourceUrl` makes it a link), chart `kind` (`"bar-horizontal"` or `"line"`), and its data, parsed from its CSV in `figures/csv/` (the same file the CSV button downloads, passed on as `csv`). Figures are registered in `src/lib/data/index.js`; the story is assembled in `src/routes/+page.svelte`, where each chapter's sub-chapter lists its figures in `charts`.

**Figure numbers are automatic:** `+page.svelte` numbers every figure in reading order (Figure 1, 2, 3…), so hiding or adding one renumbers the rest.

**To add a figure:** copy an existing file in `src/lib/data/figures/`, add its CSV, register it in `index.js`, and list it in a sub-chapter's `charts` in `+page.svelte`.

**Multi-step figures** export an array, one entry per step, spread from a shared `base` (see `13-income-shares.js`). Each step varies only what changes: which series are drawn, the title, the description, any annotations.

**To temporarily hide a figure:** comment out its entry in `charts`.

Chart colors come from `src/lib/colors.js`, named by the **job they do**, never by hue: `colors.negative`, `colors.middle`, `colors.positive`, plus `quiet` / `quietLine` for unemphasized bars and lines, and `ink`, `nameInk`, `mutedTextGray`, `gridLine` for reference tones. The accent green is deliberately absent from it. Axes, gridlines and tooltips live in `src/lib/chart-theme.js`, annotation styling in `annotation-presets.js`, number formatting in `format.js`.

## Downloads

Every figure has a split PNG | CSV button. **CSV** hands over the figure's data file as-is. **PNG** renders the figure live, so the export always matches the screen: `src/lib/utils/downloadFigure.js` finds the LayerChart roots, serializes each SVG with the Satoshi font embedded, rasterizes it at 4x, and composites it with the figure number, progress rail, title, subtitle, legend, source and the `sandraviz.com` wordmark. Files are named from the figure number and title (e.g. `figure-2-using-productivity-gains-to-reduce-work-hours.png`).

Generic DOM-to-image libraries were tried first and abandoned: `html2canvas` cannot parse the `oklch()` colors Tailwind v4/daisyUI 5 use, and `modern-screenshot` mis-renders LayerChart's nested-`<svg>` text labels.

## Docs

`docs/` holds the portable explainers — each written so it can travel with its mechanism to another report branch.

| Doc | What it covers |
| --- | --- |
| [`improvements.md`](docs/improvements.md) | Every reusable improvement and which branches have it |
| [`house-style.md`](docs/house-style.md) | The rules every branch shares: branch model, layout rhythm, surfaces, chrome |
| [`type-rendering.md`](docs/type-rendering.md) | Grayscale antialiasing and quiet-text contrast, per branch |
| [`sticky-scroll-explainer.md`](docs/sticky-scroll-explainer.md) | Why figures pin, how long they stay pinned, how steps are paced |
| [`scrolly-line-draw-in.md`](docs/scrolly-line-draw-in.md) | Lines drawing themselves in when a figure first comes into view |
| [`line-chart-casing.md`](docs/line-chart-casing.md) | FT-style casing at line overlaps, and why draw order matters |
| [`figure-footer-controls.md`](docs/figure-footer-controls.md) | Making the report's buttons and links read as clickable |
| [`cursor-dot.md`](docs/cursor-dot.md) | The accent cursor, and why it is scoped to the cover |
| [`tooltip-mobile-freeze-bug.md`](docs/tooltip-mobile-freeze-bug.md) | Upstream LayerChart bug: tooltip freezing on touch scroll (now worked around) |
