<script>
  import { AnnotationPoint, AnnotationRange, LineChart, Spline } from "layerchart";
  import { curveMonotoneX } from "d3-shape";
  import { xAxisProps, yAxisFor, yTicks, chartPadding, plotXPadding, resolveAnnotations, endLabelAnnotation, halfCenturyTicksOnMobile, defaultYearTicks, yearTickFormat, tooltipHeaderYear, tooltipCard, chartSurface, gridStroke, DESKTOP_MIN } from "$lib/chart-theme";
  import { formatNumber, formatPercent, unit } from "$lib/format";
  import { TapTooltip } from "$lib/tapTooltip.svelte.js";

  let { pair } = $props();
  let innerWidth = $state(1024);

  // The FT-style casing that separates crossing lines reads too heavy at
  // phone plot sizes, so both the line and its halo thin down below lg.
  const lineStyle = $derived({
    curve: curveMonotoneX,
    strokeWidth: innerWidth < DESKTOP_MIN ? 2 : 2.5,
    "stroke-linejoin": "round",
    "stroke-linecap": "round",
  });
  const casingStyle = $derived({
    ...lineStyle,
    stroke: chartSurface,
    strokeWidth: innerWidth < DESKTOP_MIN ? 4.5 : 6.5,
  });

  // Thousands grouping and at most two decimals — $lib/format.js.
  const formatValue = (d) => `${formatNumber(d)}${unit(pair.valueSuffix)}`;
  // The ticks the x axis draws: the figure's own list, or one per year
  // (every other on mobile). yearTickFormat reads the ends off this list.
  const xTicks = $derived(
    halfCenturyTicksOnMobile(pair.xTicks, innerWidth) ??
      defaultYearTicks(pair.data, pair.xKey, innerWidth)
  );

  // There is no built-in legend; series that opt in via an explicit
  // `endLabel` get their name at the end of the line instead, and right
  // padding is reserved for them. Series without `endLabel` (e.g.
  // de-emphasized background lines) get neither — charts where the series
  // list would make a useless legend supply `legendItems` below instead.
  const endLabelAnnotations = $derived(
    pair.series.filter((s) => s.endLabel).map((s) => endLabelAnnotation(s, pair, innerWidth))
  );
  const annotations = $derived(
    resolveAnnotations([...(pair.annotations ?? []), ...endLabelAnnotations], innerWidth)
  );
  // Series named at the right edge (end labels) own that edge, so the y
  // axis moves to the left; otherwise it sits at the right (plotXPadding).
  const namesOnRight = $derived(endLabelAnnotations.length > 0);
  const xPadding = $derived(plotXPadding(innerWidth, namesOnRight));
  const padding = chartPadding();

  // Tooltip pins on click/tap, so it works on phones too
  // (lib/tapTooltip.svelte.js; replaces the desktop-only tooltips of
  // docs/tooltip-mobile-freeze-bug.md).
  let context = $state();
  const tip = new TapTooltip(() => context);
</script>

<svelte:window bind:innerWidth />

{#snippet chart()}
<LineChart
  data={pair.data}
  x={pair.xKey}
  series={pair.series}
  legend={false}
  rule={false}
  {xPadding}
  bind:context
  tooltipContext={tip.props}
  {padding}
  props={{
    xAxis: { ...xAxisProps, ticks: xTicks, format: pair.xTickFormat ?? yearTickFormat(xTicks) },
    yAxis: { ...yAxisFor(namesOnRight), ticks: pair.yTicks ?? yTicks, format: formatValue },
    // Tooltip rows go through the same formatValue as the y-axis: unit
    // suffix (e.g. "28%"), thousands grouping, at most two decimals;
    // figures whose x values aren't plain years (e.g. figure 2's IDA period
    // codes) override the header via `tooltipHeaderFormat`.
    // Header is the year alone — the data is annual, so LayerChart's default
    // "1 January 2035" is precision the figures never had. A figure can still
    // override it with pair.tooltipHeaderFormat.
    // Shared card (chart-theme tooltipCard), tighter below lg.
    tooltip: {
      ...tooltipCard(pair.tooltipHeaderFormat ?? tooltipHeaderYear),
      item: { format: formatValue },
    },
    // Explicit color, not LayerChart's default `color-mix(...currentColor...)`
    // — that CSS-variable chain is what the PNG export loses on a larger DOM
    // (several series' worth of casing strokes), falling back to a solid
    // black un-themed default instead of a faint 10%-opacity line.
    // Gridlines on exactly the y-axis ticks (the chart-level Grid otherwise
    // picks its own, fewer ticks and skips some labelled values).
    grid: { stroke: gridStroke, yTicks: pair.yTicks ?? yTicks },
  }}
>
  {#snippet marks({ context })}
    {#each context.series.visibleSeries as s (s.key)}
      <Spline seriesKey={s.key} {...casingStyle} />
      <Spline seriesKey={s.key} {...lineStyle} />
    {/each}
  {/snippet}
  {#snippet belowMarks()}
    {#each pair.rangeAnnotations ?? [] as annotation, i (i)}
      <AnnotationRange {...annotation} />
    {/each}
  {/snippet}
  {#snippet aboveMarks()}
    {#each annotations as annotation, i (i)}
      <AnnotationPoint {...annotation} />
    {/each}
  {/snippet}
</LineChart>
{/snippet}

<!-- The legend (`pair.legendItems`) is drawn by ChartDisplay, in the figure
     header under the subtitle (from main, 2026-12-21), so the PNG export
     can draw it too. -->
{@render chart()}
