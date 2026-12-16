<script>
  // Kind → panel dispatch, kept out of ChartDisplay so adding a chart type is
  // a one-file change. This report needs only bar-horizontal and line; a
  // branch with grouped/stacked bars or line-multiples adds those imports and
  // branches here, the way `template` does.
  import BarChartPanelHorizontal from "./BarChartPanelHorizontal.svelte";
  import LineChartPanel from "./LineChartPanel.svelte";

  // `active` is only consumed by LineChartPanel, for its draw-in animation.
  // `progress` (the figure's scroll progress) is accepted for parity with
  // paris-demo's ChartDisplay; no panel on this report reads it.
  let { pair, active = false, progress = 1 } = $props();
</script>

{#if pair.kind === "bar-horizontal"}
  <BarChartPanelHorizontal {pair} />
{:else if pair.kind === "line"}
  <LineChartPanel {pair} {active} />
{/if}
