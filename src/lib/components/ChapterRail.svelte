<script>
  // THE PLACE LINE (from paris-demo, 2026-11-14; on main since 2026-12-16):
  // one line at the left of the header bar, desktop only (lg+), naming where the
  // reader is: the current chapter, and › the current sub-chapter when it
  // has a title. Each name jumps to its own start. No figure in it (the
  // figure names itself right below) and no list: the Index sheet lists
  // everything. It replaces the old left-hand chapter rail, whose scroll
  // logic it keeps; the file keeps the rail's name.
  //
  // Ink only, never an accent: the current sub-chapter at /85, the chapter
  // at /65, full ink on hover.
  //
  // `sections` is the chapter list from +page.svelte:
  // `{ id, title, subchapters: [{ id, title, charts, allCharts }] }`.
  let { sections = [] } = $props();

  // Every sub-chapter, flattened, with the index of its chapter.
  const subs = $derived(
    sections.flatMap((section, i) => section.subchapters.map((sub) => ({ id: sub.id, chapter: i })))
  );

  let activeSubId = $state(null);
  const chapterIndex = $derived(subs.find((s) => s.id === activeSubId)?.chapter ?? 0);
  const chapter = $derived(sections[chapterIndex]);

  let showRail = $state(false);
  let nav = $state(null);

  // Everything the line shows is derived from one scroll tick of live
  // getBoundingClientRect() reads — nothing cached, so nothing goes stale.
  $effect(() => {
    const firstEl = document.getElementById(sections[0]?.id);
    // The rail leaves where the report's content ends: the closing screen
    // ([data-report-end], +page.svelte) when there is one, else the footer.
    const footerEl = document.querySelector("[data-report-end]") ?? document.querySelector("footer");
    // Each sub-chapter's whole text block (the heading's data-surface
    // ancestor), not the heading: the block's top is where the reader
    // leaves the previous figure run and enters this sub-chapter.
    const subBlocks = subs.map((s) => {
      const heading = document.getElementById(s.id);
      return { id: s.id, el: heading?.closest("[data-surface]") ?? heading };
    });
    if (!firstEl || !footerEl) return;

    function update() {
      const mid = window.innerHeight / 2;

      // Shown only while the reader is IN the report, and both edges are
      // live, so scrolling back brings it back.
      // In: once chapter 1's top has climbed to 40% of the screen height.
      // (Mid-screen read as too soon, a quarter as a little too late.)
      // Out: the MIRROR of in (2026-09-30) — once the ending screen's top
      // has climbed to 60% of the screen height, i.e. the ending fills the
      // bottom 40%, just as the report fills the bottom 60% when the rail
      // arrives. Scrolling back up past that line brings it back, the way
      // scrolling up to the cover takes it away. (It used to leave the
      // moment the ending's top edge entered the window, earlier than the
      // cover's rule, so the two ends did not match.)
      const pastLanding = firstEl.getBoundingClientRect().top <= window.innerHeight * 0.4;
      const beforeFooter = footerEl.getBoundingClientRect().top > window.innerHeight * 0.6;
      // Off while a dark chapter opener (+page.svelte) runs behind the rail
      // (2026-10-27): it goes as the next chapter's band rises into it and
      // comes back once the band has scrolled up past it, i.e. once the
      // reader is into the new chapter's intro text — never half over the
      // dark. Tested against the rail's own box (laid out even while
      // hidden), so a band elsewhere on the screen leaves it alone.
      const railBox = nav?.getBoundingClientRect();
      const overOpener =
        !!railBox &&
        Array.from(document.querySelectorAll("[data-chapter-opener]")).some((el) => {
          const rect = el.getBoundingClientRect();
          return rect.top < railBox.bottom && rect.bottom > railBox.top;
        });
      showRail = pastLanding && beforeFooter && !overOpener;

      const overChart = Array.from(document.querySelectorAll("[data-scrolly]")).some((el) => {
        const rect = el.getBoundingClientRect();
        return rect.top <= mid && rect.bottom >= mid;
      });

      // The anchor NEAREST the viewport top is the figure on screen: each
      // anchor sits where its step is exactly centred, and ScrollySection
      // switches charts by rounding progress — the same rule.
      let anchor = null;
      if (overChart) {
        let nearest = Infinity;
        for (const el of document.querySelectorAll("[data-chart-anchor]")) {
          const distance = Math.abs(el.getBoundingClientRect().top);
          if (distance < nearest) {
            nearest = distance;
            anchor = el;
          }
        }
      }

      // Current sub-chapter. While a figure is pinned it is the figure's
      // owner (its anchor id minus the step), whichever direction the reader
      // came from. Between figures, the last sub-chapter whose text block
      // has crossed the midline.
      if (anchor) {
        activeSubId = anchor.id.replace(/-chart-\d+$/, "");
      } else {
        let id = subBlocks[0]?.id ?? null;
        for (const b of subBlocks) {
          if (b.el && b.el.getBoundingClientRect().top <= mid) id = b.id;
        }
        activeSubId = id;
      }
    }

    let ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        update();
        ticking = false;
      });
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", update);
    update();

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", update);
    };
  });

  // Chapters, sub-chapter headings and figure anchors alike.
  function jumpToId(id) {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

</script>

<!-- THE PLACE LINE (see the top of the script). `inert` takes it out of the
     tab order and the accessibility tree while it is hidden; opacity alone
     does neither. On the LEFT of the header bar, on its 24px margin (left-6),
     with the Index button at the right end (2026-12-17); the max-width keeps
     it clear of the button. As tall as the header bar (4.5rem), so the words
     sit on the button's line. PHONES AND TABLETS TOO (2026-12-21, Sandra:
     the Index button sat alone in the bar): in the 50px bar on the 6vw
     margin, text-xs, kept clear of the Index button. Above the header
     (z-20), under the Index sheet. -->
<nav
  bind:this={nav}
  class="fixed top-0 left-[6vw] z-30 flex h-[3.125rem] max-w-[calc(88vw-5.5rem)] items-center gap-2 font-sans text-xs transition-opacity duration-200 lg:left-6 lg:h-[4.5rem] lg:max-w-[calc(100vw-9rem)] lg:text-sm {showRail
    ? 'opacity-100'
    : 'pointer-events-none opacity-0'}"
  aria-label="Where you are in the report"
  aria-hidden={!showRail}
  inert={!showRail}
>
  {#if chapter}
    {@const number = chapter.num ?? chapterIndex + 1}
    {@const subIndex = chapter.subchapters.findIndex((sub) => sub.id === activeSubId)}
    <button
      type="button"
      onclick={() => jumpToId(chapter.id)}
      class="cursor-pointer truncate text-base-content/65 transition-colors duration-200 hover:text-base-content"
    >
      <span class="tabular-nums">{number}</span>&nbsp; {chapter.title}
    </button>
    <!-- An untitled sub-chapter (all of them on the Global Justice report)
         leaves the line at the chapter alone. -->
    {#if subIndex >= 0 && chapter.subchapters[subIndex].title}
      <span class="text-base-content/40" aria-hidden="true">›</span>
      <button
        type="button"
        onclick={() => jumpToId(chapter.subchapters[subIndex].id)}
        aria-current="true"
        class="cursor-pointer truncate text-base-content/85 transition-colors duration-200 hover:text-base-content"
      >
        <span class="tabular-nums">{number}.{subIndex + 1}</span>&nbsp; {chapter.subchapters[subIndex].title}
      </button>
    {/if}
  {/if}
</nav>
