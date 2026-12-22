import { defaultChartPadding } from "layerchart";
import { ink, gridLine } from "$lib/colors.js";

// The one width that separates the phone/tablet layout from the desktop one,
// and the single knob for every viewport-conditional value in this file.
//
// It MUST track `--breakpoint-lg` in src/styles/tailwind.css (87.5rem =
// 1400px). This file used to say 1024 while the layout moved at 1400, so the
// whole 1024–1400 band got the tablet LAYOUT with desktop tooltips, halos and
// annotation placements (fixed on paris-demo, ported 2026-12-16). Every panel
// feeds this the WINDOW width (`<svelte:window bind:innerWidth />`), not the
// plot width, so it compares like with like against the CSS breakpoint.
export const DESKTOP_MIN = 1400;

// Charts sit on the report ground (base-200), the same as the text: one
// ground everywhere since the paris-demo port (2026-12-16; it was white with
// faded seams). Line casings and label halos are painted in it.
export const chartSurface = "#EFF1EF";

// Deliberately no `stroke`: it would be an SVG presentation attribute, which
// can never outrank LayerChart's own stylesheet rule for the axis-label halo.
// That halo is killed globally in tailwind.css's `@layer utilities` instead.
// 12px on phones and tablets, 14px from lg up (2026-12-21, GJ report only):
// 14px is the chart-text size the ONS and EU dataviz guides ask for, 12px
// their floor, kept where width is scarce.
export const tickLabelProps = { fill: ink, class: "text-xs lg:text-sm font-normal" };

// X AXIS, Bloomberg style (ported from paris-demo, 2026-12-16): an ink axis
// line with a short tick under every label. `stroke` colours the rule and the
// tick marks only; LayerChart does not pass it to the labels, so they keep
// their fill and the halo rule in tailwind.css. The label's dy overrides
// LayerChart's default of `tickLength`, which would sit the text flush
// against the tick's end.
const X_TICK_LENGTH = 5;
// Air between a tick's end and its label.
const X_LABEL_GAP = 6;
export const xAxisProps = {
  rule: true,
  stroke: ink,
  tickMarks: true,
  tickLength: X_TICK_LENGTH,
  tickLabelProps: { ...tickLabelProps, dy: X_TICK_LENGTH + X_LABEL_GAP },
};

// Y AXIS ON THE LEFT, labels ON TOP OF THEIR GRIDLINES (paris-demo's
// yAxisLeftProps, ported 2026-12-16): left-aligned at the START of each
// gridline and sitting just above it; no tick marks, no rule. Sandra keeps
// the y axis on the left on this report.
export const yAxisProps = {
  placement: "left",
  tickMarks: false,
  rule: false,
  tickLabelProps: { ...tickLabelProps, textAnchor: "start", verticalAnchor: "end", dx: 0, dy: -3 },
};

// Gridlines in paris-demo's colour and transparency: the ink #1F281D at 10%,
// LayerChart's own default mix, written out as rgba because the PNG export
// re-serializes the SVG away from the stylesheet, where a CSS variable chain
// falls back to black.
export const gridStroke = gridLine;

// Room at the left end of the range for the y labels: "3,500" at text-xs
// (~27px) plus a gap before the data; at the desktop's text-sm (~32px) it
// needs more. 2026-12-21: the gap itself widened too (Sandra, Figure 2: the
// lines started too close to the labels), to ~16px on phones, ~28px on
// desktop.
function yLabelRoom(innerWidth) {
  return innerWidth < DESKTOP_MIN ? 44 : 60;
}
// Space end labels need to the right of the last data point. Phones get
// less — width is scarce there.
function endLabelSpace(innerWidth) {
  return innerWidth < DESKTOP_MIN ? 52 : 80;
}

// The plot's label strips, as the chart-level `xPadding` [left, right] of
// every time-axis chart. LayerChart pads the scale's DOMAIN by these pixels
// while the range stays full width, so the data and the x ticks move in and
// the x axis line and the gridlines run on to the edges — under the y labels
// and past the last tick. Left: the y labels' room. Right: a 6px overhang.
//
// END LABELS ARE NOT IN HERE (Sandra, 2026-12-22): their space used to be
// the right xPadding, so the gridlines ran on under "Middle 40%" / "Bottom
// 50%". It is now the chart's right `padding` (endLabelPadding below), which
// shrinks the RANGE: gridlines and the x axis line stop 6px past the last
// year, and the names stand in clear space.
export function plotXPadding(innerWidth) {
  return [yLabelRoom(innerWidth), 6];
}

// Right chart padding for a chart that names its lines at their ends; pass
// to chartPadding({ right }). 0 without end labels.
export function endLabelPadding(innerWidth, hasEndLabels) {
  return hasEndLabels ? endLabelSpace(innerWidth) : 0;
}

// Chart padding once the y labels live inside the range: no gutter on
// either side, so the axis line and gridlines start flush with the figure
// column (title, subtitle, source) above and below.
export function chartPadding(extra = {}) {
  return defaultChartPadding({ left: 0, right: 0, ...extra });
}

// X ticks for year axes, on the quarter-century grid (1800, 1825, … 2100) so
// a tick and its gridline always land on 2025, where the projection bands
// start. Start years off the grid snap up to the next grid year.
export function quarterCenturyTicks(startYear, endYear) {
  const ticks = [];
  for (let y = Math.ceil(startYear / 25) * 25; y <= endYear; y += 25) {
    ticks.push(new Date(y, 0, 1));
  }
  return ticks;
}

// Quarter-century ticks crowd a narrow x axis, so below the desktop layout
// only the CENTURY years stay — 1800, 1900, 2000, 2100 (Sandra, 2026-12-22;
// it was every half century; the projection band already marks 2025) —
// unless that leaves fewer than three ticks, as on a short-range chart.
export function centuryTicksOnMobile(ticks, innerWidth) {
  if (!ticks || innerWidth >= DESKTOP_MIN) return ticks;
  const centuries = ticks.filter((d) => d.getFullYear() % 100 === 0);
  return centuries.length >= 3 ? centuries : ticks;
}

// Year labels (ported from paris-demo, 2026-12-16): the first and last tick
// spell the year in full, the ones between abbreviate to ’yy
// (1800 ’25 ’50 ’75 1900 …). The apostrophe is a real ’ (U+2019): a bare "25"
// reads as a number, not a year.
//
// One addition for this report: its axes run 1800–2100, across two century
// turns, so a bare ’00 would be 1900 or 2000. Century years are written in
// full as well, which makes every label unambiguous.
//
// Pass the ticks the axis actually draws: the ends are found from them, so
// the thinned mobile set still ends on full years.
export function yearTickFormat(ticks) {
  const years = (ticks ?? []).map((d) => d.getFullYear());
  const first = Math.min(...years);
  const last = Math.max(...years);
  return (d) => {
    const year = d.getFullYear();
    if (year === first || year === last || year % 100 === 0) return String(year);
    return `’${String(year % 100).padStart(2, "0")}`;
  };
}

// TOOLTIP CARD (paris-demo, ported 2026-12-16): one type size, weight and
// spacing for every chart's tooltip. Desktop keeps LayerChart's defaults;
// below lg the full-size card covers most of the marks it describes, so it
// tightens there: smaller type, less padding and row gap. Spread into a
// chart's `props.tooltip`; `headerFormat` is the panel's header format.
//
// NEVER OUTSIDE THE WINDOW (Sandra, 2026-12-21): LayerChart's `contained`
// prop is "window", not its default "container". The container bound keeps
// the card right of the chart's left padding — on a phone the bar chart's
// 150px name gutter left it ~180px, so a wider card was pushed off the right
// edge. Below lg the card is also capped at 70vw, and its type stays 12px,
// the phone size of the annotations, never larger.
export function tooltipCard(headerFormat) {
  return {
    root: {
      contained: "window",
      class: "max-lg:max-w-[70vw] max-lg:px-1.5 max-lg:py-1 max-lg:text-xs max-lg:leading-4",
    },
    list: { class: "max-lg:gap-x-2 max-lg:gap-y-0.5" },
    header: { class: "max-lg:mb-0.5 max-lg:pb-0.5", format: headerFormat },
  };
}

// Default y ticks: the scale's own candidates with 0 dropped — the x axis
// line is the zero, so a "0" label is clutter. Figures needing exact values
// pass pair.yTicks, which is used as-is instead. `count` forwards to
// scale.ticks() for a specific step.
export function excludeZeroTick(scale, count) {
  const candidates = typeof scale.ticks === "function" ? scale.ticks(count) : scale.domain();
  return candidates.filter((tick) => tick !== 0);
}

// Halo behind end/direct labels and annotation callouts, so a label stays
// legible where it crosses a gridline, a projection band or another series.
// Painted in the surface color rather than knocked out, and `paint-order:
// stroke` (layerchart's own base rule on .lc-text-svg) keeps it behind the
// glyphs. Real props, not CSS: the PNG export re-serializes the SVG outside
// the stylesheet, and only attributes survive that trip.
//
// Requires tailwind.css's halo rule to stay scoped to `:not([stroke])` — see
// the comment there. Phones take a narrower halo; 8px around 12px text is
// right on a wide plot but swallows the gap between neighbours on a phone.
export function endLabelHalo(innerWidth) {
  return { stroke: chartSurface, strokeWidth: innerWidth < DESKTOP_MIN ? 3 : 8 };
}

// Applies a point annotation's optional `mobile` override below the desktop
// layout, where the desktop placement would run past the plot edge — SVG
// text neither clips nor wraps on its own, so it has to be repositioned.
// `mobile: false` drops an annotation there altogether.
export function resolveAnnotations(annotations, innerWidth) {
  // The halo is applied here, not baked into the presets in
  // annotation-presets.js: those are built once at module scope, with no
  // viewport to read. Merged UNDER the annotation's own label props, so a
  // figure can still override or drop it.
  const halo = endLabelHalo(innerWidth);
  const small = innerWidth < DESKTOP_MIN;
  return annotations
    .filter(({ mobile }) => !(small && mobile === false))
    .map(({ mobile, ...annotation }) => {
      const resolved =
        small && mobile
          ? {
              ...annotation,
              ...mobile,
              props: {
                ...annotation.props,
                ...mobile.props,
                label: { ...annotation.props?.label, ...mobile.props?.label },
              },
            }
          : annotation;
      return {
        ...resolved,
        props: { ...resolved.props, label: { ...halo, ...resolved.props?.label } },
      };
    });
}

// Override for end-of-line labels below the desktop layout: the reserved
// space is too tight for longer names on one line, so wrap. lineHeight must
// be pinned — Text defaults to a flat 16px, which leaves oversized gaps
// between wrapped lines at text-xs.
export const endLabelMobileWrap = {
  props: { label: { width: 44, truncate: false, lineHeight: "13px" } },
};
