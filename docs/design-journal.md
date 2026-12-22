# Design journal

What I noticed in a report, why it happened, the principle behind it, and
what changed. One entry per lesson, newest first. The full rules live in the
skills and in [house-style.md](house-style.md); this is the story of how each
one was found, to learn from.

---

## 2026-12-22 · The subtitle that shrank without changing

**Report:** Global Justice (`main`)

**What I noticed.** After making the axis labels and annotations bigger and
easier to read, the figure subtitles looked smaller than before.

**Why it happened.** The subtitle hadn't changed: it was 14px all along. The
chart text grew from 12px light to 14px regular, so the subtitle and the
labels inside the chart became the same size. When two levels are the same
size, the eye can't rank them, and the text sitting in open space, the labels
in the plot, wins. The subtitle didn't shrink; it lost its rank.

**The principle.** *Hierarchy is relative.* A size is never right or wrong on
its own, only against its neighbours. Each level of text needs one clear step
from the next (about 1.15 to 1.35 times the size), and the subtitle must
always be the second-biggest text in the figure. Making one level bigger can
break the level above it, so check the neighbours whenever one size changes.

**What the newsrooms do.** I compared the Financial Times and Reuters Graphics
from their own published chart code:

- **FT** separates title and subtitle by *colour*: the subtitle is a warm grey
  in the same regular weight. All chart text (axis, annotations, legend) is
  one size and one dark grey.
- **Reuters** separates them by *weight*: the subtitle is light, in the same
  ink as the title.
- Both keep the subtitle clearly above the chart text, and the source smallest
  and greyest.

Bloomberg and McKinsey couldn't be read: their sites block automated
visitors. Inspecting their charts in the browser is the way to add them later.

**What I chose.** Option C, the Reuters way, picked from a rendered comparison
of four options on Figure 2.

| Level | Before (desktop / phone) | After (desktop / phone) |
| --- | --- | --- |
| Subtitle | 14 regular / 12 regular | **16 light / 14 light** |
| Legend | 12 light / 12 light | **14 regular / 12 regular** |
| Chart text, title, source | unchanged | unchanged |

The subtitle now also changes size at the same breakpoint as the chart text
(`lg`), so the step between them holds at every screen width. The PNG export
follows the same values.

**Where the rule lives now.** `dataviz` skill:
[references/typography.md](../.claude/skills/dataviz/references/typography.md),
with nine rules, the reason for each, and the FT and Reuters values.
Improvements register row 36.

**Read more.**

- [What to consider when using text in data visualizations](https://www.datawrapper.de/blog/text-in-data-visualizations) (Datawrapper blog): the jobs of title, description, labels and notes, and how to style each.
- [Which fonts to use for your charts and tables](https://www.datawrapper.de/blog/fonts-for-data-visualization) (Datawrapper blog): what makes a typeface work at small chart sizes.
- [Point size](https://practicaltypography.com/point-size.html) (Butterick's Practical Typography): how to choose text sizes for the screen, and why a small change in size is already enough.
- [Type Scale](https://typescale.com/): try ratios between levels and see them set live.
- [Reuters graphics-components](https://github.com/reuters-graphics/graphics-components): Reuters' open design system; the type scale is in `src/components/Theme/themes/common.js`.
- [FT chart-doctor](https://github.com/Financial-Times/chart-doctor): the FT graphics team's teaching material, including the Visual Vocabulary.
