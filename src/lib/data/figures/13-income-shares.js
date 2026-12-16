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
  subtitle: "Global Income Shares in Post-Tax Income, 1800–2100",
  source: "Sources & series: gjp.wid.world (F13)",
  sourceUrl: "https://gjp.wid.world",
  kind: "line",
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
    number: "Figure 13a",
    title: "The Top 10% Share Has Swung Widely, and Is Set to Shrink",
    description:
      "The world's top 10% has held 50–59% of post-tax income since 1800. Under the <mark class=\"accent-mark\">Global Justice Platform's projections, that share falls sharply after 2025</mark>, from 52% in 2025 to 18% in 2100.",
    series: stepSeries("top10", ["top10"]),
  },
  {
    ...base,
    number: "Figure 13b",
    title: "The Middle 40% Holds Roughly Steady",
    description:
      "The middle 40%'s share has stayed in a narrower band, 32–45%, over the same two centuries. <mark class=\"accent-mark\">It's projected to rise only modestly, from 40% today to 44%</mark> by 2100.",
    series: stepSeries("middle40", ["top10", "middle40"]),
  },
  {
    ...base,
    number: "Figure 13c",
    title: "The Bottom 50% Overtakes the Top 10% Around 2050",
    description:
      "The bottom 50%'s share, squeezed to as little as 6% in the 1970s, <mark class=\"accent-mark\">is projected to grow more than fourfold from 8% in 2025 to 38% in 2100</mark>, overtaking the shrinking top 10% around 2050.",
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
          labelXOffset: 20,
          labelYOffset: 36,
          props: { label: { width: 180, truncate: false } },
        },
      }),
    ],
  },
];
