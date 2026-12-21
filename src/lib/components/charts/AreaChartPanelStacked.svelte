<script>
  import { AnnotationPoint, AnnotationRange, AreaChart, Labels } from "layerchart";
  import ConnectorRule from "./ConnectorRule.svelte";
  import { xAxisProps, yAxisFor, yTicks, percentTicks, chartPadding, plotXPadding, resolveAnnotations, areaFillOpacity, defaultYearTicks, yearTickFormat, tooltipHeaderYear, tooltipCard, gridStroke, DESKTOP_MIN } from "$lib/chart-theme";
  import { formatNumber, formatPercent, unit } from "$lib/format";
  import { TapTooltip } from "$lib/tapTooltip.svelte.js";
  import { lineCallout } from "$lib/data/annotation-presets.js";
  import { ink } from "$lib/colors";

  let { pair } = $props();
  let innerWidth = $state(1024);

  // Thousands grouping and at most two decimals — $lib/format.js.
  const formatValue = (d) => `${formatNumber(d)}${unit(pair.valueSuffix)}`;
  // One tick per year (every other on mobile); yearTickFormat reads the
  // ends off this list.
  const xTicks = $derived(defaultYearTicks(pair.data, pair.xKey, innerWidth));

  // Same direct-label convention as BarChartPanelStacked: on desktop each
  // series is named beside its band at the last observation instead of a
  // legend; mobile falls back to the bottom legend. Figures can opt out via
  // directLabels: false (e.g. composite figures where the reserved right
  // padding would break x alignment with a sibling chart) — they get the
  // legend on every viewport instead.
  const directLabelsActive = $derived(
    pair.series.length > 1 && innerWidth >= DESKTOP_MIN && pair.directLabels !== false
  );

  const directLabelAnnotations = $derived.by(() => {
    if (!directLabelsActive) return [];
    const last = pair.data[pair.data.length - 1];
    const total = pair.series.reduce((sum, s) => sum + last[s.value], 0);
    let cum = 0;
    return pair.series.map((s) => {
      const mid = cum + last[s.value] / 2;
      cum += last[s.value];
      return lineCallout({
        x: last[pair.xKey],
        y: pair.percent ? mid / total : mid,
        // Unlike bars, the last observation sits on the plot's right edge,
        // so the leader line starts just off the point instead of half a
        // band away.
        r: 6,
        label: s.key,
        labelPlacement: "right",
        labelXOffset: 14,
        labelProps: { verticalAnchor: "middle" },
      });
    });
  });

  // Per-point value labels, same contract as BarChartPanelStacked's
  // pair.barLabels: "bottom" anchors just above the baseline, anything else
  // centers the number in its own band.
  const valueLabels = $derived.by(() =>
    (pair.barLabels ?? []).map((bl) => {
      const index = pair.series.findIndex((s) => s.key === bl.series);
      const yMid = (d) => {
        const below = pair.series.slice(0, index).reduce((sum, s) => sum + d[s.value], 0);
        const mid = below + d[pair.series[index].value] / 2;
        return pair.percent
          ? mid / pair.series.reduce((sum, s) => sum + d[s.value], 0)
          : mid;
      };
      return { ...bl, y: bl.position === "bottom" ? () => 0 : yMid };
    })
  );

  const annotations = $derived(
    resolveAnnotations([...(pair.annotations ?? []), ...directLabelAnnotations], innerWidth)
  );
  // Direct labels own the right edge, so the y axis moves to the left
  // while they show; otherwise it sits at the right (plotXPadding).
  const xPadding = $derived(plotXPadding(innerWidth, directLabelsActive));
  const padding = chartPadding();

  // Tooltip pins on click/tap, so it works on phones too
  // (lib/tapTooltip.svelte.js; replaces the desktop-only tooltips of
  // docs/tooltip-mobile-freeze-bug.md).
  let context = $state();
  const tip = new TapTooltip(() => context);
</script>

<svelte:window bind:innerWidth />

<div class="flex min-w-0 flex-1 flex-col">
  <div class="min-h-0 flex-1">
    <!-- pair.percent switches to a 100% stacked layout, mirroring the
         stacked bar panel: bands normalized per x (stackExpand), y axis
         0–100%, tooltip keeps the raw values. Bands are a translucent wash
         under a full-color 2.5px top line, same shared theme opacity as the
         plain area panel. -->
    <AreaChart
      data={pair.data}
      x={pair.xKey}
      series={pair.series}
      seriesLayout={pair.percent ? "stackExpand" : "stack"}
      legend={false}
      rule={false}
      {xPadding}
      bind:context
      tooltipContext={tip.props}
      {padding}
      props={{
        area: {
          fillOpacity: areaFillOpacity,
          line: { strokeWidth: 2.5 },
        },
        xAxis: { ...xAxisProps, ticks: xTicks, format: yearTickFormat(xTicks) },
        yAxis: {
          ...yAxisFor(directLabelsActive),
          ticks: pair.yTicks ?? (pair.percent ? percentTicks : yTicks),
          format: pair.percent ? formatPercent : formatValue,
        },
        // Gridlines on exactly the y-axis ticks: LayerChart's chart-level Grid
        // otherwise picks its own (fewer) ticks and skips some labelled values.
        grid: { stroke: gridStroke, yTicks: pair.yTicks ?? (pair.percent ? percentTicks : yTicks) },
        // Header is the year alone — the data is annual, so LayerChart's
        // default "1 January 2035" is precision the figures never had.
        tooltip: {
          ...tooltipCard(pair.tooltipHeaderFormat ?? tooltipHeaderYear),
          ...(pair.percent
            ? { item: { format: formatPercent }, hideTotal: true }
            : { item: { format: formatValue } }),
        },
      }}
    >
      {#snippet aboveMarks()}
        <!-- Unlike the plain area panel, range bands render above the marks:
             the stacked fills are opacity-1 blocks that would completely hide
             a belowMarks band, so the hatch sits on top as a light wash. -->
        {#each pair.rangeAnnotations ?? [] as annotation, i (i)}
          <AnnotationRange {...annotation} />
        {/each}
        {#each pair.lineAnnotations ?? [] as annotation, i (i)}
          <ConnectorRule {...annotation} />
        {/each}
        {#each valueLabels as vl (vl.series)}
          <Labels
            seriesKey={vl.series}
            y={vl.y}
            value={vl.value}
            placement="middle"
            dy={vl.position === "bottom" ? -12 : 0}
            fill={vl.fill ?? ink}
            class="text-xs font-semibold"
          />
        {/each}
        {#each annotations as annotation, i (i)}
          <AnnotationPoint {...annotation} />
        {/each}
      {/snippet}
    </AreaChart>
  </div>
  <!-- Mobile legend fallback, identical to the stacked bar panel's. -->
  {#if pair.series.length > 1 && !directLabelsActive}
    <div class="flex flex-wrap items-center gap-x-3 gap-y-1 pt-3 pl-3 text-xs lg:text-sm font-normal">
      {#each pair.series as item (item.key)}
        <div class="flex items-center gap-1.5">
          <span class="size-2.5 shrink-0 rounded-full" style:background-color={item.color}></span>
          <span>{item.key}</span>
        </div>
      {/each}
    </div>
  {/if}
</div>
