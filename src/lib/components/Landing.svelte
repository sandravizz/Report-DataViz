<script>
  import { lang, setLang, t } from "$lib/lang.svelte.js";
  import CoverEngraving from "$lib/components/CoverEngraving.svelte";

  // The scroll-down arrow is only an invitation: it fades out the moment the
  // reader starts scrolling (and back in if they return to the very top),
  // rather than riding up the screen with the cover.
  let scrolled = $state(false);
  $effect(() => {
    const onScroll = () => (scrolled = window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  });

  // The engraving fills the whole cover at every size, with the title laid
  // over it bottom-left on the dark fjord (2026-09-30). Only the framing
  // differs: a portrait phone sees a narrow slice of the wide crop, so it is
  // centred a little further left (more fjord under the text, figure still in
  // view). focusU is read once when the canvas mounts, so the {#key} below
  // remounts it when this flips.
  let wide = $state(false);
  $effect(() => {
    const mq = window.matchMedia("(min-width: 64rem)");
    const sync = () => (wide = mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  });

  // FDL's real profiles, from findevlab.org's page footer. Moved here from
  // the header (2026-12-21, as on main): the fixed header holds only the
  // Index button, so the publisher's logo and links ride on the cover and
  // scroll away with it.
  const socials = [
    {
      label: "X",
      href: "https://twitter.com/FinDevLab",
      viewBox: "0 0 24 24",
      size: "h-4 w-4",
      path: "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z",
    },
    {
      label: "YouTube",
      href: "https://www.youtube.com/channel/UCMGiUdxQUqTkl755-AB_qfA",
      viewBox: "0 0 24 24",
      size: "h-4 w-4",
      path: "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z",
    },
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/company/finance-for-development-lab/",
      viewBox: "0 0 24 24",
      size: "h-4 w-4",
      path: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
    },
    {
      label: "Bluesky",
      href: "https://bsky.app/profile/findevlab.bsky.social",
      viewBox: "0 0 24 24",
      size: "h-4 w-4",
      path: "M12 10.8c-1.087-2.114-4.046-6.053-6.798-7.995C2.566.944 1.561 1.266.902 1.565.139 1.908 0 3.08 0 3.768c0 .69.378 5.65.624 6.479.815 2.736 3.713 3.66 6.383 3.364.136-.017.275-.036.415-.056-.14.017-.279.036-.415.056-3.912.58-7.387 2.005-2.83 7.078 5.013 5.19 6.87-1.113 7.823-4.308.953 3.195 2.05 9.271 7.733 4.308 4.267-4.308 1.172-6.498-2.74-7.078a8.741 8.741 0 0 1-.415-.056c.14.02.279.039.415.056 2.67.296 5.568-.628 6.383-3.364.246-.828.624-5.79.624-6.478 0-.69-.139-1.861-.902-2.206-.659-.298-1.664-.62-4.3 1.24C16.046 4.748 13.087 8.687 12 10.8z",
    },
  ];

  // The title block waits for the engraving (2026-12-21, Sandra): the
  // byline's ink outline is there to lift it off the engraving's dark
  // fjord, and while the photo was still loading it stood on the empty
  // ground and looked odd. It fades in once the first frame is drawn.
  let engraved = $state(false);

  // LinkedIn URLs still to come from the client — href="#" until then.
  const authors = [
    { name: "Martin Kessler", href: "#" },
    { name: "Stephen Paduano", href: "#" },
  ];
</script>

<!-- Cover: the engraving fills the screen and the title block sits over it,
     bottom-left, at every size (2026-09-30; before that the title and the
     engraving sat side by side, and stacked on phones). Header is absolutely
     fixed and transparent over the cover (see Header.svelte); the logo and
     social links are this cover's own top row. -->
<!-- The engraving is drawn from the Preikestolen photo (CC0, via Wikimedia
     Commons: File:Preikestolen (Unsplash).jpg — public domain, no attribution
     needed); see CoverEngraving.svelte. Chosen over the full-bleed photo and
     three other treatments (dot field, ridgelines, diagram) on 2026-09-28. -->
<!-- `data-accent-cursor` marks this block as the one place the accent dot
     cursor replaces the system pointer. CursorDot.svelte looks for the
     attribute, so moving or removing the zone is done here, not there. -->
<!-- Sized to the *small* viewport (svh) below md — plain 100vh on iOS Safari
     is taller than what's visible, so the date and arrow ended up under the
     browser toolbar. -->
<section
  data-accent-cursor
  class="relative flex min-h-svh flex-col bg-base-200 font-sans text-base-content md:min-h-screen"
>
  <!-- The engraving starts below the header row (logo ~44px + py-3), so the
       figure's "2030" tag never runs into the Index button or the icons. The
       crop is wide — fjord on the left, cliff and figure centre-right. The
       title block comes later in the DOM, so it paints on top. The image is
       never dimmed, boxed or faded for the text: readability comes from the
       type alone (see the title below). The lens only runs with a real mouse
       (CoverEngraving gates it), so on phones and tablets the cover is still. -->
  <div class="absolute inset-x-0 top-20 bottom-0">
    {#key wide}
      <!-- THE CURVE (option C, 2026-12-21): the whole drawn shape, a slope
           rising to the right and dropping sheer at a green 2030 marker. A
           portrait phone sees a slice of it, centred on the drop so the
           marker stays in view. -->
      <CoverEngraving
        lens
        motif="curve"
        crop={{ x: 0, y: 0, w: 2000, h: 1329 }}
        focusU={wide ? 0.5 : 0.6}
        label="Line engraving of a slope that rises to the right and drops sheer at a green 2030 marker"
        fade={{ left: 0.03, top: 0.03, bottom: 0.12 }}
        onready={() => (engraved = true)}
      />
    {/key}
  </div>

  <!-- The publisher's row (from main, 2026-12-21): the FDL logo on the left,
       linking to findevlab.org, the social links on the right, just before
       the fixed header's Index button, which sits at the right end of this
       same row. The right padding reserves the button's room (its width + a
       gap: ~5rem on phones, ~7rem at lg). Same height as the header bar
       (50px, 72px at lg) so everything sits on one line. Phones show the
       icons too, a step smaller (never hide content). Ink, like the logo:
       the cover is the light engraving. -->
  <!-- ROOM FOR BOTH HEADER CONTROLS (2026-12-21): the EN | FR switch now
       sits beside the Index button ("Sommaire" in French, wider), so the
       right padding reserves both (~11rem; ~14rem at lg) — the icons ran
       under the switch. PHONES (below sm) have no width for logo, icons and
       both controls on one line: the logo keeps the bar's line, centred in
       its 50px (pt 11px), and the icons drop to a line of their own under
       it — nothing hidden. -->
  <div
    class="absolute inset-x-0 top-0 z-10 flex flex-col items-start gap-2 pt-[11px] pl-[6vw] sm:h-[50px] sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:pt-0 sm:pr-[calc(6vw+11rem)] lg:h-[4.5rem] lg:pr-[calc(1.5rem+14rem)] lg:pl-6"
  >
    <a href="https://findevlab.org" target="_blank" rel="noopener" class="shrink-0 hover:opacity-70" aria-label="Finance for Development Lab">
      <img src="/fdl-logo-black.svg" alt="FDL — Finance for Development Lab" class="h-7 w-auto lg:h-8" />
    </a>
    <div class="flex items-center gap-3 sm:gap-4">
      {#each socials as social (social.href)}
        <a
          href={social.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={social.label}
          class="text-base-content/70 hover:text-base-content"
        >
          <svg class="size-3.5 sm:size-4" viewBox={social.viewBox} fill="currentColor">
            <path d={social.path} />
          </svg>
        </a>
      {/each}
    </div>
  </div>

  <div
    class="relative flex flex-1 flex-col px-5 pt-24 pb-6 transition-opacity duration-500 sm:px-10 md:pb-8 md:pl-[6vw] lg:pb-10 {engraved
      ? 'opacity-100'
      : 'opacity-0'}"
  >
    <div class="flex max-w-xl flex-1 flex-col justify-start">
      <!-- Sized against vh as well as vw so the cover always fits one screen.
           The block sits TOP-LEFT (2026-12-21, with the curve), on the empty
           paper above the slope, and the image itself is left untouched:
             · the title is a small ACCENT PLATE (green since 2026-12-21) — white on accent bars, one per
               line (box-decoration-clone), in Kapra Regular, the same language
               as the 2030 tag. White on the accent is ~3.9:1, which passes for
               large type only, so only the title goes on the accent;
             · the byline is plain ink. It used to be white with an ink outline
               to stand on the photo's dark fjord; on bare paper it needs
               neither. The authors carry the accent rule always. -->
      <h1
        class="font-display text-[clamp(1.6rem,min(7.5vw,5svh),2.25rem)] leading-[1.45] font-normal text-balance lg:text-[clamp(1.75rem,min(2.6vw,5vh),2.5rem)]"
      >
        <span
          class="box-decoration-clone bg-accent px-[0.3em] pt-[0.12em] pb-[0.06em] text-accent-content"
          >{t({ en: "IDA 2030: Cliff or no cliff?", fr: "IDA 2030 : falaise ou pas ?" })}</span
        >
      </h1>
      <div class="text-base-content">
        <!-- nowrap per name so a surname never wraps alone. -->
        <p class="mt-4 text-base sm:text-lg md:mt-5 md:text-xl">
          {#each authors as author, i (author.name)}
            <a
              href={author.href}
              class="link-hover font-medium whitespace-nowrap underline decoration-accent decoration-2 underline-offset-[6px]"
              >{author.name}</a
            >{i < authors.length - 1 ? ", " : ""}
          {/each}
        </p>
        <p class="mt-1 text-base sm:text-lg md:mt-2 md:text-xl">
          <a
            href="https://findevlab.org"
            target="_blank"
            rel="noopener"
            class="link-hover underline-offset-4">Finance for Development Lab</a
          >
        </p>
        <!-- Publication date, confirmed 2026-09-30. -->
        <p class="mt-1 text-sm text-base-content/65 sm:text-base md:mt-2">
          {t({ en: "October 16, 2026 | Report", fr: "16 octobre 2026 | Rapport" })}
        </p>
      </div>
    </div>

    <a
      href="#charts"
      aria-label={t({ en: "Scroll to content", fr: "Aller au contenu" })}
      class="mt-6 self-start text-base-content/70 transition-opacity duration-300 hover:text-base-content md:mt-8 {scrolled
        ? 'pointer-events-none opacity-0'
        : 'opacity-100'}"
    >
      <svg
        class="h-7 w-7 md:h-8 md:w-8"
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
