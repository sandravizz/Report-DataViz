<!-- Colophon only: FDL's imprint and a small production credit, on the
     chapter ground — the report simply ends.

     LAYOUT "D, bottom bar" (picked 2026-09-29 from five endings): one slim
     row across the full width on the HEADER's 24px margins (px-6), so the
     page closes on the same frame it opens on (and, like the header, on
     6vw below lg, the figures' and text's own margin) — imprint left, credit right,
     under a faint full-width hairline. NO LOGO: the fixed header already
     shows it right above, and a second one read as the logo twice. The
     space above is the last text block's own bottom padding (py-28 at lg).
     Below md the two lines stack, left-aligned.

     `disclosure` is an optional snippet for report-specific licensing text,
     kept out of the credit line so it stays visually secondary. -->
<script>
  import { lang, setLang, t } from "$lib/lang.svelte.js";
  let { disclosure } = $props();
</script>

<!-- No hairline (2026-09-30): the ending screen's engraved band runs right
     down to the footer, and a rule under the image read as a line cutting
     it off. -->
<!-- Below md (2026-12-21, from main): ONE run-on paragraph at 11px, the
     credits joined by commas, tight leading and padding — small print, not a
     block of its own. md and up unchanged: imprint left, credit right. -->
<footer class="bg-base-200 font-sans text-base-content">
  <div
    class="block px-[6vw] pt-3 pb-4 text-[0.6875rem] leading-snug text-base-content/70 md:flex md:flex-row md:items-baseline md:justify-between md:gap-6 md:pt-4.5 md:pb-5.5 md:leading-normal lg:px-6"
  >
    <!-- FDL's own imprint, as findevlab.org's footer gives it. -->
    <p class="inline md:block md:text-[0.8125rem] md:leading-relaxed">
      © 2026 Finance for Development Lab<span class="md:hidden">, </span><span
        class="mx-1.5 hidden text-base-content/55 md:inline">·</span
      >48 boulevard Jourdan, 75014 Paris<span class="md:hidden">, </span>
    </p>

    <!-- Production credit, deliberately the quietest line on the page: small,
         /55 from md (the lowest step that clears 4.5:1), a hairline underline
         that only turns accent on hover. -->
    <p class="inline md:block md:text-xs md:text-base-content/55">
      {t({ en: "Web development and data visualization by", fr: "Développement web et visualisation de données :" })}
      <a
        href="https://sandraviz.com"
        target="_blank"
        rel="noopener"
        class="underline decoration-base-content/30 decoration-1 underline-offset-2 hover:text-accent hover:decoration-accent"
        >Sandra Becker</a
      >
    </p>
  </div>

  {#if disclosure}
    <div class="px-[6vw] pb-6 lg:px-6 text-[10px] leading-relaxed text-base-content/55 md:text-[11px]">
      {@render disclosure()}
    </div>
  {/if}
</footer>
