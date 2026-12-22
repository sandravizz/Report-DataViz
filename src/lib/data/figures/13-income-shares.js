import { colors } from "$lib/colors";
import { quarterCenturyTicks } from "$lib/chart-theme";
import { circleCallout, projectionRange } from "../annotation-presets.js";
import { parseFigureCsv } from "./parse-csv.js";
import csv from "./csv/13-income-shares.csv?raw";

const data = parseFigureCsv(csv);

const allSeries = [
  { key: "Share of Top 10%", endLabel: "Top 10%", value: "top10", color: colors.negative },
  { key: "Share of Middle 40%", endLabel: "Middle 40%", value: "middle40", color: colors.middle },
  { key: "Share of Bottom 50%", endLabel: "Bottom 50%", value: "bottom50", color: colors.positive },
];

const base = {
  // ONE TITLE FOR ALL THREE STEPS (Sandra, 2026-12-22): a title that changed
  // with every step of the autoplay was too much movement for the reader.
  // A QUESTION, not the finding (Sandra, 2026-12-22): the autoplay builds up
  // to the answer, so the title must not give it away. Open, not specific
  // (no year, no group). "Could": after 2025 the lines are a scenario, not
  // observed data or a forecast. One line on a phone (31 characters).
  title: "How Could Income Shares Change?",
  subtitle: "Global Income Shares in Post-Tax Income, 1800–2100",
  source: "Sources & series: gjp.wid.world (F13)",
  sourceUrl: "https://gjp.wid.world",
  kind: "line",
  // Plays its three steps on a timer once pinned, not with the scroll
  // (ScrollySection.svelte, 2026-12-21).
  autoplay: true,
  xKey: "year",
  valueSuffix: "%",
  xTicks: quarterCenturyTicks(1800, 2100),
  yDomain: [0, 60],
  // Whole ten-point steps: the scale's own candidates land on 5s, which gives
  // twelve labelled gridlines for a chart whose story is a single long fall.
  yTicks: [10, 20, 30, 40, 50, 60],
  rangeAnnotations: [
    projectionRange({ x: [new Date(2025, 0, 1), new Date(2100, 0, 1)] }),
  ],
  csv,
  data,
};

const stepSeries = (newValue, values) =>
  allSeries
    .filter((s) => values.includes(s.value))
    .map((s) => ({ ...s, drawIn: s.value === newValue }));

export const incomeSharesSteps = [
  {
    ...base,
    description:
      "For two centuries, the top 10% has taken about half of all income. Under the plan, that share drops steeply after 2025.",
    series: stepSeries("top10", ["top10"]),
  },
  {
    ...base,
    description:
      "In the projection, the middle 40% barely moves. Its share edges up only slightly.",
    series: stepSeries("middle40", ["top10", "middle40"]),
  },
  {
    ...base,
    description:
      "The bottom half gains the most. <mark class=\"accent-mark\">Its share grows more than fourfold and overtakes the top 10% around 2050</mark>.",
    series: stepSeries("bottom50", ["top10", "middle40", "bottom50"]),
    annotations: [
      circleCallout({
        x: new Date(2050, 0, 1),
        y: 28,
        filled: true,
        color: colors.positive,
        label: "Bottom 50% overtakes the top 10% around 2050",
        labelPlacement: "bottom-left",
        labelXOffset: 30,
        labelYOffset: 30,
        link: { type: "swoop" },
        labelProps: { textAnchor: "end", verticalAnchor: "middle", dx: -4 },
        mobile: {
          // Closer to the smaller phone ring (2026-12-22; was 20 / 36).
          labelXOffset: 14,
          labelYOffset: 24,
          props: { label: { width: 180, truncate: false } },
        },
      }),
    ],
  },
];
