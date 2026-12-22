<!-- Colophon only (ported from paris-demo, 2026-12-16): one slim row across
     the full width on the HEADER's margins, holding the content credit, so
     the page closes on the same frame it opens on. The production credit
     ("Web development and data visualization by Sandra Becker") was removed
     at every size on 2026-12-22 (Sandra). It replaces the full-screen pitch block this report used to end on;
     the ending screen above it (+page.svelte) now carries the report's title
     and the two closing buttons. NO LOGO: the cover already shows it.
     At every size one run-on line, the two credits joined by a middle dot
     (centred since 2026-12-22, see below); on a phone it wraps to two.

     It lies on the ending screen's photo (white type, the photo's scrim
     keeps it legible), so it has no ground of its own. -->
<!-- CENTRED (Sandra, 2026-12-22, option C of the credit-line comparison):
     alone on the left it read as lost. One quiet line in the middle of the
     bottom edge, under both columns of the ending screen: 11px, 12px from md,
     white at 70%. -->
<footer class="relative font-sans text-white/70">
  <div class="px-[6vw] pt-3 pb-4 text-center text-[0.6875rem] leading-snug md:pt-4.5 md:pb-5.5 md:text-xs lg:px-6">
    <!-- Whose content and data this is, and the cover photo's licence. -->
    <p>
      Content &amp; data ©
      <a
        href="https://globaljusticeproject.wid.world/insight/summary/"
        target="_blank"
        rel="noopener"
        class="underline decoration-white/50 decoration-1 underline-offset-2 hover:decoration-accent"
        >Global Justice Project, World Inequality Lab</a
      ><span class="mx-1.5">·</span>Cover photo CC0, via Wikimedia Commons
    </p>
  </div>
</footer>
