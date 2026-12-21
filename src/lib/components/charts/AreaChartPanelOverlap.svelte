<script>
  import { AnnotationPoint, AnnotationRange, Area, AreaChart } from "layerchart";
  import { curveMonotoneX } from "d3-shape";
  import ConnectorRule from "./ConnectorRule.svelte";
  import { xAxisProps, yAxisFor, yTicks, chartPadding, plotXPadding, resolveAnnotations, endLabelAnnotation, areaFillOpacity, halfCenturyTicksOnMobile, defaultYearTicks, yearTickFormat, tooltipHeaderYear, tooltipCard, gridStroke, DESKTOP_MIN } from "$lib/chart-theme";
  import { formatNumber, formatPercent, unit } from "$lib/format";
  import { TapTooltip } from "$lib/tapTooltip.svelte.js";

  let { pair, active = false, playId = 0 } = $props();
  let innerWidth = $state(1024);

  // Scrolly draw-in, same convention as the IEA report's LineChartPanel:
  // series flagged `drawIn` on the figure get wiped in left-to-right (line
  // and area wash together, via an animated clip inset) the first time their
  // step becomes the active one, with callouts fading in afterwards. All
  // panels stay mounted and crossfade, so this is driven by toggling classes
  // on `active`, not by mount transitions.
  //
  // One-shot per page load: `played` flips in the effect's cleanup (i.e. on
  // leaving the step), so the first activation keeps its animating classes
  // for its whole duration and every later visit shows the finished state.
  const hasDrawIn = $derived(pair.series.some((s) => s.drawIn));
  let played = $state(false);
  $effect(() => {
    if (!active) return;
    return () => {
      played = true;
    };
  });
  // An autoplay REPLAY (playId bumped by ScrollySection, from main
  // 2026-12-21) arms the wipe again. Declared after the effect above, so on
  // the replay tick it runs last and its `false` wins over the cleanup's
  // `true`. The chart stays mounted: a re-mounted chart has nothing drawn
  // until LayerChart has measured it, and the wipe would already be over.
  let lastPlayId = playId;
  $effect(() => {
    if (playId === lastPlayId) return;
    lastPlayId = playId;
    played = false;
  });
  const wipeClass = $derived(
    played
      ? "ac-area-wipe ac-area-wipe-done"
      : active
        ? "ac-area-wipe ac-area-wipe-active"
        : "ac-area-wipe"
  );
  const revealClass = $derived(
    played
      ? "ac-draw-reveal ac-draw-reveal-done"
      : active
        ? "ac-draw-reveal ac-draw-reveal-active"
        : "ac-draw-reveal"
  );

  // Thousands grouping and at most two decimals — $lib/format.js.
  const formatValue = (d) => `${formatNumber(d)}${unit(pair.valueSuffix)}`;

  // Figures whose desktop ticks sit too close for a phone axis (e.g. an
  // extra end-of-series year beside a regular tick) pass a sparser
  // `xTicksMobile` set; otherwise the shared half-century fallback applies.
  const xTicks = $derived(
    innerWidth < DESKTOP_MIN && pair.xTicksMobile
      ? pair.xTicksMobile
      : (halfCenturyTicksOnMobile(pair.xTicks, innerWidth) ??
        defaultYearTicks(pair.data, pair.xKey, innerWidth))
  );

  // Datawrapper-style overlapping areas — NOT stacked. Set explicitly as
  // seriesLayout="overlap" (2026-12-21): LayerChart 2.9.1's default ("auto")
  // STACKS several series, so after the update the grants area sat on top of
  // the disbursements, ran past the axis and fell to zero where it ends: every series is drawn from the baseline, so where they
  // overlap the washes blend. All washes use the shared theme opacity —
  // de-emphasis comes from the series *color* (a muted tint) and a thinner
  // `lineWidth`, not from a weaker fill. List the de-emphasized series first —
  // later series paint on top.
  const areaStyle = (s) => ({
    curve: curveMonotoneX,
    fillOpacity: areaFillOpacity,
    line: { curve: curveMonotoneX, strokeWidth: s.lineWidth ?? 2.5 },
  });

  // Same end-label convention as LineChartPanel: series opt in via `endLabel`
  // and get their name at the last observation instead of a legend.
  const endLabelAnnotations = $derived(
    pair.series.filter((s) => s.endLabel).map((s) => endLabelAnnotation(s, pair, innerWidth))
  );
  const annotations = $derived(
    resolveAnnotations([...(pair.annotations ?? []), ...endLabelAnnotations], innerWidth)
  );
  // Series named at the right edge (end labels) own that edge, so the y
  // axis moves to the left; otherwise it sits at the right (plotXPadding).
  // Figures can still add chart padding via pair.padding.
  const namesOnRight = $derived(endLabelAnnotations.length > 0);
  const xPadding = $derived(plotXPadding(innerWidth, namesOnRight));
  const padding = $derived(chartPadding(pair.padding));

  // Tooltip pins on click/tap, so it works on phones too
  // (lib/tapTooltip.svelte.js; replaces the desktop-only tooltips of
  // docs/tooltip-mobile-freeze-bug.md).
  let context = $state();
  const tip = new TapTooltip(() => context);
</script>

<svelte:window bind:innerWidth />

{#snippet chart()}
<AreaChart
  data={pair.data}
  x={pair.xKey}
  yDomain={pair.yDomain}
  series={pair.series}
  seriesLayout="overlap"
  legend={false}
  rule={false}
  {xPadding}
  bind:context
  tooltipContext={tip.props}
  {padding}
  props={{
    xAxis: { ...xAxisProps, ticks: xTicks, format: pair.xTickFormat ?? yearTickFormat(xTicks) },
    yAxis: { ...yAxisFor(namesOnRight), ticks: pair.yTicks ?? yTicks, format: formatValue },
    // Gridlines on exactly the y-axis ticks: LayerChart's chart-level Grid
    // otherwise picks its own (fewer) ticks and skips some labelled values.
    grid: { stroke: gridStroke, yTicks: pair.yTicks ?? yTicks },
    // Header is the year alone — the data is annual, so LayerChart's default
    // "1 January 2035" is precision the figures never had. A figure can still
    // override it with pair.tooltipHeaderFormat.
    tooltip: {
      ...tooltipCard(pair.tooltipHeaderFormat ?? tooltipHeaderYear),
      item: { format: formatValue },
    },
  }}
>
  {#snippet marks({ context })}
    {#each context.series.visibleSeries as s (s.key)}
      {@const spec = pair.series.find((p) => p.key === s.key) ?? s}
      <!-- Drawn-in series get their line and area wash wiped in together via
           the animated clip on the wrapping group. -->
      <g class={spec.drawIn ? wipeClass : undefined}>
        <Area seriesKey={s.key} {...areaStyle(spec)} />
      </g>
    {/each}
  {/snippet}
  {#snippet belowMarks()}
    {#each pair.rangeAnnotations ?? [] as annotation, i (i)}
      <AnnotationRange {...annotation} />
    {/each}
  {/snippet}
  {#snippet aboveMarks()}
    <!-- On draw-in steps every callout waits for the wipe to land, then
         fades in; figures without drawIn render them immediately. -->
    <g class={hasDrawIn ? revealClass : undefined}>
      {#each pair.lineAnnotations ?? [] as annotation, i (i)}
        <ConnectorRule {...annotation} />
      {/each}
      {#each annotations as annotation, i (i)}
        <AnnotationPoint {...annotation} />
      {/each}
    </g>
  {/snippet}
</AreaChart>
{/snippet}

<!-- The legend (`pair.legendItems`) is drawn by ChartDisplay, in the figure
     header under the subtitle (from main, 2026-12-21). -->
{@render chart()}

<style>
  /* Left-to-right wipe for scrolly reveal steps: the clip inset animates from
     hiding the whole series group to revealing it, so the line and its area
     wash sweep in together (the area-chart counterpart of LineChartPanel's
     dashoffset draw on the IEA report). One-shot: leaving the step swaps
     `-active` for `-done`, which pins the revealed state with no transition —
     the series neither blinks out during the panel crossfade nor replays when
     the reader scrolls back. */
  :global(g.ac-area-wipe) {
    clip-path: inset(0 100% 0 0);
  }
  :global(g.ac-area-wipe-active) {
    clip-path: inset(0 0 0 0);
    transition: clip-path 1300ms cubic-bezier(0.65, 0, 0.35, 1) 250ms;
  }
  :global(g.ac-area-wipe-done) {
    clip-path: inset(0 0 0 0);
  }
  /* Callouts tied to a drawn-in series fade in once the wipe finishes
     (wipe ends at 250ms delay + 1300ms duration); `-done` shows them
     instantly on revisits. */
  :global(.ac-draw-reveal) {
    opacity: 0;
  }
  :global(.ac-draw-reveal-active) {
    opacity: 1;
    transition: opacity 450ms ease 1350ms;
  }
  :global(.ac-draw-reveal-done) {
    opacity: 1;
  }
</style>
