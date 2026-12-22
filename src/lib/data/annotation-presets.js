// Shared visual language for explanatory annotations (Datawrapper-style: dark
// ink labels, hatched projection ranges). Figures compose the factories below
// so every callout inherits the same styling; any AnnotationPoint/Range prop
// can still be overridden per call.

import { ink, nameInk } from "$lib/colors.js";

// No halo here on purpose. These presets are evaluated once at module scope,
// where there is no viewport to size one against; chart-theme's
// resolveAnnotations adds the breakpoint-correct halo as each point callout
// passes through it on its way into a panel. `mutedLabel` never gets one and
// needs none — the range band's label sits on clear white above the plot,
// not over the data.
// 2026-12-21 (GJ report): annotations were too small and too pale. They now
// take the bar names' near-black ink and normal weight, at 14px from lg up
// (the ONS chart-text size; 12px stays the floor on phones). The muted label
// moved from mutedTextGray (2.5:1 on the ground, below WCAG's 4.5:1) to the
// annotations' own ink.
const annotationLabel = { fill: nameInk, class: "text-xs lg:text-sm font-normal" };
// The "Projection →" label wears exactly the annotations' style (Sandra,
// 2026-12-21: in the grey it read smaller and older than the callouts).
const mutedLabel = annotationLabel;
// Explicit color, never `currentColor` or a CSS variable: the PNG export
// re-serializes the chart's SVG outside the page's stylesheet, where a custom
// property has nothing left to resolve against.
// Same hue family as everything else de-emphasized: this is colors.quietLine
// drawn at partial alpha, which over white lands around #D8DDD6 — a shade
// lighter than colors.quiet. That ranking is deliberate. The band is not
// data, it is a backdrop saying "everything right of here is modelled", so it
// has to sit UNDER the faintest series in the plot; at equal weight the hatch
// competes with the region lines drawn across it.
const projectionPattern = { size: 8, lines: { rotate: -45, opacity: 0.3, color: "#7E8E77" } };

// Circled point callout. `filled` tints the ring with the series color for
// strong emphasis; otherwise a thin ink outline. `labelProps` extends the
// standard dark-ink label (textAnchor, dx, width, …).
//
// Phones take a smaller ring (Sandra, 2026-12-22: it looked big there): 8px
// filled / 7px outline instead of 12 / 10, through the `mobile` override that
// chart-theme's resolveAnnotations applies below lg. A figure's own `mobile`
// is merged on top, so its offsets still apply.
export function circleCallout({ color = ink, filled = false, labelProps = {}, mobile, ...annotation }) {
  return {
    r: filled ? 12 : 10,
    ...annotation,
    mobile: mobile === false ? false : { r: filled ? 8 : 7, ...mobile },
    props: {
      circle: filled ? { stroke: color, fill: color, fillOpacity: 0.2 } : { stroke: ink, fill: "none" },
      label: { ...annotationLabel, ...labelProps },
    },
  };
}

// Hatched range band over the projected years. The label sits just above the
// plot at the band's left edge ("Projection →"); pass placement/props
// overrides for bands used as value highlights instead.
export function projectionRange({ x, label = "Projection →", ...annotation }) {
  return {
    x,
    pattern: projectionPattern,
    label,
    labelPlacement: "top-left",
    // -6: 8px of air between the label and the top of the plot with
    // AnnotationRange's own dy of -2 (Sandra, 2026-12-22: it sat right on
    // the chart). Negative lifts it: for a top placement LayerChart adds
    // the offset to the band's top edge.
    labelYOffset: -6,
    props: { label: { ...mutedLabel, textAnchor: "start", verticalAnchor: "end", dx: 0 } },
    ...annotation,
  };
}
