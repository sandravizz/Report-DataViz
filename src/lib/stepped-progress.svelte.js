// TRIGGERED, TIMED MOVES (paris-demo, Sandra 2026-11-20: readers found the
// scrubbed morphs "messy": scroll fast and a move flashes past, scroll slowly
// and nothing happens for a long time).
//
// A scroll-driven panel computes every shape from one number, its figure
// progress (0 → 1). Before this, that number WAS the scroll position, so
// every move was scrubbed. This helper puts a clock between the two:
//
// - Between moves (the rests), the played progress follows the scroll
//   exactly, so the timed fades and the text notes keep their thresholds.
// - Scroll INTO a move and it plays to its end over a fixed time (`ms`),
//   however fast or slow the reader scrolls, and whether they stop or not.
// - Scroll back up through it and it plays back to its start the same way.
//   A reverse needs a real scroll back (REVERSE of the move's scroll span),
//   so a small bounce of the trackpad does not flip it.
// - Several moves passed at once (a fast fling, a jump from the Index) play
//   one after another, faster (QUEUED_MS); more than SNAP_AFTER at once snap.
// - prefers-reduced-motion: the moves snap.
//
// The panel's maths does not change: it reads `played.current` where it
// read the scroll progress. Moves are [from, to] or [from, to, ms] in
// progress fractions — the figure's own `stages`.
//
// Doc: docs/sticky-scroll-explainer.md ("Triggered moves").
import { untrack } from "svelte";
import { MediaQuery } from "svelte/reactivity";

export const MOVE_MS = 1000;
const QUEUED_MS = 450;
const SNAP_AFTER = 3;
const REVERSE = 0.4;

export function steppedProgress(getRaw, getMoves) {
  const reduced = new MediaQuery("prefers-reduced-motion: reduce");
  let current = $state(untrack(getRaw));
  let target = untrack(getRaw);
  let moves = [];
  let latch = null; // { move, to: "end" | "start", extreme }
  let lastRaw = target;
  let frame = 0;
  let lastTime = 0;

  const span = (m) => m[1] - m[0];
  const inside = (m, v) => v > m[0] && v < m[1];

  function pickTarget(raw) {
    const m = moves.find((mv) => inside(mv, raw));
    if (!m) {
      latch = null;
      return raw;
    }
    if (latch?.move !== m) {
      // Entering from below plays it forwards, from above backwards; landing
      // in the middle (a resize, a reload) goes to the nearer end.
      const to =
        lastRaw <= m[0] ? "end" : lastRaw >= m[1] ? "start" : raw - m[0] >= span(m) / 2 ? "end" : "start";
      latch = { move: m, to, extreme: raw };
    } else if (latch.to === "end") {
      latch.extreme = Math.max(latch.extreme, raw);
      if (raw < latch.extreme - REVERSE * span(m)) latch = { move: m, to: "start", extreme: raw };
    } else {
      latch.extreme = Math.min(latch.extreme, raw);
      if (raw > latch.extreme + REVERSE * span(m)) latch = { move: m, to: "end", extreme: raw };
    }
    return latch.to === "end" ? m[1] : m[0];
  }

  // Moves between d and t, for the queue and the snap.
  const movesBetween = (d, t) =>
    moves.filter((m) => (t > d ? m[1] > d && m[0] < t : m[0] < d && m[1] > t)).length;

  // Walks `d` towards `t`: through rests at once, through a move at its speed,
  // spending `dt` milliseconds.
  function advance(d, t, dt) {
    if (reduced.current || movesBetween(d, t) > SNAP_AFTER) return t;
    for (let guard = 0; guard < 64 && d !== t; guard++) {
      const up = t > d;
      const m = moves.find((mv) => (up ? mv[0] <= d && d < mv[1] : mv[0] < d && d <= mv[1]));
      if (!m) {
        // A rest: jump to the next move's edge, or to the target.
        const edges = moves.map((mv) => (up ? mv[0] : mv[1])).filter((e) => (up ? e > d : e < d));
        const edge = edges.length ? (up ? Math.min(...edges) : Math.max(...edges)) : t;
        d = up ? Math.min(t, edge) : Math.max(t, edge);
        continue;
      }
      if (dt <= 0) break;
      const queued = up ? t > m[1] : t < m[0];
      const ms = queued ? QUEUED_MS : (m[2] ?? MOVE_MS);
      const speed = span(m) / ms;
      const next = up ? Math.min(d + speed * dt, m[1], t) : Math.max(d - speed * dt, m[0], t);
      dt -= Math.abs(next - d) / speed;
      d = next;
    }
    return d;
  }

  function tick(now) {
    const dt = Math.min(64, now - lastTime);
    lastTime = now;
    current = advance(current, target, dt);
    frame = current !== target ? requestAnimationFrame(tick) : 0;
  }

  $effect(() => {
    const raw = getRaw();
    moves = (getMoves() ?? [])
      .filter((m) => m && Number.isFinite(m[0]) && Number.isFinite(m[1]) && m[1] > m[0])
      .sort((a, b) => a[0] - b[0]);
    reduced.current;
    untrack(() => {
      target = pickTarget(raw);
      lastRaw = raw;
      current = advance(current, target, 0);
      if (current !== target && !frame) {
        lastTime = performance.now();
        frame = requestAnimationFrame(tick);
      }
    });
  });

  $effect(() => () => {
    cancelAnimationFrame(frame);
    frame = 0;
  });

  return {
    get current() {
      return current;
    },
  };
}
