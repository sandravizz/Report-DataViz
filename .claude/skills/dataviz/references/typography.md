# Chart typography: the text levels of a figure

Rule set 2026-12-22 (Sandra, after the Global Justice report's chart text grew
to 14px and the subtitle started reading smaller than the axis labels). For
now it is applied on the Global Justice report (`main`) only; Sandra decides
per branch whether it travels (improvements register row 36). The values one
report picked live in that branch's `docs/house-style.md`; this file is the
method and the reasons.

A figure carries six kinds of text. Readers rank them by size first and colour
or weight second, in about a second, before they read a word. The job of the
type is to make that ranking match the reading order: what the chart says,
what it measures, what the data says, where to look it up, where it came from.

| Level | What it is | Its job |
| --- | --- | --- |
| **Title** | the finding, a sentence | read first |
| **Subtitle** | measure, unit, place, period | read second; tells how to read the axes |
| **Chart text, speaking** | annotations, end labels, direct labels, legend | the data talking |
| **Chart text, reference** | axis tick labels | looked up, not read |
| **Source / notes** | source, notes, credit | small print |

## The rules, and why each works

**1. Each level is one clear step from its neighbours.** Title → subtitle about
1.15–1.35× in size, subtitle → chart text about 1.15–1.25×. *Why:* two levels at
the same size read as the same level. The eye then has no order to follow, and
the one that sits in open space wins. That's what happened on the Global
Justice report: a 14px subtitle beside 14px chart labels, and the labels,
surrounded by air in the plot, looked bigger.

**2. The subtitle is always the second-biggest text in the figure.** Bigger than
anything inside the plot, at every screen width. *Why:* it carries the unit and
the measure, so it has to be read before the axes.

**3. Outside the chart, a step changes size plus ONE other thing: colour or
weight, never both.** Reuters keeps the subtitle in the title's ink and drops
the weight to light. FT keeps the weight and drops the colour to a warm grey.
*Why:* one difference is enough for the eye to separate two levels, and the page
stays quiet. Change two things and the subtitle starts to look like a different
design system; change none and it merges with the title.

**4. Inside the chart, all text is one size, and colour does the ranking.**
Speaking text (annotations, labels, legend) in the dark ink; reference text
(axis numbers) in a grey that still clears 4.5:1. *Why:* several sizes inside a
plot look busy, and size there competes with the marks. Colour is the quieter
lever, and it follows the house colour rule: what the reader should look at
gets the strong colour, everything else recedes. (FT goes one step further and
sets all chart text, axis and annotations alike, in one dark grey. That is the
most minimal option; Report Viz keeps annotations darker because its
annotations carry the argument.)

**5. Source and notes are the smallest and the quietest.** Smaller than or equal
to the chart text, in the quiet grey. *Why:* it is needed, but never read
first.

**6. Floors.** Chart text 14px on desktop, 12px on phones (12px is also the
floor for small multiples). Source and notes 11px at the least. *Why:* below
these, SVG text at screen resolution loses its letter shapes, more so with
grayscale antialiasing (see `docs/type-rendering.md`). 14px is the chart-text
size the UK ONS and EU data-visualisation guides set.

**7. Every level clears 4.5:1 on its ground, and nothing is pure black.**
Compute it, don't judge it by eye (`docs/type-rendering.md` has the method).
*Why:* a grey that looks fine on a calibrated screen fails on a phone in
daylight. Pure black on a tinted ground reads harsh; every newsroom here uses a
softened ink (#222, #404040, a tinted near-black).

**8. Two weights, three at most.** Regular for chart text and source, medium or
semibold for the title. **Light only for the subtitle, and only at 14px or
more.** *Why:* light strokes thin out under grayscale antialiasing; at 12px they
read as faded, not as quiet. The subtitle can carry it because it is the
second-biggest text.

**9. All levels change size at the same breakpoint.** *Why:* if the subtitle
grows at one width and the chart text at another, the ratio between them
shifts as the window changes, and at some width rule 1 breaks again. In Report
Viz, chart text is `text-xs lg:text-sm`, so the subtitle steps at `lg` too.

## How the newsrooms do it

Read from their own published code, 2026-12-22. Values are desktop web sizes.

**Financial Times**: frame code
[g-chartframe](https://unpkg.com/g-chartframe@5.3.3/build/g-chartframe.js)
(medium web frame) and chart CSS
[visual-vocabulary-templates](https://raw.githubusercontent.com/ft-interactive/visual-vocabulary-templates/main/styles.css)
(about 2018, indicative).

| Level | Size | Weight | Colour |
| --- | --- | --- | --- |
| Title | 24px | regular | black |
| Subtitle | 18px | regular | warm grey #66605C |
| Axis, annotations, legend | 16px | regular | one dark warm grey #4D4845 |
| Source | 14px | regular | #66605C |

Every level is regular weight, even the title: the order comes from size and
colour alone. Small frame (300px wide): 20 / 18 / 14 / 12.

**Reuters Graphics**: design system
[graphics-components](https://github.com/reuters-graphics/graphics-components)
(`Theme/themes/common.js`, `light.js`, `scss/tokens/text/mixins/_text-role.scss`,
`GraphicBlock.svelte`). Their axis labels come from a private Datawrapper theme
and could not be read.

| Level | Size | Weight | Colour |
| --- | --- | --- | --- |
| Title | ~21px | semibold | #404040 |
| Subtitle | ~19px | light | #404040 |
| Legend title / text | ~16 / ~14px | bold / regular | #404040 / #666666 |
| Notes, source | ~14px | regular | #666666 |

Title and subtitle are close in size; weight separates them.

**What they agree on:** subtitle second-biggest; one difference between title
and subtitle; source smallest and greyest; soft inks, few of them.

**Not yet read** (blocked to automated fetches, 2026-12-22): Bloomberg (403),
McKinsey (no answer), Die Zeit (private Datawrapper theme). To add them, read a
chart's computed styles in the browser (right-click → Inspect → Computed) and
add a table here.

## Report Viz instance (Global Justice report, `main`, option C)

| Level | Phone / tablet | Desktop (lg, 87.5rem) | Weight | Colour |
| --- | --- | --- | --- | --- |
| Title | 16 / 18px | 20px | medium | ink #1F281D |
| Subtitle | 14px | 16px | light | ink |
| Annotations, legend | 12px | 14px | regular | ink |
| Axis labels | 12px | 14px | regular | green-grey #5C6C56 (5.0:1) |
| Source | 11 / 12px | 12px | regular | ink at 65% (4.6:1) |

In code: subtitle and legend in `ChartDisplay.svelte`; chart text in
`chart-theme.js` (`tickLabelProps`) and `annotation-presets.js`; the PNG export
repeats the desktop values in `downloadFigure.js`, so change both together.

## Checklist for a figure or a new report

- [ ] Subtitle bigger than every label inside the plot, at phone and desktop.
- [ ] Title → subtitle differ by size plus one of colour or weight.
- [ ] All chart text one size; speaking text dark, axis grey.
- [ ] Nothing under the floors (14 / 12 / 11px).
- [ ] Every text colour computed at ≥ 4.5:1 on its ground.
- [ ] No light weight under 14px.
- [ ] All sizes step at the same breakpoint.
- [ ] The PNG export matches the page.
