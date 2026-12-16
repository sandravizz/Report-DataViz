<script>
  import DescriptionColumn from "./DescriptionColumn.svelte";
  import ChartDisplay from "./ChartDisplay.svelte";

  // sectionId is the owning sub-chapter's id: it namespaces the per-chart
  // scroll anchors below so ChapterRail can link to an individual figure.
  // chapterId is the chapter above it, which the rail reads to tell which
  // chapter a pinned figure belongs to. Without sub-chapters the two are the
  // same, hence the fallback.
  // anchorOffset shifts the anchor numbering for a figure run that continues
  // a sub-chapter after a heading-less passage (see `passages` in
  // +page.svelte), so the sub-chapter's anchors stay -chart-0, -1, -2… in
  // reading order across all its runs.
  let { pairs, sectionId = "", chapterId = sectionId, anchorOffset = 0 } = $props();

  // Pinned-scroll budget, in vh. The figure sticks for (height - 100vh), and
  // one step goes active every STEP_VH of that.
  //
  // HOLD_VH is extra scroll spent on the LAST step after it has gone active.
  // activeIndex rounds, so a step's boundary sits midway between anchors: an
  // interior step gets a full STEP_VH of dwell, but the first and last get
  // half of one. Half a step is not enough for the last step to be read and
  // for whatever it animates to finish — the reader scrolls a little to start
  // it and is already leaving the figure. The hold gives the final step
  // slightly more dwell than an interior one. The first step needs no such
  // padding: it arrives with the section. Single-figure sections have no
  // mid-pin step at all and keep their original height.
  const STEP_VH = 80;
  const BASE_VH = 140;
  const HOLD_VH = 60;
  // A section's LAST figure can ask for a longer hold (`pair.holdVh`): the
  // métro morph (Figure 6) plays through it, so it needs the room. A figure
  // ALONE in its section gets no hold unless it asks for one (the morph
  // study, Figure 7, 2026-11-10).
  let holdVh = $derived(
    pairs.length > 1 ? (pairs[pairs.length - 1].holdVh ?? HOLD_VH) : (pairs[0]?.holdVh ?? 0)
  );
  let heightVh = $derived((pairs.length - 1) * STEP_VH + BASE_VH + holdVh);

  let containerEl;

  let scrollY = $state(0);
  let vh = $state(800);
  let containerTop = $state(0);
  let containerHeight = $state(0);

  function measure() {
    if (!containerEl) return;
    containerTop = containerEl.getBoundingClientRect().top + window.scrollY;
    containerHeight = containerEl.offsetHeight;
  }

  $effect(() => {
    vh = window.innerHeight;
    measure();
    scrollY = window.scrollY;

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        scrollY = window.scrollY;
        ticking = false;
      });
    };
    const onResize = () => {
      vh = window.innerHeight;
      measure();
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  });

  // Steps are spread over the pinned range MINUS the hold, so the hold is
  // scrolled through at a clamped progress of 1 — the last step holding, not
  // a slower run through all of them.
  let stepRange = $derived(containerHeight - vh - (holdVh / 100) * vh);
  let progress = $derived(
    stepRange > 0 ? Math.min(1, Math.max(0, (scrollY - containerTop) / stepRange)) : 0
  );

  let activeIndex = $derived(Math.round(progress * (pairs.length - 1)));
  // activeIndex is 0 even while the section is below the fold, so the line
  // draw-in gates on this instead (docs/scrolly-line-draw-in.md; kept from
  // main through the paris-demo port).
  let inView = $derived(
    scrollY + vh * 0.7 > containerTop && scrollY < containerTop + containerHeight
  );
  // Where the scroll is between the steps, unrounded, for figures that
  // animate WITH the scroll instead of switching (the métro map-to-chart
  // morph). 0 … pairs.length − 1 over the steps, then it keeps counting
  // through the hold (in steps of STEP_VH), up to holdSteps more.
  let holdSteps = $derived(holdVh / STEP_VH);
  // A lone figure has no steps to spread over: its position starts at −0.5
  // (its own progress 0, ChartDisplay) as it pins and counts a step every
  // STEP_VH of scroll through its hold.
  let stepPosition = $derived(
    pairs.length === 1
      ? Math.min(holdSteps, Math.max(-0.5, -0.5 + (scrollY - containerTop) / ((STEP_VH / 100) * vh)))
      : stepRange > 0
        ? Math.min(pairs.length - 1 + holdSteps, Math.max(0, ((scrollY - containerTop) / stepRange) * (pairs.length - 1)))
        : 0
  );
</script>

<div
  bind:this={containerEl}
  data-surface="figure"
  class="relative"
  style:height="{heightVh}vh"
>
  <!-- One invisible scroll target per chart step. A step is active when the
       page has scrolled (progress × (containerHeight − vh)) past the container
       top, so an anchor parked at exactly that offset lands the right chart on
       screen with a plain scrollIntoView({ block: "start" }) — no scroll maths
       duplicated in the caller. ChapterRail links its hover panel to these and
       reads their positions to tell which figure is showing. -->
  {#each pairs as pair, i (pair.number ?? i)}
    <div
      id="{sectionId}-chart-{i + anchorOffset}"
      data-chart-anchor
      data-chapter={chapterId}
      data-step={i}
      class="pointer-events-none absolute left-0 h-px w-px"
      style:top={pairs.length > 1
        ? `calc(${i / (pairs.length - 1)} * (100% - ${100 + holdVh}vh))`
        : "0px"}
    ></div>
  {/each}
  <!-- data-scrolly marks the figure surface: ChapterRail reads it to tint its
       hover panel to whatever is behind the rail (docs in ChapterRail.svelte). -->
  <div data-scrolly class="sticky top-0 h-screen overflow-hidden bg-base-200">
    <ChartDisplay {pairs} {activeIndex} {stepPosition} {holdSteps} {inView} />
    <DescriptionColumn {pairs} {activeIndex} {stepPosition} {holdSteps} />
  </div>
</div>
