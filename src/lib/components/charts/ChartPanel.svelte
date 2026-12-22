<script>
  // Kind → panel dispatch, kept out of ChartDisplay so adding a chart type is
  // a one-file change. This report needs only bar-horizontal and line; a
  // branch with grouped/stacked bars or line-multiples adds those imports and
  // branches here, the way `template` does.
  import BarChartPanelHorizontal from "./BarChartPanelHorizontal.svelte";
  import LineChartPanel from "./LineChartPanel.svelte";

  // `active` and `playId` are only consumed by LineChartPanel, for its
  // draw-in animation (playId: an autoplay replay, ScrollySection).
  let { pair, active = false, playId = 0, tooltips = true, settled = false } = $props();
</script>

{#if pair.kind === "bar-horizontal"}
  <BarChartPanelHorizontal {pair} />
{:else if pair.kind === "line"}
  <LineChartPanel {pair} {active} {playId} {tooltips} {settled} />
{/if}
