/**
 * Number formatting for the report — one place, so axis labels, value labels
 * and tooltips group thousands and round the same way, and hand-written copy
 * has a rule to match. Ported from main.
 *
 * Values carry at most two decimals (38.565 → 38.57, 42.1 stays 42.1 — no
 * padded zeros). The CSVs keep their full source precision; only the display
 * rounds. Years are exempt and stay bare (2100, never 2,100): they reach the
 * plot as Dates and are formatted by chart-theme's year formatters.
 *
 * FOLLOWS THE REPORT'S LANGUAGE (2026-12-21, $lib/lang): English groups
 * thousands with a comma (4,590) and writes 40%; French groups with a narrow
 * space (4 590), uses a decimal comma (2,5) and writes 40 % with a narrow
 * no-break space. The locale is the report's, never the browser's, so the
 * report reads the same for every reader.
 */
import { lang } from "$lib/lang.svelte.js";

const grouped = {
  en: new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }),
  fr: new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 }),
};

export function formatNumber(value) {
  if (typeof value !== "number" || !Number.isFinite(value)) return value ?? "";
  return grouped[lang.v].format(value);
}

// A unit suffix in the report's language: "%" takes a narrow no-break space
// before it in French.
export function unit(suffix) {
  if (!suffix) return "";
  return lang.v === "fr" && suffix === "%" ? "\u202f%" : suffix;
}

// A 0–1 share as a rounded percent (the 100% stacked charts' axis and
// tooltip), in the report's language.
export function formatPercent(value) {
  if (typeof value !== "number" || !Number.isFinite(value)) return value ?? "";
  return `${grouped[lang.v].format(Math.round(value * 100))}${unit("%")}`;
}
