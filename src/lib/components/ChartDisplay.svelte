<script>
  import ChartPanel from "./charts/ChartPanel.svelte";
  import FigureFooter from "./FigureFooter.svelte";
  import { figureProgress, figureText } from "$lib/figure-progress.js";

  // `player` / `playId` / `progressOverride`: an AUTOPLAY figure
  // (ScrollySection.svelte) — the round play/pause/replay button, the replay
  // counter that re-mounts the charts, and the clock-driven loading bar.
  let {
    pairs,
    activeIndex,
    stepPosition,
    holdSteps = 0,
    inView = true,
    player = null,
    playId = 0,
    progressOverride = null,
    settled = false,
  } = $props();

  // A figure's own scroll progress, 0 → 1, for scroll-driven panels
  // (lib/figure-progress.js, shared with DescriptionColumn).
  const progressOf = (i) => figureProgress(i, pairs.length, stepPosition ?? activeIndex, holdSteps);

  let interpretationModal;
  // One ref per pair, bound below — FigureFooter's download button walks
  // this element's LayerChart chart(s) to build the exported PNG.
  let figureRefs = $state([]);

  // Each figure shows its OWN number. Figures are numbered 1, 2, 3… in
  // reading order by +page.svelte. (This used to show only the prefix the
  // group's numbers shared — meant for "Figure 13a/13b" → "Figure 13" — which
  // for "Figure 1" + "Figure 2" left a bare "Figure" with no number.)
  // One step's worth of fill per chart, not raw scroll fraction: chart 1 of 3
  // lands the rail at 33%, chart 2 at 66%, the last chart always at a flat
  // 100% (rather than only reaching 100% at the very last pixel of the
  // pinned scroll range).
  let stepProgress = $derived(progressOverride ?? (activeIndex + 1) / pairs.length);
  let playLabel = $derived(
    player?.state === "playing" ? "Pause" : player?.state === "ended" ? "Replay" : "Play"
  );
</script>

<!-- Below lg the header is a fixed bar, 50px since its logo and Index
     shrank (2026-10-27): 50px + ~18px air = top-[4.25rem] (was 5.5rem under
     the 56px bar, which left a big hole between the copy and "FIGURE n").
     The height gives up the same 1.25rem, so the room under the figure is
     unchanged.
     lg: the header is FIXED there as a 72px bar (Header.svelte), so the
     figure starts below it: 4.5rem bar + 1.5rem air = top-24. The height
     gives up the same (6rem → 9rem) so the 3rem margin under the figure is
     unchanged.
     lg: CENTRED at --fig-w, with the chapter rail and the description column
     as equal side columns — see the symmetric layout variables in
     styles/tailwind.css. (Was left-[43%] w-200, off-centre.)
     2026-11-14 (paris-demo): no rail beside the figure any more, so at lg
     it is NOT centred: it starts at --fig-left and takes --fig-w, all the
     width the description leaves (styles/tailwind.css). The header bar
     (Index button + place line) is 4.5rem; the figure starts 0.25rem under
     it (lg:top-[4.75rem]) and keeps the 3rem under itself (100svh − 7.75rem).
     Centred with inset-x-0 + mx-auto, NOT left-1/2 -translate-x-1/2: the
     translate moved the box by half its width, which at an odd pixel width
     is a half pixel — every label, title and source line in the figure then
     rendered between pixels and looked soft. Auto margins stay on whole
     pixels.
     Height in svh, NOT dvh, below lg: dvh tracks the mobile URL bar as it
     collapses and expands mid-scroll, so the figure re-laid-out on every
     scroll and the chart visibly stretched and squeezed. svh is the stable
     small viewport (bar shown) — the figure always fits and never moves. -->
<div class="absolute inset-x-0 top-[4.25rem] mx-auto w-[88vw] lg:top-[6.25rem] lg:right-auto lg:left-(--fig-left) lg:mx-0 lg:w-(--fig-w)">
  <!-- Keyed by index: the bar/area comparison pair of Figure 1 shares one
       title, so titles are no longer unique. -->
  {#each pairs as pair, i (i)}
    <div
      class="absolute inset-x-0 top-0 flex h-[calc(100svh-5.75rem)] flex-col transition-opacity duration-500 ease-[ease] lg:h-[calc(100svh-9.75rem)]"
      style:opacity={i === activeIndex ? 1 : 0}
      style:pointer-events={i === activeIndex ? "auto" : "none"}
      bind:this={figureRefs[i]}
    >
      <!-- mb-2 rather than mb-1 below lg: the Interpretation button (24px)
           is taller than the eyebrow text it shares
           the row with, so at 4px its bottom edge nearly touched the progress
           rail underneath.
           Only the mobile value moves — lg:mb-3 already had the room, and the
           button is hidden at that breakpoint anyway. -->
      <div class="mb-2 flex items-center justify-between gap-1 lg:mb-3">
        <!-- TABLET TYPE TIER. Everything in this figure stack jumped straight
             from the phone size to `lg:` — which is 1400px, not Tailwind's
             1024 — so the whole 768-1400 band rendered phone-sized type beside
             a tablet-sized chart: an 11px source line and a 12px subtitle under
             a 1000px-wide plot on an iPad. The md: steps below are TYPE ONLY;
             the scrolly mechanism (chart position, description column, the
             Interpretation button's lg:hidden) is untouched and stays on lg. -->
        <span class="min-w-0 flex-1 truncate font-sans text-xs tracking-wide text-base-content/65 uppercase md:text-sm">
          {pair.number}
        </span>
        <!-- THE INDEX BUTTON'S FILL (2026-09-30): same ink-6% soft fill,
             6px corners and hover/tap steps as Header.svelte's Index
             trigger, at 24px — the phone-size PNG button's height, so the
             figure's two controls match and neither shouts — holding the three-lines glyph (no word — keep the
             glyph). The report's buttons speak two words only:
             OUTLINE = download (PNG, Full report), SOFT FILL = opens
             something (Index, this).
             Phone/tablet only (lg:hidden): at lg the interpretation is the
             description column beside the figure. aria-label keeps the full
             name for screen readers. -->
        {#if player}
          <!-- AUTOPLAY BUTTON (2026-12-21): round, in the PNG/CSV buttons'
               soft fill, accent green on hover or tap. Pause while playing,
               play otherwise — at the end too, where it replays from the
               start (Sandra: a circular arrow reads as "reload"). 28px on
               phones and tablets, the SAME size as the Interpretation button
               beside it (it was larger and looked like one more thing); 36px
               at lg, where it stands alone. Heroicons 20px solid.
               lg:-my-2 (2026-12-22): at lg the row is otherwise just the
               20px "FIGURE n" line, and the 36px button made Figure 3's row
               taller, pushing its eyebrow further from the rail than in
               Figures 1 and 2. The negative margin keeps the button's size
               but lets it take only the text's height in the row. -->
          <button
            type="button"
            class="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full bg-base-content/6 text-base-content transition-colors duration-200 hover:bg-accent hover:text-accent-content active:bg-accent active:text-accent-content lg:size-9 lg:-my-2"
            aria-label={playLabel}
            title={playLabel}
            onclick={player.toggle}
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" class="size-3.5 lg:size-[1.125rem]">
              {#if player.state === "playing"}
                <path d="M5.75 3a.75.75 0 0 0-.75.75v12.5c0 .414.336.75.75.75h1.5a.75.75 0 0 0 .75-.75V3.75A.75.75 0 0 0 7.25 3h-1.5ZM12.75 3a.75.75 0 0 0-.75.75v12.5c0 .414.336.75.75.75h1.5a.75.75 0 0 0 .75-.75V3.75a.75.75 0 0 0-.75-.75h-1.5Z" />
              {:else}
                <path d="M6.3 2.84A1.5 1.5 0 0 0 4 4.11v11.78a1.5 1.5 0 0 0 2.3 1.27l9.344-5.891a1.5 1.5 0 0 0 0-2.538L6.3 2.841Z" />
              {/if}
            </svg>
          </button>
        {/if}
        <button
          type="button"
          class="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md bg-base-content/6 text-base-content transition-colors duration-200 hover:bg-base-content/10 active:bg-base-content/16 lg:hidden"
          aria-label="Interpretation"
          onclick={() => interpretationModal.showModal()}
        >
          <!-- Heroicons bars-3-bottom-left (24px stroke set): three stacked
               rules say "there is writing behind this", which is what the
               button opens. -->
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.5"
            stroke-linecap="round"
            stroke-linejoin="round"
            class="size-3.5"
          >
            <path d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25H12" />
          </svg>
        </button>
      </div>

      <!-- Always-present reading-progress rail, not gated to multi-step
           figures — a single-chart figure is just a flat 100%. Sits above
           the title (McKinsey-style). Shown at every breakpoint, unlike the
           chapter rail (desktop-only). -->
      <div class="mb-3 h-px w-full shrink-0 overflow-hidden rounded-full bg-base-content/10 lg:mb-4">
        <div
          class="h-full rounded-full bg-base-content/50 transition-[width] duration-300 ease-out"
          style:width="{stepProgress * 100}%"
        ></div>
      </div>

      <!-- THE FIGURE HEADER, one block with FIXED gaps (Sandra, 2026-12-17:
           "a certain padding always after title, subtitle"):
             title
             ↕ 4px (8px at lg)    subtitle
             ↕ 24px (48px at lg)
             legend, when the figure has `legendItems` (since 2026-12-22)
             ↕ 12px               the chart
           The legend used to sit absolutely inside the gap under the
           subtitle, so on desktop it touched the subtitle; it is in flow now
           and the chart always starts the same distance below whatever the
           header ends on. -->
      <!-- 24px under the header on phones and tablets, not 40 (Sandra,
           2026-12-22: the charts looked squeezed on her phone); the room goes
           to the plot. -->
      <div class="mb-6 lg:mb-12">
        <!-- ONE HEIGHT FOR EVERY STEP (Sandra, 2026-12-21): every step's
             title (and subtitle) is laid in the same grid cell, only this
             step's visible, so the block is as tall as the LONGEST of them —
             a step whose title wraps to two lines no longer pushes the chart
             down or shrinks it. -->
        <div class="grid font-sans text-base leading-snug font-medium text-base-content md:text-lg lg:text-xl lg:leading-normal">
          {#each pairs as other, k (k)}
            <!-- self-center: a shorter title sits in the MIDDLE of the room
                 the longest one sets, not at its top, so the spare space is
                 split above and below instead of all opening up over the
                 subtitle (Sandra, 2026-12-21). -->
            <div class="col-start-1 row-start-1 self-center {k === i ? '' : 'invisible'}" aria-hidden={k !== i}>
              {other.title}
            </div>
          {/each}
        </div>
        <!-- SUBTITLE, Reuters way (Sandra, 2026-12-22, option C of the
             chart-text comparison): one size step above the chart text at
             every width (14px under lg, where chart text is 12; 16px from lg,
             where it is 14) and set apart from the title by weight alone:
             light, full ink. It had been 14px beside 14px chart text on
             desktop and read smaller than the axis labels. Rules and why:
             .claude/skills/dataviz/references/typography.md -->
        <div class="mt-1 grid font-sans text-sm font-light text-base-content lg:mt-2 lg:text-base">
          <!-- `pair.subtitleMobile`: a figure's own phone subtitle, swapped
               at md. -->
          {#each pairs as other, k (k)}
            <div class="col-start-1 row-start-1 {k === i ? '' : 'invisible'}" aria-hidden={k !== i}>
              {#if other.subtitleMobile}
                <span class="md:hidden">{other.subtitleMobile}</span>
                <span class="hidden md:inline">{other.subtitle}</span>
              {:else}
                {other.subtitle}
              {/if}
            </div>
          {/each}
        </div>
      </div>

      {#if pair.legendItems}
        <!-- Manual legend for charts whose series list would make a useless
             one (figure 2's eight grey region lines): a few {label, color}
             entries. DOM, not chart SVG, so downloadFigure.js redraws it
             from the same entries for the PNG.
             Chart text size (2026-12-22): 12px, 14px from lg, regular.
             ATTACHED TO THE CHART (Sandra, 2026-12-22, option C of the legend
             comparison): the header ends on the subtitle and the legend sits
             12px above the plot, as the chart's own key. Between subtitle
             (16px above) and chart it had floated, belonging to neither. -->
        <div class="mb-3 flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1 font-sans text-xs font-normal lg:text-sm">
          {#each pair.legendItems as item (item.label)}
            <div class="flex items-center gap-1.5">
              <span class="size-2.5 shrink-0 rounded-full" style:background-color={item.color}></span>
              <span>{item.label}</span>
            </div>
          {/each}
        </div>
      {/if}

      <div class="flex min-h-0 flex-1 gap-6">
        <!-- `active` drives LineChartPanel's one-shot line draw-in
             (docs/scrolly-line-draw-in.md). -->
        <!-- playId: a replay re-arms the chart's one-shot draw-in. -->
        <!-- Autoplay: no tooltip until the play has ended (all lines drawn). -->
        <ChartPanel {pair} active={i === activeIndex && inView} {playId} tooltips={!player || player.state === "ended"} {settled} />
      </div>

      <FigureFooter {pair} figureEl={figureRefs[i]} number={pair.number} progress={stepProgress} />
    </div>
  {/each}

  <dialog bind:this={interpretationModal} class="modal lg:hidden">
    <div class="modal-box rounded-2xl">
      <form method="dialog">
        <button class="btn btn-sm btn-circle btn-ghost absolute right-2 top-2" aria-label="Close">✕</button>
      </form>
      <!-- ONLY THE INTERPRETATION (2026-12-21, Sandra): no figure number and
           no title — the figure above already shows both. pr-6 keeps the
           text clear of the close button. -->
      <p class="pr-6 font-sans text-sm leading-relaxed text-base-content md:text-base">
        <!-- HTML for the same reason as DescriptionColumn: the description may
             carry a `mark.accent-mark`. Authored copy from $lib/data/figures.
             A story figure's text is its CURRENT note (`pair.notes`). -->
        {#if player}
          <!-- An autoplay figure builds its text up (DescriptionColumn):
               every description so far, in order. -->
          {#each pairs.slice(0, activeIndex + 1) as p, k (k)}
            <span class="block {k > 0 ? 'mt-3' : ''}">{@html p.description}</span>
          {/each}
        {:else}
          {@html figureText(pairs[activeIndex], progressOf(activeIndex))}
        {/if}
      </p>
    </div>
    <form method="dialog" class="modal-backdrop"><button>close</button></form>
  </dialog>
</div>
