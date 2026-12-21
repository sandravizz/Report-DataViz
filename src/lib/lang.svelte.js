// THE REPORT'S LANGUAGE (findevlab only, 2026-12-21, for Sandra's demo):
// English or French, switched by the EN | FR control in the header. One
// reactive value the whole page reads; figures, sections and UI strings pick
// their text from it (see localize below and `fr` on each figure file).
//
// FRENCH BY DEFAULT (Sandra, 2026-12-21): the server renders French, and
// English is the switch or the address ?lang=en (shareable as a link). The
// address is read in +page.svelte's onMount, AFTER hydration: switching
// before hydration would leave the server's text in place.
export const DEFAULT_LANG = "fr";
export const lang = $state({ v: DEFAULT_LANG });

export function setLang(v) {
  lang.v = v === "fr" ? "fr" : "en";
  if (typeof window === "undefined") return;
  document.documentElement.lang = lang.v;
  const url = new URL(window.location.href);
  if (lang.v === DEFAULT_LANG) url.searchParams.delete("lang");
  else url.searchParams.set("lang", lang.v);
  history.replaceState(history.state, "", url);
}

// A UI string: { en, fr } → the current language's text.
export function t(s) {
  return typeof s === "string" ? s : (s?.[lang.v] ?? s?.en ?? "");
}

// A FIGURE in the current language. A figure file carries its English text
// in place and a `fr` overlay with the French: title, subtitle, description,
// source, tooltipHeaderFormat as plain overrides; `names` maps an English
// series key (or end label, or legend label) to its French name; `labels`
// maps an English annotation label to its French one. A composite figure's
// panels are localized the same way. English returns the figure untouched.
const FIELDS = ["title", "subtitle", "subtitleMobile", "description", "source", "tooltipHeaderFormat"];
export function localize(fig, v = lang.v) {
  if (v !== "fr" || !fig) return fig;
  const fr = fig.fr ?? {};
  const out = { ...fig };
  for (const f of FIELDS) if (fr[f] !== undefined) out[f] = fr[f];
  const name = (s) => fr.names?.[s] ?? s;
  const label = (s) => fr.labels?.[s] ?? s;
  if (fig.series)
    out.series = fig.series.map((s) => ({
      ...s,
      key: name(s.key),
      ...(s.endLabel ? { endLabel: name(s.endLabel) } : {}),
    }));
  if (fig.legendItems) out.legendItems = fig.legendItems.map((l) => ({ ...l, label: name(l.label) }));
  const relabel = (list) => list?.map((a) => (a.label ? { ...a, label: label(a.label) } : a));
  if (fig.annotations) out.annotations = relabel(fig.annotations);
  if (fig.rangeAnnotations) out.rangeAnnotations = relabel(fig.rangeAnnotations);
  if (fig.panels) out.panels = fig.panels.map((p) => localize(p, v));
  return out;
}
