// Scrolly-steps variant of the overlapping-area figure (same recipe as the
// IEA report's figure 2 experiment): the two IDA shares enter the story one
// per step. Each step is a full figure object (own number/title/description);
// ScrollySection crossfades between them like any other chart sequence, and
// the `drawIn` flag makes AreaChartPanelOverlap wipe the new line and its
// area wash in left-to-right when the step becomes active. No difference
// band — the reveal itself is the emphasis. Derived from 05 so data,
// callouts and styling stay in sync.
import idaLoansArea, {
  disbursementsCallout,
  grantsCallout,
} from "./05-ida-loans-area.js";

// End labels stripped in favor of the swatch legend below the plot, which
// grows with the steps.
const allSeries = idaLoansArea.series.map(({ endLabel, endLabelColor, ...s }) => s);
const legendItem = (s) => ({ label: s.key, color: s.color });

// Shared scaffold: only the visible series, callouts and the step's own
// title/description change while scrolling.
// AUTOPLAY (Sandra, 2026-12-21, from main): the steps play on a timer once
// the figure is pinned, with a play/pause/replay button, instead of
// switching with the scroll — see ScrollySection.svelte. The page numbers
// both steps as one figure. `textDelay`: each step's text waits for the
// area wipe and its callouts (~1.8s, AreaChartPanelOverlap) before it fades
// in under the step before (DescriptionColumn).
const base = {
  ...idaLoansArea,
  autoplay: true,
  textDelay: 1900,
};

// Each step keeps every series introduced so far and flags only the newest
// one `drawIn`. Background context (the muted teal disbursements band) comes
// first, the camel grants story lands on top of it.
export const idaLoansAreaSteps = [
  {
    ...base,
    number: "Figure 4a",
    title: "IDA Loans Back at 40% of All Disbursements",
    description:
      "IDA loans returned to 40% of all disbursements received by eligible countries in 2024 — confirming IDA as their single largest source of concessional finance.",
    fr: {
      ...idaLoansArea.fr,
      title: "Les prêts de l'IDA de nouveau à 40 % de tous les décaissements",
      description:
        "En 2024, les prêts de l'IDA sont revenus à 40 % de l'ensemble des décaissements reçus par les pays éligibles, ce qui confirme l'IDA comme leur première source de financement concessionnel.",
    },
    series: allSeries
      .filter((s) => s.value === "disbursements")
      .map((s) => ({ ...s, drawIn: true })),
    annotations: [disbursementsCallout],
    legendItems: allSeries.filter((s) => s.value === "disbursements").map(legendItem),
  },
  {
    ...base,
    number: "Figure 4b",
    title: "IDA Grants Reach a Fifth of All Grants Received",
    description:
      "IDA grants more than doubled their share of all grants received by eligible countries — from ~10% in 2018 to ~22% in 2022 — catching up with the loans' share of disbursements.",
    fr: {
      ...idaLoansArea.fr,
      title: "Les dons de l'IDA atteignent un cinquième de tous les dons reçus",
      description:
        "La part de l'IDA dans les dons reçus par les pays éligibles a plus que doublé, d'environ 10 % en 2018 à environ 22 % en 2022, rattrapant la part de ses prêts dans les décaissements.",
    },
    series: allSeries.map((s) => ({ ...s, drawIn: s.value === "grants" })),
    annotations: [grantsCallout, disbursementsCallout],
    legendItems: allSeries.map(legendItem),
  },
];
