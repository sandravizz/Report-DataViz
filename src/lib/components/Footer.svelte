<!-- Colophon only (ported from paris-demo, 2026-12-16): one slim row across
     the full width on the HEADER's margins — the content credit left, the
     production credit right — so the page closes on the same frame it opens
     on. It replaces the full-screen pitch block this report used to end on;
     the ending screen above it (+page.svelte) now carries the report's title
     and the two closing buttons. NO LOGO: the cover already shows it.
     Below md the two lines stack, left-aligned.

     It lies on the ending screen's photo (white type, the photo's scrim
     keeps it legible), so it has no ground of its own. -->
<footer class="relative font-sans text-white">
  <div
    class="flex flex-col gap-1.5 px-[6vw] pt-4.5 pb-5.5 md:flex-row md:items-baseline md:justify-between md:gap-6 lg:px-6"
  >
    <!-- Whose content and data this is, and the cover photo's licence. -->
    <p class="text-[0.8125rem] leading-relaxed">
      Content &amp; data ©
      <a
        href="https://globaljusticeproject.wid.world/insight/summary/"
        target="_blank"
        rel="noopener"
        class="underline decoration-white/50 decoration-1 underline-offset-2 hover:decoration-accent"
        >Global Justice Project, World Inequality Lab</a
      ><span class="mx-1.5 hidden md:inline">·</span><br class="md:hidden" />Cover photo CC0, via Wikimedia Commons
    </p>

    <!-- Production credit, deliberately the quietest line on the page: small,
         with a hairline underline that only turns accent on hover. -->
    <p class="text-xs">
      Web development and data visualization<br class="md:hidden" />
      by
      <a
        href="https://www.sandraviz.com/"
        target="_blank"
        rel="noopener"
        class="underline decoration-white/50 decoration-1 underline-offset-2 hover:text-accent hover:decoration-accent"
        >Sandra Becker</a
      >
    </p>
  </div>
</footer>
