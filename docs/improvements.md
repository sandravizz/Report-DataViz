# Improvements register

Every improvement to the report that could apply beyond the report it was
built for. One row each: when and where it was first built, whether it is
**general** (belongs in every report), and which branches have it today.

Started 2026-11-11 from the git history and the dated notes in the code.

## How to use it

- **General?** is Sandra's decision: `yes` (every report, old and new),
  `no` (this client only), `?` (not decided yet).
- When something new is built that might be reusable, add a row the same day.
- When a `yes` row is ported to another branch, tick that branch.
- A new report starts from the branch with the most ticks (today:
  `paris-demo`, with `main` close behind since 2026-12-16).

Branch columns: **main**, **tmpl** (`template`), **iw**, **kiel**
(`kiel-institute`), **fdl** (`findevlab`), **carta** (`carta-demo`),
**paris** (`paris-demo`). `iea` is retired and left out. ✓ = has it.

## Figure controls

| # | Improvement | First built | General? | main | tmpl | iw | kiel | fdl | carta | paris |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | CSV download beside PNG, as one split button | 2026-11-10, paris | yes | ✓ | | | | ✓ | | ✓ |
| 2 | Hairline outline buttons (outline = download, soft fill = opens something) | 2026-09-29, fdl | ? | ✓ | | | | ✓ | ✓ | ✓ |
| 3 | Button labels roll letter by letter on hover (`RollText`) | 2026-09-29, fdl | ? | ✓ | | | | ✓ | ✓ | ✓ |
| 4 | Interpretation button as an icon on phones | 2026-08-23, iw | ? | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| 5 | Hover glide on controls (`hoverGlide`) | 2026-09-29, fdl | ? | ✓ | | | | ✓ | ✓ | ✓ |

## Charts

| # | Improvement | First built | General? | main | tmpl | iw | kiel | fdl | carta | paris |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 6 | Bloomberg-style axes: axis line with ticks, full years at the ends, ’yy between | 2026-09-30, fdl | ? | ✓ | | | | ✓ | ✓ | ✓ |
| 7 | One tooltip card style for every figure (`tooltipCard`) | 2026-11-02, carta | ? | ✓ | | | | ✓ | ✓ | ✓ |
| 8 | Tooltip pins on tap or click (`tapTooltip`) | 2026-11-02, carta | ? | ✓ | | | | ✓ | ✓ | ✓ |
| 30 | LayerChart 2.9.1: the tooltip no longer stays put while the page scrolls (iw, kiel on 2.0.0-next.65, tmpl on 2.2.0) | 2026-11-10, paris | yes | ✓ | | | | ✓ | ✓ | ✓ |
| 9 | "Same scale / Own scale" switch that eases the y axis | 2026-10-29, carta | ? | | | | | | ✓ | ✓ |
| 10 | Figures numbered in reading order, each showing its own number | 2026-09-29, fdl | ? | ✓ | | | | ✓ | ✓ | ✓ |
| 11 | Figure data read from a CSV per figure (`parse-csv`) | 2026-07-09, main | ? | ✓ | | | | ✓ | ✓ | ✓ |
| 12 | Scroll-driven morph figure (map lines into charts) | 2026-11-10, paris | ? | | | | | | | ✓ |
| 31 | Autoplay step figures: timer once pinned, play/pause/replay button, text builds up, jumps to the end only once off screen | 2026-12-21, main | yes | ✓ | | | | ✓ | | |
| 32 | Tooltips kept inside the window (`contained: "window"`), capped at 70vw on phones | 2026-12-21, main | yes | ✓ | | | | ✓ | | |
| 33 | Chart text 14px from lg, normal weight (axis, end labels, annotations) | 2026-12-21, main | yes | ✓ | | | | ✓ | | |
| 34 | Figure header keeps one height across steps; legend under the subtitle with fixed gaps | 2026-12-17, main | yes | ✓ | | | | ✓ | | |

## Page structure

| # | Improvement | First built | General? | main | tmpl | iw | kiel | fdl | carta | paris |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 13 | Three layers: chapter, sub-chapter, figure, with heading-less passages | 2026-09-28, fdl | ? | ✓ | | | | ✓ | ✓ | ✓ |
| 14 | Highlights section between cover and first chapter | 2026-10-19, carta | ? | ✓ | | | | ✓ | ✓ | ✓ |
| 15 | Chapter divider band, under half a screen | 2026-10-27, carta | ? | ✓ | | | | ✓ | ✓ | ✓ |
| 16 | Ending screen: title, publisher line, two buttons | 2026-09-30, fdl | ? | ✓ | | | | ✓ | ✓ | ✓ |
| 17 | Locked chapters: in the Index, greyed, not on the page | 2026-10-27, carta | ? | ✓ | | | | | ✓ | ✓ |
| 18 | Symmetric desktop layout: rail, centred figure, description column | 2026-09-29, fdl | ? | ✓ | | | | ✓ | ✓ | ✓ |
| 19 | Skip link and `main` landmark (keyboard and screen readers) | 2026-09-16, fdl | ? | ✓ | | | | ✓ | ✓ | ✓ |
| 30 | Big number opening a text block (`stat` on a sub-chapter or passage) | 2026-11-15, paris | ? | ✓ | | | | ✓ | | ✓ |

## Header, rail, footer

| # | Improvement | First built | General? | main | tmpl | iw | kiel | fdl | carta | paris |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 20 | Index sheet in the header (chapters and sub-chapters) | 2026-09-28, fdl | yes | ✓ | | | | ✓ | ✓ | ✓ |
| 21 | Header fixed at every size | 2026-09-29, fdl | ? | ✓ | | | | ✓ | ✓ | ✓ |
| 22 | Chapter rail shows the current sub-chapter and its figures | 2026-09-29, fdl | ? | ✓ | | | | ✓ | ✓ | ✓ |
| 23 | Footer as a slim bottom bar | 2026-09-29, fdl | ? | ✓ | | | | ✓ | ✓ | ✓ |
| 35 | Place line in the header (chapter › sub-chapter) replacing the figure rail; header holds only the Index, logo on the cover | 2026-11-14, paris | yes | ✓ | | | | ✓ | | ✓ |

## Type

| # | Improvement | First built | General? | main | tmpl | iw | kiel | fdl | carta | paris |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 24 | Phone body 17px with 1.6 leading; 18px with 1.85 from tablet | 2026-09-30, fdl | ? | ✓ | | | | ✓ | ✓ | ✓ |
| 25 | Lede set exactly like the body on phones | 2026-10-27, carta | ? | ✓ | | | | ✓ | ✓ | ✓ |
| 26 | Tablet type tier between phone and desktop | 2026-09-16, fdl | ? | ✓ | | | | ✓ | ✓ | ✓ |
| 36 | Chart text hierarchy: subtitle one step above chart text (16 light / 14 on desktop), legend at chart-text size, all stepping at lg (`dataviz` skill `references/typography.md`) | 2026-12-22, main | no | ✓ | | | | | | |
| 37 | Accent underline 3px, 1px under the baseline, everywhere (marked phrases, key points, links); was 2px at 4px | 2026-12-22, main | no | ✓ | | | | | | |
| 38 | Key points under the cover: no heading, no bullets, lead-in headings at figure-title size with the accent underline | 2026-12-22, main | no | ✓ | | | | | | |
| 39 | Phones: x axis shows century years only (1800 1900 2000 2100) | 2026-12-22, main | no | ✓ | | | | | | |
| 40 | Gridlines and x axis stop before the end labels (end-label space as chart padding, not xPadding) | 2026-12-22, main | no | ✓ | | | | | | |
| 41 | Phones: smaller callout ring (8 / 7px) with its label closer | 2026-12-22, main | no | ✓ | | | | | | |
| 42 | Phones: 24px header-to-chart and 20px chart-to-source, so the plot gets the room | 2026-12-22, main | no | ✓ | | | | | | |
| 43 | Autoplay figure: one fixed title for all steps; tooltip only once the play has ended | 2026-12-22, main | no | ✓ | | | | | | |
| 44 | Projection label lifted 8px off the plot | 2026-12-22, main | no | ✓ | | | | | | |

## Working knowledge (docs and skills)

| # | Improvement | First built | General? | main | tmpl | iw | kiel | fdl | carta | paris |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 27 | `report-copy` skill: how figure text is written | 2026-10-29, carta | ? | ✓ | | | | ✓ | ✓ | ✓ |
| 28 | `dataviz` skill: chart form, colour, marks | 2026-07-13, tmpl | ? | ✓ | ✓ | ✓ | | ✓ | ✓ | ✓ |
| 29 | `docs/house-style.md`: the written rulebook | 2026-08-23, main | ? | ✓ | | ✓ | | | | |

## 2026-12-16: paris-demo ported to main

`main` (the Global Justice report) took paris-demo's framework whole:
figure controls, tooltips, axes and gridlines, page structure, header,
Index, place line, footer and type. Rows 9 and 12 do not apply (no small
multiples, no maps). Row 29 was already there. Report-specific choices on
main: the y axis stays on the LEFT on every line chart, labels on top of
their gridlines; century years written in full on the year axis (it runs
1800–2100); chapter bands and the ending screen use crops of the cover
photo in place of the street map; the Index lists figures as its second
tier because the chapters have no titled sub-chapters.

The ✓ in the main column is ticked on main's copy of this file; paris-demo's
copy still needs the same ticks.

## 2026-12-21: main ported to findevlab

Sandra: "everything as on main", except locked chapters (row 17), which
findevlab does not get. Findevlab keeps its own brand (Barlow and Kapra,
black ink, the gold accent, the cover engraving) and its own ending screen
(main's ending carries Sandra's portfolio pitch). Report-specific choices:
the chapter bands are crops of the cover engraving with the title as the
cover's gold plate; the y axis stays where findevlab had it (right, left
when series are named at the right edge); the panels findevlab has and main
does not (area, stacked area and bars, overlapping areas, double) were
kept and given the tap tooltips and tooltip card. Rows 31–35 are new today.

## How the ticks were found

Each tick is a text search for one tell-tale name or phrase in that branch's
code (for example `csv` in `FigureFooter.svelte`), and each date is the first
commit in which it appears. That finds whether a feature is present, not
whether it is the latest version of it; a ✓ on an older branch may be an
earlier form.
