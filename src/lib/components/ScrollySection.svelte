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
  // AUTOPLAY (2026-12-21, Sandra): a figure whose pairs carry `autoplay`
  // plays its steps on a TIMER instead of with the scroll — scroll-driven
  // steps lose readers. It pins for a short stretch only; once pinned it
  // starts on its own, a round play/pause/replay button sits in the figure,
  // and only once the figure has scrolled COMPLETELY off the screen while it
  // plays does it jump to its final step.
  let autoplay = $derived(Boolean(pairs[0]?.autoplay));
  // Each step's dwell on the timer: the line draws in by ~1.6s and its end
  // label lands by ~1.8s, then a short beat before the next line. Was 6s;
  // Sandra (same day): far too slow with a replay button there — keep the
  // draw-in speed, shorten the pause. The text can be re-read on pause.
  // Then (Sandra, same day) each step's text waits until its line, label and
  // callout have landed (DescriptionColumn), so a step is: line ~1.8s, pause,
  // text at ~2.1s (3.1s after the last step's callout), a beat to read, next
  // line. 4s held that order but read slow; 3s still does (text done by
  // ~2.6s, the next line starts drawing at ~3.25s). Then 2.6s (same day,
  // "shorter pauses"): text in by ~2.4s, next line drawing at ~2.85s.
  const AUTOPLAY_STEP_MS = 2600;
  // Pinned scroll for an autoplay figure: 80vh. Scrolling INSIDE the pin
  // leaves the play running — readers arrive still scrolling. (A first
  // version ended the play after a third of a screen of scroll, which fired
  // on the reader's own arrival and skipped straight to the last step.)
  const AUTOPLAY_VH = 180;
  let heightVh = $derived(
    autoplay ? AUTOPLAY_VH : (pairs.length - 1) * STEP_VH + BASE_VH + holdVh
  );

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

    // Re-measure whenever the page's height changes (images, fonts and the
    // sections above settling after load), so containerTop is never stale.
    const bodyObserver = new ResizeObserver(() => measure());
    bodyObserver.observe(document.body);

    // The reader's OWN scrolling (wheel, touch, keys) — not the browser
    // restoring the scroll position on reload. Autoplay waits for it.
    const onUserScroll = () => (userScrolled = true);
    const userEvents = ["wheel", "touchmove", "keydown"];
    for (const e of userEvents) window.addEventListener(e, onUserScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      bodyObserver.disconnect();
      for (const e of userEvents) window.removeEventListener(e, onUserScroll);
    };
  });

  // Steps are spread over the pinned range MINUS the hold, so the hold is
  // scrolled through at a clamped progress of 1 — the last step holding, not
  // a slower run through all of them.
  let stepRange = $derived(containerHeight - vh - (holdVh / 100) * vh);
  let progress = $derived(
    stepRange > 0 ? Math.min(1, Math.max(0, (scrollY - containerTop) / stepRange)) : 0
  );

  let scrollIndex = $derived(Math.round(progress * (pairs.length - 1)));

  // Autoplay state: "idle" (not reached yet), "playing", "paused", "ended".
  let playState = $state("idle");
  // Set by the reader's own wheel/touch/key input (the scroll effect above).
  let userScrolled = $state(false);
  let elapsed = $state(0);
  // Bumped on replay: LineChartPanel re-arms its one-shot line draw-in on it
  // (the charts stay mounted; see the note there).
  let playId = $state(0);
  // A frame or two with the charts inactive after a replay, so the draw-in
  // has a "before" to transition from. Before the play starts ("idle") the
  // charts are inactive too: the first line draws in WITH the play, not as
  // the figure scrolls into view.
  let resetting = $state(false);
  let total = $derived(pairs.length * AUTOPLAY_STEP_MS);

  let pinned = $derived(
    scrollY >= containerTop - 2 && scrollY <= containerTop + containerHeight - vh
  );

  // `settled`: the play was cut to its end without being watched (scrolled
  // away, or reduced motion). The charts then show their final state as
  // already drawn, with no draw-in left to run (2026-12-22: the last line
  // stayed invisible after an off-screen jump, because its draw-in only runs
  // while the figure is in view, and drew in again on the way back).
  let settled = $state(false);
  function play() {
    settled = false;
    playState = "playing";
  }
  function finish() {
    elapsed = total;
    settled = true;
    playState = "ended";
  }
  function replay() {
    settled = false;
    elapsed = 0;
    playId += 1;
    resetting = true;
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        resetting = false;
        play();
      })
    );
  }
  function togglePlay() {
    if (playState === "playing") playState = "paused";
    else if (playState === "ended") replay();
    else play();
  }

  // Start on its own the first time it pins BY THE READER'S SCROLLING — not
  // on a reload that restores the scroll position onto the figure (Sandra,
  // 2026-12-21: it started on reload). Readers who ask for reduced motion
  // get the finished figure, with the button to play it.
  $effect(() => {
    if (!autoplay || playState !== "idle" || !pinned || !userScrolled) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) finish();
    else play();
  });

  // The clock: elapsed advances only while playing.
  $effect(() => {
    if (playState !== "playing") return;
    let last = performance.now();
    let frame;
    const tick = (now) => {
      elapsed = Math.min(total, elapsed + (now - last));
      last = now;
      if (elapsed >= total) {
        playState = "ended";
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  });

  // The figure is COMPLETELY off the screen (scrolled on past it, or back
  // above it) while it plays or is paused: jump to the end, so it is never
  // left half-told. Not while it is still partly visible — readers overshoot
  // a little, and a jump they can see is jarring (Sandra, 2026-12-21).
  let offScreen = $derived(
    containerHeight > 0 &&
      (scrollY >= containerTop + containerHeight || scrollY + vh <= containerTop)
  );
  // Also when it never started: a reader who scrolls on past it fast enough
  // that it never pinned long enough to start finds it finished when they
  // come back up, not waiting at the beginning (Sandra, 2026-12-22). Only
  // PAST it (below), never above it: above, the reader hasn't reached it.
  let scrolledPast = $derived(containerHeight > 0 && scrollY >= containerTop + containerHeight);
  $effect(() => {
    if (!autoplay) return;
    if ((playState === "playing" || playState === "paused") && offScreen) finish();
    else if (playState === "idle" && scrolledPast) finish();
  });

  let playIndex = $derived(
    Math.min(pairs.length - 1, Math.floor(elapsed / AUTOPLAY_STEP_MS))
  );
  let activeIndex = $derived(autoplay ? playIndex : scrollIndex);
  // The loading bar fills with the clock, not in step-sized jumps.
  let playProgress = $derived(autoplay ? Math.min(1, elapsed / total) : null);
  let player = $derived(
    autoplay ? { state: playState, toggle: togglePlay } : null
  );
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
  {#each pairs as pair, i (i)}
    <div
      id="{sectionId}-chart-{i + anchorOffset}"
      data-chart-anchor
      data-chapter={chapterId}
      data-step={i}
      class="pointer-events-none absolute left-0 h-px w-px"
      style:top={pairs.length > 1 && !autoplay
        ? `calc(${i / (pairs.length - 1)} * (100% - ${100 + holdVh}vh))`
        : "0px"}
    ></div>
  {/each}
  <!-- data-scrolly marks the figure surface: ChapterRail reads it to tint its
       hover panel to whatever is behind the rail (docs in ChapterRail.svelte). -->
  <div data-scrolly class="sticky top-0 h-screen overflow-hidden bg-base-200">
    <ChartDisplay
      {pairs}
      {activeIndex}
      stepPosition={autoplay ? activeIndex : stepPosition}
      {holdSteps}
      inView={inView && !resetting && (!autoplay || playState !== "idle")}
      {player}
      {playId}
      {settled}
      progressOverride={playProgress}
    />
    <DescriptionColumn
      {pairs}
      {activeIndex}
      stepPosition={autoplay ? activeIndex : stepPosition}
      {holdSteps}
      textIndex={autoplay && (playState === "idle" || resetting) ? -1 : activeIndex}
      {settled}
    />
  </div>
</div>
