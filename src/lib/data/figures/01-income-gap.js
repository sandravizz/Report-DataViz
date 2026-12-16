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
    "The Global Justice Platform aims to combine equality & prosperity for all countries with planetary habitability (global warming below 2°C). In 2025, per capita monthly gross national incomes range from 290 Euros in Sub-Saharan Africa to 4,590 Euros in North America/Oceania. <mark class=\"accent-mark\">Incomes are projected to reach 5,000 Euros in all countries by 2100</mark>.",
  source:
    "Sources & series: gjp.wid.world (F1)",
  sourceUrl: "https://gjp.wid.world",
  number: "Figure 1",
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
