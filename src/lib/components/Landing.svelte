<script>
  // Optional extra content rendered below the hero (e.g. an abstract block).
  let { children } = $props();

  // The scroll-down arrow is only an invitation: it fades out the moment the
  // reader starts scrolling (and back in at the very top), rather than
  // riding up the screen with the cover (paris-demo, ported 2026-12-16).
  let scrolled = $state(false);
  $effect(() => {
    const onScroll = () => (scrolled = window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  });

  // The Global Justice Project's social links, moved here from the header
  // (2026-12-16): the header is now fixed and holds only the Index button,
  // so the publisher's logo and links ride on the cover and scroll away
  // with it, as the old absolute header did.
  const socials = [
    {
      label: "Bluesky",
      href: "https://bsky.app/profile/wid.world",
      viewBox: "0 0 640 640",
      size: "h-4 w-4",
      path: "M439.8 358.7C436.5 358.3 433.1 357.9 429.8 357.4C433.2 357.8 436.5 358.3 439.8 358.7zM320 291.1C293.9 240.4 222.9 145.9 156.9 99.3C93.6 54.6 69.5 62.3 53.6 69.5C35.3 77.8 32 105.9 32 122.4C32 138.9 41.1 258 47 277.9C66.5 343.6 136.1 365.8 200.2 358.6C203.5 358.1 206.8 357.7 210.2 357.2C206.9 357.7 203.6 358.2 200.2 358.6C106.3 372.6 22.9 406.8 132.3 528.5C252.6 653.1 297.1 501.8 320 425.1C342.9 501.8 369.2 647.6 505.6 528.5C608 425.1 533.7 372.5 439.8 358.6C436.5 358.2 433.1 357.8 429.8 357.3C433.2 357.7 436.5 358.2 439.8 358.6C503.9 365.7 573.4 343.5 593 277.9C598.9 258 608 139 608 122.4C608 105.8 604.7 77.7 586.4 69.5C570.6 62.4 546.4 54.6 483.2 99.3C417.1 145.9 346.1 240.4 320 291.1z",
    },
    {
      label: "Instagram",
      href: "https://www.instagram.com/world_inequality_lab/",
      viewBox: "0 0 640 640",
      size: "h-4 w-4",
      path: "M320.3 205C256.8 204.8 205.2 256.2 205 319.7C204.8 383.2 256.2 434.8 319.7 435C383.2 435.2 434.8 383.8 435 320.3C435.2 256.8 383.8 205.2 320.3 205zM319.7 245.4C360.9 245.2 394.4 278.5 394.6 319.7C394.8 360.9 361.5 394.4 320.3 394.6C279.1 394.8 245.6 361.5 245.4 320.3C245.2 279.1 278.5 245.6 319.7 245.4zM413.1 200.3C413.1 185.5 425.1 173.5 439.9 173.5C454.7 173.5 466.7 185.5 466.7 200.3C466.7 215.1 454.7 227.1 439.9 227.1C425.1 227.1 413.1 215.1 413.1 200.3zM542.8 227.5C541.1 191.6 532.9 159.8 506.6 133.6C480.4 107.4 448.6 99.2 412.7 97.4C375.7 95.3 264.8 95.3 227.8 97.4C192 99.1 160.2 107.3 133.9 133.5C107.6 159.7 99.5 191.5 97.7 227.4C95.6 264.4 95.6 375.3 97.7 412.3C99.4 448.2 107.6 480 133.9 506.2C160.2 532.4 191.9 540.6 227.8 542.4C264.8 544.5 375.7 544.5 412.7 542.4C448.6 540.7 480.4 532.5 506.6 506.2C532.8 480 541 448.2 542.8 412.3C544.9 375.3 544.9 264.5 542.8 227.5zM495 452C487.2 471.6 472.1 486.7 452.4 494.6C422.9 506.3 352.9 503.6 320.3 503.6C287.7 503.6 217.6 506.2 188.2 494.6C168.6 486.8 153.5 471.7 145.6 452C133.9 422.5 136.6 352.5 136.6 319.9C136.6 287.3 134 217.2 145.6 187.8C153.4 168.2 168.5 153.1 188.2 145.2C217.7 133.5 287.7 136.2 320.3 136.2C352.9 136.2 423 133.6 452.4 145.2C472 153 487.1 168.1 495 187.8C506.7 217.3 504 287.3 504 319.9C504 352.5 506.7 422.6 495 452z",
    },
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/company/28614308/",
      viewBox: "0 0 640 640",
      size: "h-4 w-4",
      path: "M512 96L127.9 96C110.3 96 96 110.5 96 128.3L96 511.7C96 529.5 110.3 544 127.9 544L512 544C529.6 544 544 529.5 544 511.7L544 128.3C544 110.5 529.6 96 512 96zM231.4 480L165 480L165 266.2L231.5 266.2L231.5 480L231.4 480zM198.2 160C219.5 160 236.7 177.2 236.7 198.5C236.7 219.8 219.5 237 198.2 237C176.9 237 159.7 219.8 159.7 198.5C159.7 177.2 176.9 160 198.2 160zM480.3 480L413.9 480L413.9 376C413.9 351.2 413.4 319.3 379.4 319.3C344.8 319.3 339.5 346.3 339.5 374.2L339.5 480L273.1 480L273.1 266.2L336.8 266.2L336.8 295.4L337.7 295.4C346.6 278.6 368.3 260.9 400.6 260.9C467.8 260.9 480.3 305.2 480.3 362.8L480.3 480z",
    },
    {
      label: "YouTube",
      href: "https://www.youtube.com/channel/UCARvviXwbZMoI31TjyZ14zw",
      viewBox: "0 0 640 640",
      size: "h-4 w-4",
      path: "M581.7 188.1C575.5 164.4 556.9 145.8 533.4 139.5C490.9 128 320.1 128 320.1 128C320.1 128 149.3 128 106.7 139.5C83.2 145.8 64.7 164.4 58.4 188.1C47 231 47 320.4 47 320.4C47 320.4 47 409.8 58.4 452.7C64.7 476.3 83.2 494.2 106.7 500.5C149.3 512 320.1 512 320.1 512C320.1 512 490.9 512 533.5 500.5C557 494.2 575.5 476.3 581.8 452.7C593.2 409.8 593.2 320.4 593.2 320.4C593.2 320.4 593.2 231 581.8 188.1zM264.2 401.6L264.2 239.2L406.9 320.4L264.2 401.6z",
    },
  ];

</script>

<!-- Full-bleed hero (same treatment as the IW, FDL and IEA reports): the cover
     photo as background with the title block overlaid and centred.
     Header.svelte is FIXED (since 2026-12-16) and lies transparently on this
     photo until the cover has scrolled out from under it. -->
<!-- Cover: a crowd walking out through a station passage, in black and white
     (CC0, via Wikimedia Commons: File:Train station crowd in black and white
     (Unsplash).jpg — public domain dedication, no attribution required). The
     Global Justice Report has no cover photograph of its own; this one was
     chosen because the report is finally about people rather than aggregates —
     who works how many hours, who holds which share — and the monochrome keeps
     it from reading as any single country's story. -->
<!-- `data-accent-cursor` marks this block as the one place the accent dot
     cursor replaces the system pointer. CursorDot.svelte looks for the
     attribute, so moving or removing the zone is done here, not there. -->
<!-- ONE SCREEN at every size; sized to the *small* viewport (svh) below md,
     since plain 100vh on iOS Safari is taller than what's visible. -->
<section data-accent-cursor class="relative flex min-h-svh flex-col font-sans md:min-h-screen">
  <img
    src="/cover.jpg"
    alt="A crowd of people walking through a railway station passage, photographed in black and white"
    class="absolute inset-0 h-full w-full object-cover"
  />
  <!-- Scrim: unusually, this one is heaviest in the MIDDLE rather than at the
       ends. The photo's bright tunnel wall runs right across the band where the
       title sits, while the foreground figures at the bottom are already dark —
       so the gradient goes 50% under the header, 55% behind the title block,
       and 65% at the foot to settle the meta lines.
       DEEPER AT THE FOOT (Sandra, 2026-12-22, option C of the cover
       comparison): 55% holds to 45% of the height, then the gradient runs to
       85% at the bottom, so the legs and a shadow on light shorts in the
       middle of the frame sink into the dark instead of drawing the eye. A
       global contrast/brightness filter was tried first and only flattened
       the whole photo. -->
  <div class="absolute inset-0 bg-linear-to-b from-black/50 via-black/55 via-45% to-black/85"></div>

  <!-- The publisher's row (Sandra, 2026-12-17: logo LEFT, as main's header
       had it): the logo linking to the source report on the left, the social
       links on the right, just before the fixed header's Index button —
       which sits at the right end of this same row. The right padding
       reserves the button's room (its width + a gap: ~5rem on phones, ~7rem
       at lg). Same row height as the header's bar (50px, 72px at lg) so
       everything sits on one line. Shown on phones too (never hide
       content), the icons a step smaller. -->
  <div class="absolute inset-x-0 top-0 z-10 flex h-[50px] items-center justify-between gap-3 pr-[calc(6vw+5rem)] pl-[6vw] text-white lg:h-[4.5rem] lg:pr-[calc(1.5rem+7rem)] lg:pl-6">
    <a
      href="https://globaljusticeproject.wid.world/insight/summary/"
      class="shrink-0 hover:opacity-70"
      aria-label="Global Justice Project — source report"
    >
      <img src="/gjp-logo-accent.svg" alt="Global Justice Project" class="h-8 w-auto lg:h-11" />
    </a>
    <div class="flex items-center gap-3 sm:gap-4">
      {#each socials as social (social.href)}
        <a
          href={social.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={social.label}
          class="text-accent/80 hover:text-accent"
        >
          <!-- 16px, 18px from sm (2026-12-22, a touch larger; was 14 / 16). -->
          <svg class="size-4 sm:size-[1.125rem]" viewBox={social.viewBox} fill="currentColor">
            <path d={social.path} />
          </svg>
        </a>
      {/each}
    </div>
  </div>

  <div
    class="relative flex flex-1 flex-col items-center px-6 pt-20 pb-8 text-white sm:px-10"
  >
    <div class="flex flex-1 flex-col items-center justify-center text-center">
      <h1
        class="max-w-4xl font-display text-4xl leading-tight font-bold text-balance sm:text-6xl lg:text-7xl"
      >
        The Global Justice Report
      </h1>
      <p class="mt-4 max-w-2xl text-lg text-white/90 sm:text-xl">
        A Plan for Equality &amp; Prosperity Within Planetary Boundaries
      </p>
      <!-- The two credit lines carry a deliberate hierarchy: the design credit
           below is the one this page exists to make, so it takes the larger
           size and this one steps down to secondary. -->
      <p class="mt-6 text-sm text-white/75 sm:text-base">
        Content &amp; data:
        <a
          href="https://gjp.wid.world"
          target="_blank"
          rel="noopener"
          class="link-hover decoration-accent decoration-3 underline-offset-1">WID</a
        > (2026)
      </p>
      <!-- White text, green rule, underlined always rather than on hover. `decoration-*`
           is what keeps the rule green while the text stays white — colouring
           the text would drag the underline with it, since the rule paints in
           `currentColor` by default. -->
      <p class="mt-2 text-lg text-white sm:text-xl">
        Interactive design study ·
        <a
          href="https://www.sandraviz.com/"
          target="_blank"
          rel="noopener"
          class="underline decoration-accent decoration-3 underline-offset-1">SandraViz</a
        >
      </p>
    </div>

    <!-- Extra content at the bottom of the hero; expanding it grows the hero
         downward. -->
    {#if children}
      <div class="w-full max-w-3xl">
        {@render children()}
      </div>
    {/if}

    <a
      href="#charts"
      aria-label="Scroll to content"
      class="mt-8 text-accent/80 transition-opacity duration-300 hover:text-accent {scrolled
        ? 'pointer-events-none opacity-0'
        : 'opacity-100'}"
    >
      <svg
        class="h-8 w-8"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
      >
        <path stroke-linecap="round" stroke-linejoin="round" d="m5 9 7 7 7-7" />
      </svg>
    </a>
  </div>
</section>
