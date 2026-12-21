import { defaultChartPadding } from "layerchart";
import { ink } from "./colors.js";

// The chart ground: base-200, the one ground the whole report sits on (text
// and pinned figures alike, 2026-09-29). Label halos and line casings are
// painted in it. A literal, not var(--color-base-200): the PNG export
// re-serializes the SVG outside the stylesheet, where a CSS variable has
// nothing to resolve against.
export const chartSurface = "#f5f7f7";

// Gridlines: the ink at 10%, explicit for the same reason (the PNG export).
export const gridStroke = "rgba(0, 0, 0, 0.1)";

// The one width that separates the tablet layout from the desktop one, and the
// single knob for every viewport-conditional value in this file.
//
// It MUST track `--breakpoint-lg` in src/styles/tailwind.css. These were both
// 1024 when this file was written (2026-07-21); the layout moved to 1400 on
// 2026-08-04 and the numbers here did not follow, so the whole 1024-1400 band
// was getting the tablet LAYOUT with desktop TOOLTIPS, desktop annotation
// placements, desktop label halos and "million" spelled out — the opposite of
// what moving the breakpoint was for. Changing the two together is the fix; if
// you retune `--breakpoint-lg`, retune this with it.
//
// Every panel feeds this the WINDOW width (`<svelte:window bind:innerWidth />`),
// not the plot width, so it compares like with like against the CSS breakpoint.
export const DESKTOP_MIN = 1400;

// 12px on phones and tablets, 14px from lg up, normal weight (ported from
// main, 2026-12-21): 14px is the chart-text size the ONS and EU dataviz
// guides ask for, 12px their floor, kept where width is scarce. Light (300)
// read too thin at that size.
export const tickLabelProps = { fill: ink, class: "text-xs lg:text-sm font-normal" };

// Every line-over-area chart draws its wash at the same strength: the line
// does the reading, the fill only signals amount. All area components read
// this — never hardcode a fill opacity in a component or figure.
export const areaFillOpacity = 0.5;

// Both axes follow Bloomberg's sediment chart (Sandra, 2026-09-30).
//
// X: an ink axis line with a short tick under every label. `stroke` colours
// the rule and the tick marks; the labels keep their own fill and halo (the
// halo is a CSS rule in LayerChart, which beats the stroke attribute). The
// label's dy overrides LayerChart's default of `tickLength`, which would sit
// the text flush against the tick's end.
//
// Y: labels at the RIGHT END of their gridlines, right-aligned and sitting on
// top of the line; no tick marks, no rule. `dx: 0` cancels LayerChart's
// default right-axis offset so the label ends exactly where the gridline does.
const X_TICK_LENGTH = 5;
// Air between a tick's end and its label (was 3px; Sandra asked for more).
const X_LABEL_GAP = 6;
export const xAxisProps = {
  rule: true,
  stroke: ink,
  tickMarks: true,
  tickLength: X_TICK_LENGTH,
  tickLabelProps: { ...tickLabelProps, dy: X_TICK_LENGTH + X_LABEL_GAP },
};
export const yAxisProps = {
  placement: "right",
  tickMarks: false,
  rule: false,
  tickLabelProps: { ...tickLabelProps, textAnchor: "end", verticalAnchor: "end", dx: 0, dy: -3 },
};

// Charts that name their series at the right edge (end labels on lines,
// direct labels on bars) keep the y axis on the LEFT instead (Sandra,
// 2026-09-30): the names own the right edge. Same treatment mirrored —
// left-aligned at the START of each gridline, sitting on top of it.
export const yAxisLeftProps = {
  placement: "left",
  tickMarks: false,
  rule: false,
  tickLabelProps: { ...tickLabelProps, textAnchor: "start", verticalAnchor: "end", dx: 0, dy: -3 },
};
export function yAxisFor(namesOnRight) {
  return namesOnRight ? yAxisLeftProps : yAxisProps;
}

// Room at the end of the range for the y labels: "100%" at text-xs (~27px)
// plus a gap before the data; at the desktop's text-sm (~32px) it needs more,
// and the gap itself widened too (main, 2026-12-21: the data started too
// close to the labels).
function yLabelRoom(innerWidth) {
  return innerWidth < DESKTOP_MIN ? 40 : 52;
}
// Space end labels / direct labels need to the right of the last data
// point. Mobile gets less — width is scarce there, and the labels wrap
// (endLabelMobileWrap) instead of running wide.
export function endLabelSpace(innerWidth) {
  return innerWidth < DESKTOP_MIN ? 52 : 80;
}

// The plot's label strips, as the chart-level `xPadding` [left, right] of
// every time-axis chart. LayerChart pads the scale's DOMAIN by these pixels
// while the range stays full width, so the data and the x ticks move in and
// the x axis line and the gridlines run on to the edges — under the y labels
// and past the first and last tick. Right-hand y axis: 6px overhang on the
// left, the y labels' room on the right. Left-hand y axis (names on the
// right): the y labels' room on the left, the names' space on the right.
export function plotXPadding(innerWidth, namesOnRight = false) {
  return namesOnRight ? [yLabelRoom(innerWidth), endLabelSpace(innerWidth)] : [6, yLabelRoom(innerWidth)];
}

// Chart padding once the y labels live inside the range: no gutter, just
// enough on the left for the first x label to hang off the axis line's
// start, and nothing on the right, so the labels end flush with the figure
// column (title, subtitle, source) above and below.
export function chartPadding(extra = {}) {
  return defaultChartPadding({ left: 12, right: 0, ...extra });
}

// Bars can't use plotXPadding: band scales ignore xPadding (LayerChart's
// padScale returns an ordinal domain untouched). A bar chart instead keeps
// its label strips as chart padding and pushes the y labels across the strip
// with dx, so they still sit at the figure's edge. The gridlines stop at the
// outer bands there — LayerChart has no prop to run a grid past its range.
export function barChartPadding(innerWidth, namesOnRight, directLabelsActive) {
  return chartPadding(
    namesOnRight
      ? { left: yLabelRoom(innerWidth), right: directLabelsActive ? endLabelSpace(innerWidth) : 0 }
      : { right: yLabelRoom(innerWidth) }
  );
}
export function barYAxisProps(namesOnRight, padding) {
  const base = yAxisFor(namesOnRight);
  const dx = namesOnRight ? -padding.left : padding.right;
  return { ...base, tickLabelProps: { ...base.tickLabelProps, dx } };
}

// Default y ticks: about five round steps (50 / 100 / 150… on a 0–300
// scale, 10 / 20 / 30 on 0–45), zero dropped — the x axis line is the zero.
export function yTicks(scale) {
  return excludeZeroTick(scale, 5);
}
// Percent (0–1) charts: quarters read better than d3's fifths.
export const percentTicks = [0.25, 0.5, 0.75, 1];

// The area wash as an OPAQUE colour: the series colour laid over the white
// figure surface at areaFillOpacity, pre-mixed. It looks the same as the
// translucent wash, but the gridlines no longer show through the area — the
// area paints over them, as in the Bloomberg reference. A single-series
// figure opts in with `solidWash: true`; AreaChartPanel then passes the fill
// through `props.area`. NOT through the series' own `props`: LayerChart's
// Spline spreads those onto the top line too, and a filled open line closes
// with a straight chord from the last point back to the first. Not for
// overlapping series: an opaque later area would hide the earlier one.
export function solidWash(color, opacity = areaFillOpacity) {
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const [r, g, b] = rgb(color).map((c) => Math.round(255 + (c - 255) * opacity));
  return `#${[r, g, b].map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}

// Default ticks for a year axis whose figure doesn't list its own `xTicks`:
// every year on desktop, every other year on mobile — counted back from the
// last year so the axis always ends on a labelled tick (same rule as
// BarChartPanelStacked's mobile bands). Explicit ticks are what let
// yearTickFormat know which labels are the ends; LayerChart's automatic ticks
// could start or stop on any year.
export function defaultYearTicks(data, xKey, innerWidth) {
  const years = data.map((d) => d[xKey]);
  if (innerWidth >= DESKTOP_MIN) return years;
  return years.filter((_, i) => (years.length - 1 - i) % 2 === 0);
}

// On mobile the quarter-century ticks crowd the narrow x axis, so keep only
// the half-century years (1800, 1850, … 2100). Short-range charts would be
// left with fewer than three ticks that way, so they keep the full
// quarter-century set instead. Below DESKTOP_MIN, i.e. the same threshold as
// the layout's lg: breakpoint.
export function halfCenturyTicksOnMobile(ticks, innerWidth) {
  if (!ticks || innerWidth >= DESKTOP_MIN) return ticks;
  const halved = ticks.filter((d) => d.getFullYear() % 50 === 0);
  return halved.length >= 3 ? halved : ticks;
}

// Year labels, at every width: the first and last tick spell the year in
// full, the ones between abbreviate to ’yy (2008 ’12 ’16 ’20 2024), as in
// Bloomberg's sediment chart. The apostrophe is a real ’ (U+2019): a bare
// "12" reads as a number, not a year. Pass the ticks the axis actually draws
// — the ends are found from them, so a mobile tick set that stops early still
// ends on a full year. Figures with their own xTickFormat (e.g. figure 3's
// IDA periods) pass that instead, so this only applies to plain year axes.
export function yearTickFormat(ticks) {
  const years = ticks.map((d) => d.getFullYear());
  const first = Math.min(...years);
  const last = Math.max(...years);
  return (d) => {
    const year = d.getFullYear();
    if (year === first || year === last) return String(year);
    return `’${String(year % 100).padStart(2, "0")}`;
  };
}

// Tooltip header for a time x axis: the year alone. The x values are Dates
// pinned to 1 January, so LayerChart's default header spells that out
// ("1 January 2035") — a day and a month the annual data never had. Values
// that aren't Dates (categorical bars) pass through untouched, so a panel can
// hand this to every tooltip it renders. Figures override via
// pair.tooltipHeaderFormat.
export function tooltipHeaderYear(d) {
  return d instanceof Date ? String(d.getFullYear()) : d;
}

// Default y-axis ticks when a figure doesn't supply its own array via
// pair.yTicks: use the scale's own candidate ticks with 0 dropped, since the
// plot area already sits flush against the axis there and a "0" label is
// redundant clutter. Figures that need exact values (e.g. log scales, or a
// deliberately included 0) pass pair.yTicks, which is used as-is instead.
// `count` forwards to scale.ticks() for a specific step; omitted, behaves as
// before.
export function excludeZeroTick(scale, count) {
  const candidates = typeof scale.ticks === "function" ? scale.ticks(count) : scale.domain();
  return candidates.filter((tick) => tick !== 0);
}

// TOOLTIP CARD (from main, 2026-12-21): one type size, weight and spacing
// for every chart's tooltip. Desktop keeps LayerChart's defaults; below lg
// the full-size card covers most of the marks it describes, so it tightens
// there: smaller type, less padding and row gap. Spread into a chart's
// `props.tooltip`; `headerFormat` is the panel's header format.
//
// Tooltips now work at EVERY width: they pin on click or tap
// (lib/tapTooltip.svelte.js), which replaced the desktop-only gate of
// docs/tooltip-mobile-freeze-bug.md.
//
// NEVER OUTSIDE THE WINDOW: LayerChart's `contained` is "window", not its
// default "container", which could push a wide card off the right edge of a
// phone. Below lg the card is also capped at 70vw, its type 12px.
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

// Point annotations may carry a `mobile` override (placement, offsets, label
// props) for narrow viewports where the desktop placement would run past the
// plot edge; SVG text does not clip-or-wrap on its own, so reposition instead.
export function resolveAnnotations(annotations, innerWidth) {
  // The halo is merged in here (from main), UNDER the annotation's own label
  // props, so a figure can still override or drop it. On findevlab it is
  // THIN (endLabelHalo): the callouts sit on the area washes, where main's
  // 8px read as a thick white outline (Sandra, 2026-12-21: a halo yes, "aber
  // eben nicht so extrem"). `mobile: false` drops an annotation below lg
  // altogether.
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

// Mobile override for end-of-line label annotations: the reserved
// margin is too tight for longer names on one line, so wrap instead. Also
// pins lineHeight — Text's default line height is a flat 16px (1em resolved
// against an assumed 16px base font, not our actual text-xs/12px), which
// reads as oversized gaps between wrapped lines.
const endLabelMobileWrap = {
  props: { label: { width: 44, truncate: false, lineHeight: "13px" } },
};

// Halo behind every end/direct label: a same-color-as-background text stroke
// so a label stays legible wherever it lands — most notably over a hatched
// projection band, but just as true over a gridline or another series. Text
// already paints its stroke under its fill (paint-order: stroke, set
// globally on .lc-text-svg), so this reads as a tight halo, not an outline.
// Mobile's smaller text and tighter layouts read the desktop width as a
// bloated blob rather than a halo, so it's scaled down there.
export function endLabelHalo(innerWidth) {
  // 3px on desktop, 2px on phones (2026-12-21; was 8 / 3): enough to part a
  // label from a gridline or a wash edge, never a visible white outline.
  return { stroke: chartSurface, strokeWidth: innerWidth < DESKTOP_MIN ? 2 : 3 };
}

// The end-of-line label annotation itself, shared by every panel that names
// series at their last observation instead of a legend. Dot and text wear the
// series color; a series whose color is too light to read as type (e.g. a
// muted tint) passes `endLabelColor` with a full-strength step of the same
// hue. A series can end before the x-domain does (null cells in the CSV), so
// the label anchors to its own last observation, not the last row.
export function endLabelAnnotation(s, pair, innerWidth) {
  const last = pair.data.findLast((d) => d[s.value] != null);
  return {
    x: last[pair.xKey],
    y: last[s.value],
    r: 4,
    label: s.endLabel,
    labelPlacement: "right",
    labelXOffset: 8,
    props: {
      circle: { fill: s.color, stroke: "none" },
      label: {
        ...endLabelHalo(innerWidth),
        fill: s.endLabelColor ?? s.color,
        class: "text-xs lg:text-sm font-normal",
      },
    },
    mobile: endLabelMobileWrap,
  };
}
