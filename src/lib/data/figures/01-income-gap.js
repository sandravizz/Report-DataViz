import { colors } from "$lib/colors";
import { parseFigureCsv } from "./parse-csv.js";
import csv from "./csv/01-income-gap.csv?raw";

// Bar colours by region: the two extremes in `negative`, the world average in
// `middle`, the 2100 goal in `positive`, every other region in `quiet`.
const barColor = {
  "Sub-Saharan Africa": colors.negative,
  "North America/Oceania": colors.negative,
  World: colors.middle,
  "All Countries in 2100": colors.positive,
};

export default {
  title: "Large Gaps in Average Monthly Income Between Regions",
  subtitle: "Monthly Gross National Disposable Income, 2025 Euros PPP",
  description:
    "Today, the richest region earns more than fifteen times what the poorest does. <mark class=\"accent-mark\">By 2100, the Platform brings every country to the same level</mark>, above where North America stands now, while keeping warming below 2°C.",
  source:
    "Sources & series: gjp.wid.world (F1)",
  sourceUrl: "https://gjp.wid.world",
  kind: "bar-horizontal",
  xKey: "region",
  yKey: "eurPerMonth",
  valuePrefix: "€",
  csv,
  data: parseFigureCsv(csv).map((row) => ({
    ...row,
    color: barColor[row.region] ?? colors.quiet,
  })),
};
