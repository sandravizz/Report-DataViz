<script>
  import { page } from "$app/state";
  import { figures } from "$lib/data/index.js";

  const meta = {
    title: "IDA 2030: Cliff or no cliff? — An Interactive Report",
    description:
      "An interactive report by the Finance for Development Lab on IDA's growth, its financing, and whether disbursements face a cliff by 2030. Web development and data visualization by SandraViz.",
  };
  import ScrollySection from "$lib/components/ScrollySection.svelte";
  import Header from "$lib/components/Header.svelte";
  import ChapterRail from "$lib/components/ChapterRail.svelte";
  import Landing from "$lib/components/Landing.svelte";
  import Footer from "$lib/components/Footer.svelte";
  import CursorDot from "$lib/components/CursorDot.svelte";
  import CoverEngraving from "$lib/components/CoverEngraving.svelte";
  import RollText from "$lib/components/RollText.svelte";
  import { onMount } from "svelte";
  import { lang, setLang, t, localize } from "$lib/lang.svelte.js";

  // The language comes from the address (?lang=en, or the older ?lang=fr)
  // once the page has hydrated; the server renders French, the default
  // (see $lib/lang.svelte.js).
  onMount(() => {
    const asked = new URL(window.location.href).searchParams.get("lang");
    if (asked === "en" || asked === "fr") setLang(asked);
  });

  // The PDF the closing call to action downloads. Drop FDL's file in
  // static/ under this name (or change the path).
  const pdfHref = "/report.pdf";
  // The report's name as the closing colophon prints it.
  const reportTitle = { en: "IDA 2030: Cliff or no cliff?", fr: "IDA 2030 : falaise ou pas ?" };
  // Where the closing "More from FDL" button sends the reader.
  const fdlHref = "https://findevlab.org";

  // Sections follow the IDA_GIZ_KAdequacyModel presentation's narrative:
  // IDA's growth, financing that growth, and IDA's future.
  //
  // THREE LAYERS: chapter → sub-chapter → figure. A chapter carries the
  // display title (its `intro` is kept as source copy but no longer rendered —
  // the text block leads with each sub-chapter's lede instead); the figures
  // live in its sub-chapters, each with its own heading, optional intro
  // (the lede), body paragraphs (LOREM by default) and its own pinned figure
  // run. A
  // sub-chapter may have no figures (text only). A report that wants no
  // sub-chapters uses a single untitled one per chapter.
  //
  // The sub-chapter split below is a DESIGN TEST for the three-layer TOC, not
  // FDL's structure: titles and intros are placeholders drawn from the
  // chapter copy, with no numbers of their own.
  //
  // PASSAGES: a sub-chapter may continue after its figure run with
  // `passages: [{ intro, body, charts }]` — a text block with NO heading,
  // then its own figure run. Use it for text between two figures that
  // belong to the same sub-chapter; the Index and rail list the passage's
  // figures under that sub-chapter. `body` defaults to LOREM like a
  // sub-chapter's.
  //
  // Ids are assigned automatically below: chapter-1, its sub-chapters
  // chapter-1-1, chapter-1-2, and their figure anchors chapter-1-1-chart-0...
  // Placeholder body copy for every sub-chapter until FDL's text is in.
  const LOREM = [
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.",
    "Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo.",
  ];

  // Text is { en, fr }; assignIds picks the current language ($lib/lang).
  const chapters = [
    {
      title: { en: "Financing IDA's Growth", fr: "Financer la croissance de l'IDA" },
      intro: {
        en: "IDA's balance sheet has grown from about USD 197 billion in 2017 to USD 281 billion in 2025. Most of it is financed by equity, but equity's share of assets is declining — from over 80% in 2017 to 73% in 2025 — as IDA increasingly borrows to fund its growth (Figures 1 and 2).",
        fr: "Le bilan de l'IDA est passé d'environ 197 milliards d'USD en 2017 à 281 milliards en 2025. Il est surtout financé par les fonds propres, mais leur part de l'actif recule, de plus de 80 % en 2017 à 73 % en 2025, à mesure que l'IDA emprunte davantage pour financer sa croissance (figures 1 et 2).",
      },
      subchapters: [
        // Figures 1 and 2 share ONE sub-chapter (2026-09-30), with a plain
        // text passage between them and no heading: the reader still gets a
        // cue that a second figure is starting, without a new sub-chapter
        // in the outline. The ledes are the chapter intro's own sentences
        // (FDL copy), divided between the two figures.
        {
          title: { en: "A Growing Balance Sheet", fr: "Un bilan en croissance" },
          intro: {
            en: "IDA's balance sheet has grown from about USD 197 billion in 2017 to USD 281 billion in 2025.",
            fr: "Le bilan de l'IDA est passé d'environ 197 milliards d'USD en 2017 à 281 milliards en 2025.",
          },
          charts: [figures.balanceSheetTotalArea],
          passages: [
            {
              intro: {
                en: "Most of it is financed by equity, but equity's share of assets is declining — from over 80% in 2017 to 73% in 2025 — as IDA increasingly borrows to fund its growth.",
                fr: "Il est surtout financé par les fonds propres, mais leur part de l'actif recule, de plus de 80 % en 2017 à 73 % en 2025, à mesure que l'IDA emprunte davantage pour financer sa croissance.",
              },
              charts: [figures.equityShare],
            },
          ],
        },
        {
          title: { en: "Growth and Equity Side by Side", fr: "Croissance et fonds propres côte à côte" },
          intro: {
            en: "Both trends on one figure: the balance sheet grows while equity's share declines.",
            fr: "Les deux tendances sur une seule figure : le bilan grandit tandis que la part des fonds propres recule.",
          },
          charts: [figures.balanceEquityDouble],
        },
      ],
    },
    {
      title: { en: "IDA's Future: Cliff or No Cliff?", fr: "L'avenir de l'IDA : falaise ou pas ?" },
      intro: {
        en: "The ambition for IDA is to maintain an overall disbursement pace similar to the past 10 years. The alternative — the IDA cliff — is flat or declining disbursements (Figure 3).",
        fr: "L'ambition pour l'IDA est de maintenir un rythme global de décaissements comparable à celui des dix dernières années. L'alternative, la falaise de l'IDA, ce sont des décaissements stables ou en baisse (figure 3).",
      },
      subchapters: [
        {
          title: { en: "The Objective", fr: "L'objectif" },
          intro: {
            en: "Maintaining an overall disbursement pace similar to the past decade.",
            fr: "Maintenir un rythme global de décaissements comparable à celui de la dernière décennie.",
          },
          charts: [figures.idaObjective],
        },
        {
          // Text-only on purpose: the layout and the TOC have to handle a
          // sub-chapter without figures.
          title: { en: "The Alternative: The IDA Cliff", fr: "L'alternative : la falaise de l'IDA" },
          intro: {
            en: "The alternative is flat or declining disbursements — the IDA cliff.",
            fr: "L'alternative, ce sont des décaissements stables ou en baisse : la falaise de l'IDA.",
          },
          charts: [],
        },
      ],
    },
    {
      title: { en: "The Largest Fund for Poor Countries", fr: "Le premier fonds pour les pays pauvres" },
      intro: {
        en: "IDA is the largest source of concessional finance for the world's poorest countries: its loans represent 40% of all disbursements to eligible countries, and its grants around 20% of all grants they receive (Figure 4).",
        fr: "L'IDA est la première source de financement concessionnel des pays les plus pauvres du monde : ses prêts représentent 40 % de l'ensemble des décaissements vers les pays éligibles, et ses dons environ 20 % de tous les dons qu'ils reçoivent (figure 4).",
      },
      subchapters: [
        // Figure 4's two steps (loans, then grants) share ONE sub-chapter
        // since 2026-12-21: they AUTOPLAY as one figure (ScrollySection), so
        // they must sit in one figure run. They were split across two
        // sub-chapters as a test of the three-layer Index; the two titles
        // and placeholder ledes are joined here.
        {
          title: { en: "Loans and Grants", fr: "Prêts et dons" },
          intro: "Lorem ipsum dolor sit amet, consectetur adipiscing elit — sed do eiusmod tempor incididunt ut labore.",
          charts: figures.idaLoansAreaSteps,
        },
        {
          // Text-only on purpose: the report must END ON TEXT, never on a
          // figure — a pinned figure running straight into the footer read
          // as the page stopping mid-thought. Placeholder closing copy until
          // FDL's conclusion is in.
          title: { en: "Looking Ahead", fr: "Perspectives" },
          intro: "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.",
          charts: [],
        },
      ],
    },
  ];
  const sections = $derived(assignIds(chapters, lang.v));

  // NUMBERS THE FIGURES: one plain series in reading order — Figure 1, 2,
  // 3… — overriding whatever `number` the figure file carries (the source
  // paper's "Figures 1 & 2", "Figure 4a"…). Every place a number is shown
  // (figure eyebrow, chapter rail, PNG export) reads this one. Figures are
  // copied, not mutated: the data objects are shared module exports.
  function assignIds(chapters, v) {
    let figureCount = 0;
    // Each figure in the current language (localize, $lib/lang).
    const text = (o) => ({ ...o, title: t(o.title), intro: t(o.intro) });
    return chapters.map((chapter, i) => {
      const id = `chapter-${i + 1}`;
      const subchapters = chapter.subchapters.map((sub, k) => {
        // The steps of an AUTOPLAY figure are one figure: a step that follows
        // another autoplay step keeps its number (from main, 2026-12-21:
        // "Figure 4" throughout, not 4, 5).
        const number = (c, j, list) => ({
          ...localize(c, v),
          number: `Figure ${c.autoplay && list[j - 1]?.autoplay ? figureCount : ++figureCount}`,
        });
        const charts = sub.charts.map(number);
        // Each passage's figure run numbers its anchors on from the runs
        // before it (anchorOffset), so the rail's `-chart-<j>` ids hold.
        let offset = charts.length;
        const passages = (sub.passages ?? []).map((p) => {
          const run = { body: LOREM, ...text(p), charts: p.charts.map(number), anchorOffset: offset };
          offset += run.charts.length;
          return run;
        });
        const allCharts = [...charts, ...passages.flatMap((p) => p.charts)];
        return { body: LOREM, ...text(sub), charts, passages, allCharts, id: `${id}-${k + 1}` };
      });
      return { ...text(chapter), id, num: i + 1, subchapters };
    });
  }


  // THE HIGHLIGHTS (from main, 2026-12-21): a short summary between the
  // cover and the first chapter, one item per chapter. DRAFT for Sandra and
  // FDL to review: each line restates its chapter's own copy, one number at
  // most (report-copy skill). Phones and tablets show them as a bulleted
  // list; from lg they run as three columns. Each lead-in links to the
  // sub-chapter that tells the same story at length.
  const highlights = [
    {
      title: { en: "A growing balance sheet", fr: "Un bilan en croissance" },
      text: {
        en: "IDA's balance sheet has grown by more than 40% since 2017, and borrowing finances a growing share of it.",
        fr: "Le bilan de l'IDA a grandi de plus de 40 % depuis 2017, et l'emprunt en finance une part croissante.",
      },
      href: "#chapter-1-1",
    },
    {
      title: { en: "Cliff or no cliff", fr: "Falaise ou pas" },
      text: {
        en: "The ambition is to keep disbursing at the pace of the past decade; the alternative is flat or falling disbursements.",
        fr: "L'ambition est de décaisser au rythme de la dernière décennie ; l'alternative, ce sont des décaissements stables ou en baisse.",
      },
      href: "#chapter-2-1",
    },
    {
      title: { en: "The largest fund for poor countries", fr: "Le premier fonds pour les pays pauvres" },
      text: {
        en: "IDA is the poorest countries' largest source of concessional finance, with around 40% of all they receive.",
        fr: "L'IDA est la première source de financement concessionnel des pays les plus pauvres, avec environ 40 % de tout ce qu'ils reçoivent.",
      },
      href: "#chapter-3-1",
    },
  ];


  // ONE GROUND EVERYWHERE (2026-09-29). Text and pinned figures both sit on
  // base-200, the near-white teal (#f5f7f7). There used to be a white figure
  // surface with a fade painted into each text block's background on the way
  // in and out; together with the rail's highlight changing, the background
  // switching read as noise, so it went. No ramps, no second surface.
</script>

<!-- A text block's lede and body, shared by a sub-chapter and its
     heading-less passages. -->
{#snippet copy(text)}
              {#if text.stat}
                <!-- THE BIG NUMBER (from main): one figure a text block opens
                     on, with what it counts on the line below and its source
                     in the quiet tier. tabular-nums so the digits sit evenly.
                     Not used yet. -->
                <p class="mb-8 text-center md:mb-12 lg:mb-16">
                  <span
                    class="block text-[3.5rem] leading-none font-semibold tracking-[-0.02em] tabular-nums text-base-content sm:text-[5rem] lg:text-[7rem]"
                  >
                    {text.stat.value}
                  </span>
                  <span class="mt-3 block text-[1.0625rem] leading-snug text-base-content/90 md:mt-4 md:text-[1.375rem]">
                    {text.stat.label}
                  </span>
                  {#if text.stat.note}
                    <span class="mt-1 block text-sm text-base-content/55">{text.stat.note}</span>
                  {/if}
                </p>
              {/if}
              {#if text.intro}
                <!-- The lede: one tier above the body from md, full ink,
                     tight leading. On phones it is set exactly as the body
                     (from main, 2026-12-21), so a phone shows two text styles,
                     title and body. Rendered as HTML so it can carry a
                     `mark.accent-mark`; the strings are editorial copy from
                     this file, nothing fetched or user-supplied. -->
                <p
                  class="text-[1.0625rem] leading-[1.6] text-base-content/80 md:text-[1.375rem] md:leading-snug md:text-base-content/90 lg:text-[1.625rem]"
                >
                  {@html text.intro}
                </p>
              {/if}
              <!-- Body copy: 17px with 1.6 leading on phones, 18px with 1.85
                   from md. The /80 stays: base-content is #000000 on this
                   branch and house style rules out pure black under
                   long-form reading (docs/type-rendering.md rule 4). -->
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
  <meta property="og:type" content="website" />
  <meta property="og:title" content={meta.title} />
  <meta property="og:description" content={meta.description} />
  <meta property="og:url" content={page.url.origin + page.url.pathname} />
  <meta property="og:image" content="{page.url.origin}/og-image-fdl-engraving.jpg" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content={meta.title} />
  <meta name="twitter:description" content={meta.description} />
  <meta name="twitter:image" content="{page.url.origin}/og-image-fdl-engraving.jpg" />
</svelte:head>

<!-- The accent dot cursor, which applies to the COVER ONLY: it follows the
     `data-accent-cursor` attribute on Landing.svelte's root section, and the
     report proper keeps the system pointer. Mounts itself only for a real
     mouse — see CursorDot.svelte. Nothing else on the page depends on it. -->
<CursorDot />

<!-- Skip link: the first thing in the tab order, visually hidden until it is
     focused. Without it a keyboard or screen-reader user had to tab the whole
     header — two dropdown triggers, four social links — on the way into the
     report, on every visit. `sr-only focus:not-sr-only` is the standard
     pattern: it takes no space until it is the focused element. -->
<a
  href="#top"
  class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-box focus:bg-base-100 focus:px-4 focus:py-2 focus:font-sans focus:text-sm focus:text-base-content focus:shadow-lg"
>
  {t({ en: "Skip to the report", fr: "Aller au rapport" })}
</a>

<!-- Header and place line take the SAME chapter list and split the job: the
     Index sheet is the outline (chapters and sub-chapters), the place line
     at the left of the header bar names the CURRENT chapter › sub-chapter
     (from main, 2026-12-21; it replaced the left-hand figure rail). -->
<Header {sections} />
<ChapterRail {sections} />

<!-- `main` rather than a bare div: the page had no landmark at all, so
     "jump to main content" had nothing to jump to. tabindex="-1" is what lets
     the skip link above actually move focus here (a container is not focusable
     on its own); it does NOT put the element in the tab order. The id stays
     `top` because Header's logo links to it. -->
<main id="top" tabindex="-1">
  <Landing />

  <div id="charts"></div>

  <!-- HIGHLIGHTS (from main, 2026-12-21): between the cover and the first
       chapter. QUIET on purpose: a heading, then a plain bulleted list, each
       item a bold lead-in running into its sentence, at the body copy's
       size. From lg the section takes the page width, the highlights
       running as three columns, each under a hairline. As tall as its text,
       little air above and below. -->
  <section aria-labelledby="highlights" class="bg-base-200 font-sans text-base-content">
    <div class="mx-auto w-[88vw] max-w-[40rem] py-8 md:py-10 lg:max-w-[80rem] lg:py-12">
      <h2
        id="highlights"
        class="text-[2rem] leading-[1.06] font-semibold tracking-[-0.012em] sm:text-[2.5rem] lg:text-[3rem]"
      >
        {t({ en: "Highlights", fr: "Points clés" })}
      </h2>
      <ul
        class="mt-6 list-disc space-y-4 pl-5 text-[1.0625rem] leading-[1.6] text-base-content/80 marker:text-base-content md:mt-8 md:space-y-5 md:text-lg md:leading-[1.7] lg:mt-12 lg:grid lg:list-none lg:grid-cols-3 lg:gap-x-10 lg:space-y-0 lg:pl-0 lg:text-base lg:leading-[1.65]"
      >
        {#each highlights as h (h.href)}
          <li class="pl-1 lg:block lg:border-t lg:border-base-content/15 lg:pt-5 lg:pl-0">
            <a
              href={h.href}
              class="font-semibold text-base-content decoration-accent decoration-2 underline-offset-[0.2em] hover:underline lg:mb-2 lg:block"
              >{t(h.title)}<span class="lg:hidden">{lang.v === "fr" ? "\u00a0:" : ":"}</span></a
            >
            {t(h.text)}
          </li>
        {/each}
      </ul>
    </div>
  </section>

  {#each sections as section, i (section.id)}
    <!-- The <section> wraps the whole chapter, its figures included: one text
         block per sub-chapter, each followed by its own figure run. Text is
         as tall as its text (docs/house-style.md); only the figure surface in
         ScrollySection sticks. -->
    <section id={section.id} class="font-sans text-base-content">
      <!-- THE CHAPTER OPENER (2026-12-21, Sandra): only the chapter title,
           large, centred, on the report ground — no picture and no gold
           plate (the engraved band with the plate looked odd). Findevlab's
           display type: 32px climbing to 52px, leading 1.06, a hair of
           negative tracking so a two-line title reads as one object. As tall
           as its text plus its air, like every text block. -->
      <div class="bg-base-200 px-[6vw] pt-20 pb-2 lg:pt-32">
        <h2
          class="mx-auto max-w-200 text-center text-[2rem] leading-[1.06] font-semibold tracking-[-0.012em] text-balance sm:text-[2.5rem] lg:text-[3.25rem]"
        >
          {section.title}
        </h2>
      </div>
      {#each section.subchapters as sub (sub.id)}
        <!-- data-surface marks the sub-chapter's text block; ChapterRail
             reads it to tell which sub-chapter the reader is in. -->
        <div class="bg-base-200" data-surface="text">
          <!-- PHONES (from main): no padding below copy that a figure follows
               (the figure screen opens with its own air); text before a
               chapter band or the ending keeps pb-14. -->
          <div class="mx-auto w-[88vw] max-w-200 pt-14 lg:py-28 {sub.charts.length > 0 ? 'pb-0' : 'pb-14'}">
            <!-- The id is on this wrapper so an Index jump lands on the
                 sub-chapter title; scroll-mt keeps it clear of the fixed
                 header. -->
            <div id={sub.id} class="scroll-mt-20 lg:scroll-mt-24">
              <!-- Sub-chapter title: centred and underlined, findevlab's
                   running subtitle. -->
              <h3
                class="text-center text-xl leading-tight font-medium text-balance underline decoration-1 underline-offset-[0.2em] md:text-2xl lg:text-[2rem]"
              >
                {sub.title}
              </h3>

              <div class="mx-auto mt-6 max-w-[40rem] md:mt-10 lg:mt-14">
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

<!-- THE ENDING SCREEN (2026-09-30), at every size. The last sub-chapter's
     text ends on its own natural height; the next scroll brings a screen of
     its own, a bookend to the cover: the same ground, nothing above but
     empty space, then the colophon the report closes on — title, publisher
     and year, and the two actions ("option C", picked 2026-09-30 from six
     endings). Ending screen + footer together fill exactly one small
     viewport (min-h-svh, like the cover), so the footer sits on the bottom
     edge and the colophon is centred in the room above it.
     STACKED AT EVERY SIZE — title, publisher · year, then the buttons —
     on the left edge of the chapter text's column (88vw, max 40rem). The
     type scales up from md so the block holds a desktop screen: the title
     goes 20 → 32 → 44px, near the chapter titles (52px at lg). (It was a
     row from md, title left and buttons right, at phone type size: on a
     desktop screen it read as too small, 2026-09-30.) The buttons keep
     their size.
     data-report-end tells ChapterRail to leave here rather than at the
     footer. -->
<div class="flex min-h-svh flex-col bg-base-200">
  <!-- The screen splits at every size: the colophon in the upper part, then
       the cover engraving's whole panorama as a low band filling the rest
       down to the footer ("option E", picked 2026-09-30 from six ending
       images) — fjord to cliff, the figure small and far right with its 2030
       tag. On a phone the band's crop shows the middle of the panorama; the
       figure and tag stay in view. -->
  <section
    data-report-end
    aria-label="End of report"
    class="flex flex-1 flex-col font-sans text-base-content"
  >
    <div class="pt-[16svh] pb-10 md:pt-[22svh] md:pb-12">
    <div
      class="mx-auto flex w-[88vw] max-w-[40rem] flex-col gap-6 md:gap-8 lg:gap-10"
    >
      <div>
        <p
          class="text-xl leading-snug font-medium text-balance md:text-[2rem] md:leading-[1.15] lg:text-[2.75rem] lg:leading-[1.1] lg:tracking-[-0.012em]"
        >
          {t(reportTitle)}
        </p>
        <p class="mt-1.5 text-sm text-base-content/55 md:mt-3 md:text-base lg:text-lg">
          Finance for Development Lab · 2026
        </p>
      </div>
      <!-- "Full report" is an exact copy of the figures' PNG button
           (FigureFooter.svelte) — outline = download. "More from FDL" is the
           Index button's twin (Header.svelte) — soft fill = opens something;
           new tab, so the report stays open. EQUAL WIDTH: the stack is w-max
           and stretches both to the wider one, labels centred; both 32px
           tall at every size (Full report does not shrink on phones like the
           PNG button, so the pair stays matched). -->
      <div class="flex w-max shrink-0 flex-col items-stretch gap-2.5">
        <a
          href={pdfHref}
          download
          class="group inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-base-content/28 px-4 font-sans text-xs tracking-wide text-base-content/75 transition-colors duration-200 hover:border-accent hover:text-base-content active:border-accent active:text-base-content"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" class="size-3.5 text-base-content">
            <path fill-rule="evenodd" d="M10 3a.75.75 0 0 1 .75.75v6.19l1.72-1.72a.75.75 0 1 1 1.06 1.06l-3 3a.75.75 0 0 1-1.06 0l-3-3a.75.75 0 1 1 1.06-1.06l1.72 1.72V3.75A.75.75 0 0 1 10 3ZM3.75 13a.75.75 0 0 1 .75.75v1.5c0 .414.336.75.75.75h9.5a.75.75 0 0 0 .75-.75v-1.5a.75.75 0 0 1 1.5 0v1.5A2.25 2.25 0 0 1 14.75 17h-9.5A2.25 2.25 0 0 1 3 14.75v-1.5a.75.75 0 0 1 .75-.75Z" clip-rule="evenodd" />
          </svg>
          <!-- Plain text, no roll (as on main, Sandra 2026-12-21): only the
               outline reacts on hover, turning gold. -->
          <span>{t({ en: "Full report", fr: "Rapport complet" })}</span>
        </a>
        <a
          href={fdlHref}
          target="_blank"
          rel="noopener"
          class="group h-8 cursor-pointer rounded-md bg-base-content/6 px-4 py-1.5 text-center font-display text-sm tracking-wide text-base-content uppercase transition-colors duration-200 hover:bg-accent hover:text-accent-content active:bg-accent active:text-accent-content"
        >
          <RollText text={t({ en: "More from FDL", fr: "Plus de FDL" })} />
        </a>
      </div>
    </div>
    </div>

    <!-- THE BAND. The crop is the photo's full width over the horizon, ridge,
         fjord and cliff (y 110–840). The top starts in the empty sky, so
         there is always room above the figure for its 2030 tag (it was
         clipped on real phones when the crop started at y 200); the fade
         at the top dissolves only that sky and the far horizon, and the
         other three edges fade softly. min-h keeps it a real band on a short or crowded
         screen. Decorative: the colophon above says what the page is, so
         the canvas's label stays short. -->
    <div class="relative min-h-[30svh] flex-1 md:min-h-[34svh]">
      <CoverEngraving
        lens
        motif="curve"
        crop={{ x: 0, y: 330, w: 2000, h: 999 }}
        focusU={0.62}
        fade={{ top: 0.1, bottom: 0.12, left: 0.05, right: 0.05 }}
        label="Line engraving of the cover's curve, a slope rising to the right and dropping sheer at a gold 2030 marker"
      />
    </div>
  </section>

  <Footer />
</div>
