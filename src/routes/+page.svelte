<script>
  import { page } from "$app/state";
  import { figures } from "$lib/data/index.js";

  const meta = {
    title: "An interactive, visualization-first report demo by sandraviz.com",
    description:
      "Reports don't have to be static PDFs. An interactive, visualization-first version of the Global Justice Report, built for web and mobile.",
  };
  import ScrollySection from "$lib/components/ScrollySection.svelte";
  import Header from "$lib/components/Header.svelte";
  import ChapterRail from "$lib/components/ChapterRail.svelte";
  import Landing from "$lib/components/Landing.svelte";
  import Footer from "$lib/components/Footer.svelte";
  import CursorDot from "$lib/components/CursorDot.svelte";
  import RollText from "$lib/components/RollText.svelte";

  // THE CLOSING SCREEN. "Full report" opens the Global Justice Project's own
  // summary page (there is no PDF to download here); "More from SandraViz"
  // goes to sandraviz.com.
  const reportTitle = "The Global Justice Report";
  const publisherLine = "World Inequality Lab · 2026";
  const fullReportHref = "https://globaljusticeproject.wid.world/insight/summary/";
  const moreLabel = "More from SandraViz";
  const moreHref = "https://www.sandraviz.com/";

  // STRUCTURE (ported from paris-demo, 2026-12-16): chapter → sub-chapter →
  // figure. Each chapter here has ONE untitled sub-chapter holding the
  // chapter's copy and its figures; the Index then lists the figures as its
  // second tier (Header.svelte). A sub-chapter may have no figures (text
  // only); `passages` continue a sub-chapter after its figure run with a
  // heading-less text block and figures of their own; `stat` opens a text
  // block on a big number; `locked: true` keeps a chapter in the Index
  // (greyed) but off the page. None of those is used yet.
  //
  // To add a figure: register it in $lib/data/index.js and list it in a
  // sub-chapter's `charts`. The report must END ON TEXT — never a pinned
  // figure straight into the ending screen.
  //
  // `body` is a list of paragraphs, rendered as HTML so one can carry a
  // `mark.accent-mark`; every string is editorial copy authored in this
  // file, never anything fetched or user-supplied.
  const sections = assignIds([
    {
      id: "ensuring-equality",
      title: "Ensuring Equality and Prosperity for All",
      subchapters: [
        {
          body: [
            "The Global Justice Report sets out a new vision for progress in the 21st century: human development and equality grounded in planetary habitability, with a transition path from 2026 to 2100.",
            "Its conclusion is simple. <mark class=\"accent-mark\">A habitable planet and high well-being for all can be reconciled</mark>, but only if three things happen at once: fast decarbonization, a shift toward sufficiency, and a drastic cut in inequality between and within countries. Without the last, the first two can be neither financed nor politically sustained.",
            "What is new is the scope. The report models redistribution, financial reform, energy and consumption together, and puts inequality and sufficiency at the centre, which most climate scenarios, the IPCC's included, do not.",
          ],
          charts: [figures.incomeGap],
        },
      ],
    },
    {
      id: "working-less",
      title: "Working Less, Achieving Gender Equality",
      subchapters: [
        {
          body: [
            "Sufficiency starts with time. The Platform would roughly halve working hours by 2100 (Figure 2), which rising productivity makes possible, as it has in past reductions of the working week.",
          ],
          charts: [figures.workHours],
        },
      ],
    },
    {
      id: "compressing",
      title: "Compressing the Income and Wealth Scale",
      subchapters: [
        {
          body: [
            "The Platform would flatten income and wealth within countries from 2026 on. Global taxes on wealth and income do two jobs: they fund the Global Justice Fund and curb the concentration of income, wealth and power at the top.",
          ],
          charts: figures.incomeSharesSteps,
        },
        // The report ENDS ON TEXT: a closing sub-chapter after the last
        // figure. DRAFT (2026-12-16), for Sandra to review: it only restates
        // the report's own conclusion from Chapter 1's introduction.
        {
          body: [
            "Taken together, the three chapters describe one transition: higher and more equal incomes, shorter working hours and a far flatter income scale. <mark class=\"accent-mark\">It only works if decarbonization, sufficiency and lower inequality advance together</mark>.",
          ],
          charts: [],
        },
      ],
    },
  ]);

  // Ids, and NUMBERS THE FIGURES: one plain series in reading order —
  // Figure 1, 2, 3… — which every place a number is shown (figure eyebrow,
  // PNG export) reads. Figures are copied, not mutated: the data objects are
  // shared module exports. A chapter keeps its own `id` if it has one (the
  // report's links use them), else gets `chapter-<n>`; sub-chapters are
  // `<chapter id>-<k>`.
  function assignIds(chapters) {
    let figureCount = 0;
    // The NUMBER shown (rail, Index) counts only the chapters on the page; a
    // locked one shows "X". Ids stay by position.
    let chapterCount = 0;
    return chapters.map((chapter, i) => {
      const id = chapter.id ?? `chapter-${i + 1}`;
      const subchapters = chapter.subchapters.map((sub, k) => {
        // Locked chapters are not rendered, so they take no figure numbers.
        // The steps of an AUTOPLAY figure are one figure: a step that follows
        // another autoplay step keeps its number (Sandra, 2026-12-21:
        // "Figure 3" throughout, not 3, 4, 5).
        const number = (c, j, list) =>
          chapter.locked
            ? c
            : { ...c, number: `Figure ${c.autoplay && list[j - 1]?.autoplay ? figureCount : ++figureCount}` };
        const charts = sub.charts.map(number);
        // Each passage's figure run numbers its anchors on from the runs
        // before it (anchorOffset), so the rail's `-chart-<j>` ids hold.
        let offset = charts.length;
        const passages = (sub.passages ?? []).map((p) => {
          const run = { body: [], ...p, charts: p.charts.map(number), anchorOffset: offset };
          offset += run.charts.length;
          return run;
        });
        const allCharts = [...charts, ...passages.flatMap((p) => p.charts)];
        return { body: [], ...sub, charts, passages, allCharts, id: `${id}-${k + 1}` };
      });
      return { ...chapter, id, num: chapter.locked ? "X" : ++chapterCount, subchapters };
    });
  }

  // The chapters the page renders (body and rail); the Index gets them all.
  const shown = sections.filter((s) => !s.locked);
  const openIds = new Set(shown.flatMap((s) => s.subchapters.map((sub) => sub.id)));

  // THE HIGHLIGHTS: a short summary between the cover and the first
  // chapter, one item per chapter. DRAFT (2026-12-16), for Sandra to review:
  // each line restates its chapter's own copy, one number at most. Phones
  // and tablets show `title` + `text` as a bulleted list; from lg
  // `deskTitle` + `deskText` run as three columns. Each lead-in links to the
  // sub-chapter that tells the same story at length.
  const highlights = [
    {
      title: "Income for all",
      text: "Regional incomes are far apart today. The plan lifts every country to about 5,000 euros a month by 2100.",
      href: "#ensuring-equality-1",
    },
    {
      title: "Working less",
      text: "Productivity gains go into shorter hours: annual work per employed person roughly halves between 2025 and 2100.",
      href: "#working-less-1",
    },
    {
      title: "A flatter income scale",
      text: "The bottom 50%'s share of income is projected to overtake the top 10%'s around 2050.",
      href: "#compressing-1",
    },
  ].map((h) => ({ deskTitle: h.title, deskText: h.text, ...h }));

  // Each chapter divider shows its own crop of the cover photo, in turn
  // (CSS object-position): the stand-in for paris-demo's street-map zooms.
  const chapterCrops = ["50% 15%", "50% 55%", "50% 90%"];
</script>

<!-- A text block's big number, lede and body, shared by a sub-chapter and its
     heading-less passages. -->
{#snippet copy(text)}
              {#if text.stat}
                <!-- THE BIG NUMBER: one figure a text block opens on, in the
                     heading face, with what it counts on the line below and
                     its source in the quiet tier. tabular-nums so the digits
                     sit evenly. -->
                <p class="mb-8 text-center md:mb-12 lg:mb-16">
                  <span
                    class="block font-serif text-[3.5rem] leading-none font-bold tracking-[-0.02em] tabular-nums text-base-content sm:text-[5rem] lg:text-[7rem]"
                  >
                    {text.stat.value}
                  </span>
                  <span class="mt-3 block text-[1.0625rem] leading-snug text-base-content/90 md:mt-4 md:text-[1.375rem]">
                    {text.stat.label}
                  </span>
                  {#if text.stat.note}
                    <span class="mt-1 block text-sm text-base-content/70">{text.stat.note}</span>
                  {/if}
                </p>
              {/if}
              {#if text.intro}
                <!-- The lede: one tier above the body from md. On phones it is
                     set exactly as the body, so a phone shows two text styles,
                     title and body. -->
                <p
                  class="text-[1.0625rem] leading-[1.6] text-base-content/80 md:text-[1.375rem] md:leading-snug md:text-base-content/90 lg:text-[1.625rem]"
                >
                  {@html text.intro}
                </p>
              {/if}
              <!-- Body copy: 17px with 1.6 leading on phones, 18px with 1.85
                   from md (paris-demo's type tiers). /80 ink is well clear of
                   4.5:1 on #EFF1EF (docs/type-rendering.md). -->
              {#each text.body ?? [] as paragraph, j (j)}
                <p
                  class="text-[1.0625rem] leading-[1.6] text-base-content/80 md:text-lg md:leading-[1.85] {j === 0 && text.intro
                    ? 'mt-6 md:mt-8'
                    : j > 0
                      ? 'mt-6'
                      : ''}"
                >
                  {@html paragraph}
                </p>
              {/each}
{/snippet}

<svelte:head>
  <!-- `article`, not `website`: the article:* pair below (author, published
       time) is only defined for article-type pages, and scrapers that check
       will skip them otherwise. LinkedIn already classified this page as an
       Article on its own, so this makes the declaration match. -->
  <meta property="og:type" content="article" />
  <meta property="og:title" content={meta.title} />
  <meta property="og:description" content={meta.description} />
  <meta property="og:url" content={page.url.origin + page.url.pathname} />
  <!-- PNG, not JPEG: the share image is a chart — flat ground, hairlines,
       small type — and JPEG's lossy pass smears exactly that. The extension
       here has to match the real encoding; scrapers that trust the URL (or the
       Content-Type derived from it) show no preview at all when it lies.
       Dimensions must track the file: scrapers reserve layout from them, so a
       stale pair is worse than none at all. Re-measure on any swap. -->
  <meta property="og:image" content="{page.url.origin}/share-image.png" />
  <meta property="og:image:type" content="image/png" />
  <meta property="og:image:width" content="1712" />
  <meta property="og:image:height" content="896" />
  <!-- Author and publication date, the two fields LinkedIn's Post Inspector
       reported as missing. `name="author"` is the generic form most scrapers
       read; `article:author` is the OG form. Both carry the same value so
       neither reader has to guess.
       The timestamp is midday, not midnight: a client rendering 00:00+01:00
       in UTC lands on 23:00 the PREVIOUS day and displays the wrong date. -->
  <meta name="author" content="sandraviz.com" />
  <meta property="article:author" content="https://sandraviz.com" />
  <meta property="article:published_time" content="2026-08-24T12:00:00+01:00" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content={meta.title} />
  <meta name="twitter:description" content={meta.description} />
  <meta name="twitter:image" content="{page.url.origin}/share-image.png" />
</svelte:head>


<!-- The accent dot cursor, which applies to the COVER ONLY: it follows the
     `data-accent-cursor` attribute on Landing.svelte's root section, and the
     report proper keeps the system pointer. Mounts itself only for a real
     mouse — see CursorDot.svelte. -->
<CursorDot />

<!-- Skip link: the first thing in the tab order, visually hidden until it is
     focused, so a keyboard or screen-reader user need not tab through the
     header and the cover's links on the way into the report. -->
<a
  href="#top"
  class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-box focus:bg-base-100 focus:px-4 focus:py-2 focus:font-sans focus:text-sm focus:text-base-content focus:shadow-lg"
>
  Skip to the report
</a>

<!-- Header and rail take the SAME chapter list and split the job: the Index
     sheet is the outline, the place line beside the Index button (lg+)
     always names the CURRENT chapter. -->
<Header {sections} />
<ChapterRail sections={shown} />

<!-- `main` is the page's landmark; tabindex="-1" lets the skip link move
     focus here without putting it in the tab order. The id stays `top`
     because the Index sheet's title links to it. -->
<main id="top" tabindex="-1">
  <Landing />

  <div id="charts"></div>

  <!-- HIGHLIGHTS: between the cover and the first chapter, so two dark
       screens never meet. QUIET on purpose: a bold heading, then a plain
       bulleted list, each item a bold lead-in running into its sentence, at
       the body copy's size. DESKTOP: from lg the section takes the page
       width, the highlights running as three columns, each under a
       hairline. TIGHT (Sandra, 2026-12-16): no full-screen height any more,
       as tall as its text with little air above and below (py-8, 10 from
       md, 12 from lg; was py-12 / lg:py-20 inside a full screen). -->
  <section aria-labelledby="highlights" class="bg-base-200 font-sans text-base-content">
    <div class="mx-auto w-[88vw] max-w-[40rem] py-8 md:py-10 lg:max-w-[80rem] lg:py-12">
      <h2
        id="highlights"
        class="font-serif text-[2rem] leading-[1.04] font-bold tracking-[-0.01em] sm:text-[2.5rem] lg:text-[3rem]"
      >
        Highlights
      </h2>
      <ul
        class="mt-6 list-disc space-y-4 pl-5 text-[1.0625rem] leading-[1.6] text-base-content/80 marker:text-base-content md:mt-8 md:space-y-5 md:text-lg md:leading-[1.7] lg:mt-12 lg:grid lg:list-none lg:grid-cols-3 lg:gap-x-10 lg:space-y-0 lg:pl-0 lg:text-base lg:leading-[1.65]"
      >
        {#each highlights as h (h.title)}
          {@const live = openIds.has(h.href.slice(1))}
          <li class="pl-1 lg:block lg:border-t lg:border-base-content/15 lg:pt-5 lg:pl-0">
            {#if live}
              <a href={h.href} class="font-semibold text-base-content decoration-1 underline-offset-[0.2em] hover:underline lg:mb-2 lg:block"
                ><span class="lg:hidden">{h.title}:</span><span class="hidden lg:inline">{h.deskTitle}</span></a
              >
            {:else}
              <strong class="font-semibold text-base-content lg:mb-2 lg:block"
                ><span class="lg:hidden">{h.title}:</span><span class="hidden lg:inline">{h.deskTitle}</span></strong
              >
            {/if}
            <span class="lg:hidden">{h.text}</span><span class="hidden lg:inline">{h.deskText}</span>
          </li>
        {/each}
      </ul>
    </div>
  </section>

  {#each shown as section, i (section.id)}
    <!-- The <section> wraps the whole chapter, its figures included: one text
         block per sub-chapter, each followed by its own figure run. Text is
         as tall as its text; only the figure surface in ScrollySection
         sticks. -->
    <section id={section.id} class="font-sans text-base-content">
      <!-- THE CHAPTER DIVIDER: a band of the cover photo, a different crop
           per chapter, darkened most on the left where the title sits. NOT a
           full screen like the cover: under half a screen, so it marks the
           turn of a chapter without stopping the read. The title is
           centred in the band at every size (2026-12-21: on phones it sat at
           the bottom, too low). -->
      <div
        data-chapter-opener
        class="relative flex min-h-[44svh] items-center overflow-hidden bg-night px-[6vw] py-16 text-white lg:min-h-[46vh]"
      >
        <img
          src="/cover.jpg"
          alt=""
          aria-hidden="true"
          loading="lazy"
          class="absolute inset-0 h-full w-full object-cover"
          style:object-position={chapterCrops[i % chapterCrops.length]}
        />
        <div class="absolute inset-0 bg-linear-to-r from-black/75 via-black/55 to-black/35"></div>
        <h2
          class="relative font-serif text-[1.875rem] leading-[1.04] font-bold tracking-[-0.01em] text-balance sm:max-w-[14ch] sm:text-[3.25rem] lg:text-[4.5rem]"
        >
          {section.title}
        </h2>
      </div>
      {#each section.subchapters as sub (sub.id)}
        <!-- data-surface marks the sub-chapter's text block; ChapterRail
             reads it to tell which sub-chapter the reader is in. -->
        <div class="bg-base-200" data-surface="text">
          <!-- PHONES: no padding below copy that a figure follows (the figure
               screen opens with its own air); text before a chapter band or
               the ending keeps pb-14. -->
          <div class="mx-auto w-[88vw] max-w-200 pt-14 lg:py-28 {sub.charts.length > 0 ? 'pb-0' : 'pb-14'}">
            <!-- The id is on this wrapper so an Index jump lands on the
                 block; scroll-mt keeps it clear of the fixed header. -->
            <div id={sub.id} class="scroll-mt-20 lg:scroll-mt-24">
              {#if sub.title}
                <h3 class="text-center text-xl leading-tight font-medium text-balance md:text-2xl lg:text-[2rem]">
                  {sub.title}
                </h3>
              {/if}

              <div class="mx-auto max-w-[40rem] {sub.title ? 'mt-6 md:mt-10 lg:mt-14' : ''}">
                {@render copy(sub)}
              </div>
            </div>
          </div>
        </div>
        {#if sub.charts.length > 0}
          <ScrollySection pairs={sub.charts} sectionId={sub.id} chapterId={section.id} />
        {/if}
        {#each sub.passages as passage, p (p)}
          <!-- A passage: the sub-chapter's copy continuing between two
               figures, same column and air as the block above, no heading. -->
          <div class="bg-base-200" data-surface="text">
            <div class="mx-auto w-[88vw] max-w-[40rem] pt-14 lg:py-28 {passage.charts.length > 0 ? 'pb-0' : 'pb-14'}">
              {@render copy(passage)}
            </div>
          </div>
          {#if passage.charts.length > 0}
            <ScrollySection
              pairs={passage.charts}
              sectionId={sub.id}
              chapterId={section.id}
              anchorOffset={passage.anchorOffset}
            />
          {/if}
        {/each}
      {/each}
    </section>
  {/each}
</main>

<!-- THE ENDING SCREEN: after the last text block, one screen of its own, a
     bookend to the cover — the cover photo returns, and the colophon sits on
     the opposite side from the cover's title: the report's title, the
     publisher and year, and the two actions. Ending screen + footer together
     fill exactly one small viewport (min-h-svh), so the footer sits on the
     bottom edge. data-report-end tells ChapterRail to leave here rather than
     at the footer, and Header to go transparent again. -->
<div class="relative flex min-h-svh flex-col overflow-hidden bg-night">
  <img src="/cover.jpg" alt="" aria-hidden="true" loading="lazy" class="absolute inset-0 h-full w-full object-cover" />
  <!-- Text on BOTH sides now (pitch left, colophon right), so the scrim is
       darkest at both edges rather than only on the right. -->
  <div class="absolute inset-0 bg-linear-to-r from-black/75 via-black/50 to-black/75"></div>
  <section
    data-report-end
    aria-label="End of report"
    class="relative flex flex-1 flex-col justify-end gap-8 px-[6vw] pt-24 pb-10 font-sans text-white md:flex-row md:py-20 md:items-center md:justify-between md:gap-12"
  >
    <!-- PHONES (2026-12-21, Sandra: "far too long"): tighter gaps, a 64px
         portrait, 14px copy and a smaller title below md — nothing dropped;
         md and up unchanged. pt-24 keeps the top clear of the fixed header.
         THE PITCH (Sandra, 2026-12-16): the portrait and the text of the old
         full-screen footer, on the LEFT of the ending screen, with the
         report's colophon on the right. Body size, white on the photo's
         scrim; the one marked phrase keeps its accent rule. Phones stack the
         two, pitch first. -->
    <div class="relative md:w-[42vw] lg:w-[34vw]">
        <img
          src="/sandra-portrait.jpg"
          alt="Portrait of Sandra"
          class="size-16 rounded-full object-cover md:size-20"
        />
        <p class="mt-3 text-sm leading-[1.55] md:mt-5 md:text-base md:leading-[1.6] lg:text-lg">
          I'm Sandra, a data visualization designer and developer. I build interactive,
          <mark class="accent-mark">visualization-first reports for the web, mobile</mark>, and
          static downloads too.
        </p>
        <p class="mt-2 text-sm leading-[1.55] md:mt-4 md:text-base md:leading-[1.6] lg:text-lg">
          This is one example of what that looks like in practice, built on real content and data
          from the Global Justice Project (World Inequality Lab), the interactive design and
          development are mine. If you've got a report that deserves to be more than a PDF, let's
          talk.
        </p>
        <a
          href="https://sandraviz.com"
          target="_blank"
          rel="noopener"
          class="mt-2 inline-block text-sm font-semibold underline decoration-accent decoration-2 underline-offset-4 md:mt-4 md:text-base lg:text-lg"
          >Get in touch →</a
        >
    </div>

    <!-- THE COLOPHON, on the right: title, publisher · year, the buttons. -->
    <div class="relative flex flex-col gap-4 md:w-[34vw] md:gap-8 lg:w-[28vw] lg:gap-10">
      <!-- Title and publisher line: md and up only. On phones the ending is
           the pitch and the two buttons, nothing more (Sandra, 2026-12-21:
           "too much"). A deliberate exception to "never hide content on
           phones", asked for by name. -->
      <div class="hidden md:block">
        <!-- Satoshi bold, like the cover title it bookends. -->
        <p
          class="font-serif text-xl leading-snug font-bold text-balance md:text-[2.25rem] md:leading-[1.12] lg:text-[3rem] lg:leading-[1.08] lg:tracking-[-0.01em]"
        >
          {reportTitle}
        </p>
        <p class="mt-1 text-sm md:mt-3 md:text-base lg:text-lg">
          {publisherLine}
        </p>
      </div>
      <!-- "Full report" wears the figures' hairline outline; "More from …"
           is the Index button's soft-fill twin. On hover/tap (2026-12-21) the
           outline turns accent green; the soft fill washes green like Index.
           Both open in a new tab, so
           the report stays open. EQUAL WIDTH: the stack is w-max and
           stretches both to the wider one; both 32px tall at every size. -->
      <div class="flex w-max shrink-0 flex-col items-stretch gap-2 md:gap-2.5">
        <a
          href={fullReportHref}
          target="_blank"
          rel="noopener"
          class="group inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-white/55 px-4 font-sans text-xs tracking-wide text-white transition-colors duration-200 hover:border-accent active:border-accent"
        >
          <!-- Heroicons arrow-top-right (20px solid): it opens the source
               report's page, it does not download a file. -->
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" class="size-3.5">
            <path fill-rule="evenodd" d="M5.22 14.78a.75.75 0 0 0 1.06 0l7.22-7.22v5.69a.75.75 0 0 0 1.5 0v-7.5a.75.75 0 0 0-.75-.75h-7.5a.75.75 0 0 0 0 1.5h5.69l-7.22 7.22a.75.75 0 0 0 0 1.06Z" clip-rule="evenodd" />
          </svg>
          <!-- Plain text, no roll (Sandra, 2026-12-21): only the outline
               reacts on hover. -->
          <span>Full report</span>
        </a>
        <a
          href={moreHref}
          target="_blank"
          rel="noopener"
          class="group h-8 cursor-pointer rounded-md bg-white/15 px-4 py-1.5 text-center font-display text-sm tracking-wide text-white uppercase transition-colors duration-200 hover:bg-accent hover:text-accent-content active:bg-accent active:text-accent-content"
        >
          <RollText text={moreLabel} />
        </a>
      </div>
    </div>
  </section>

  <Footer />
</div>
