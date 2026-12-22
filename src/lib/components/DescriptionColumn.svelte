<script>
  import { figureProgress, noteIndex } from "$lib/figure-progress.js";

  // `textIndex`: an autoplay figure's last step whose text may show (−1
  // before the play starts, so no text stands beside an empty chart).
  // `settled`: the autoplay was cut to its end off screen; all its text is
  // there at once, with no delay or fade left to run (2026-12-22).
  let { pairs, activeIndex, stepPosition, holdSteps = 0, textIndex = activeIndex, settled = false } = $props();

  // Build-up text waits for the chart: it fades in only once its step's line
  // has drawn in and its end label landed (~1.8s), plus a short pause; the
  // last step also waits for its callout (~2.8s). These follow the draw-in
  // timings in LineChartPanel.svelte's <style> — change them together.
  const TEXT_AFTER_LINE_MS = 1900;
  const TEXT_AFTER_CALLOUT_MS = 2900;
  const textDelay = (i) =>
    pairs[i]?.annotations?.length ? TEXT_AFTER_CALLOUT_MS : TEXT_AFTER_LINE_MS;

  // One text per figure, or — a story figure with `notes` — one per note:
  // the one in force follows the figure's scroll progress, so the text
  // changes as the figure moves from state to state. All of them are
  // stacked in the same box and cross-fade, like the figures.
  // AUTOPLAY figures BUILD UP their text instead (Sandra, 2026-12-21): each
  // step's description fades in UNDER the ones before, and none is taken
  // away. Every paragraph holds its place from the start (opacity only), so
  // nothing below shifts as the next one arrives.
  const buildUp = $derived(Boolean(pairs[0]?.autoplay));
  const items = $derived(
    pairs.flatMap((pair, i) => {
      if (!pair.notes?.length) return [{ text: pair.description, active: i === activeIndex }];
      const current = noteIndex(pair, figureProgress(i, pairs.length, stepPosition ?? activeIndex, holdSteps));
      return pair.notes.map((note, k) => ({ text: note.text, active: i === activeIndex && k === current }));
    }),
  );
</script>

<!-- Right-hand side column of the symmetric desktop layout: same width and
     same gap from the figure as the chapter rail on the left (variables in
     styles/tailwind.css). No padding of its own — --pair-gap is the gap. -->
<div
  class="absolute top-10 left-(--desc-left) hidden w-(--desc-w) flex-col lg:top-[11.25rem] lg:flex"
>
  <!-- One step below the chapter body copy in +page.svelte (16px against
       18px, same /80 ink). At an identical 18px/1.85 the narrow side column
       read LARGER than the body (2026-10-27): short lines and tall leading
       inflate it. It still out-ranks the chapter rail opposite (text-sm,
       quiet greys). -->
  {#if buildUp}
    <div class="flex flex-col gap-5">
      {#each pairs as pair, i (i)}
        <!-- Plain block <p>, HTML for the accent mark: see the note below. -->
        <p
          class="font-sans text-base leading-[1.75] text-base-content/80 ease-[ease] {settled ? '' : 'transition-opacity duration-500'}"
          style:opacity={i <= textIndex ? 1 : 0}
          style:transition-delay={!settled && i <= textIndex ? `${textDelay(i)}ms` : "0ms"}
        >
          {@html pair.description}
        </p>
      {/each}
    </div>
  {:else}
  <div class="relative h-80">
    {#each items as item, i (i)}
      <p
        class="absolute inset-0 font-sans text-base leading-[1.75] text-base-content/80 transition-opacity duration-500 ease-[ease]"
        style:opacity={item.active ? 1 : 0}
        style:pointer-events={item.active ? "auto" : "none"}
      >
        <!-- Rendered as HTML so a description can carry a `mark.accent-mark`
             — the same accent underline the chapter copy uses. Every string
             here comes from `$lib/data/figures/*`, editorial copy authored in
             this repo; nothing fetched, routed or user-supplied.

             The <p> is a plain block, NOT `flex items-start`. A flex container
             promotes the `mark` to a flex item, which tears the marked phrase
             out of the sentence and stacks it in its own column beside the
             rest of the copy. `absolute inset-0` already pins the text to the
             top of the box, so the flex bought nothing here. -->
        {@html item.text}
      </p>
    {/each}
  </div>
  {/if}
</div>
