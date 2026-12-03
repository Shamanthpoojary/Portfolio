import { useEffect, useState } from "react";
import {
  collectObstacles,
  farEnough,
  fontsLoaded,
  insertComponent,
  isClear,
  leftEdge,
  pathLength,
  rightEdgeIn,
  rnd,
  rowGaps,
  toPath,
} from "../lib/pcbRouter";

// Decorative animated PCB traces behind the hero. Purely visual, aria-hidden.
//
// Traces are routed around the hero's text (see lib/pcbRouter.js): some run
// through the narrow gaps between lines of text, the rest fill the margins
// and the open space beside the content. Nothing is drawn under text. Routes
// are built in the browser from the measured layout and rebuilt on resize, so
// the server renders an empty layer and the traces draw in after load.

const MARGIN = 20; // routes start/end this far outside the section
const PULSE_PX = 28; // length of every travelling pulse

// Straight run across a gap between text rows, with an optional 45° jog in
// the open area right of the content.
function gapRoute(gap, w, obstacles) {
  const y = gap.mid;
  const pts = [[-MARGIN, y]];
  const clearFrom = rightEdgeIn(obstacles, y - 80, y + 80);
  if (Math.random() < 0.6 && clearFrom + 80 < w - 60) {
    const x1 = rnd(clearFrom + 30, w - 60);
    const d = rnd(20, 90) * (Math.random() < 0.5 ? -1 : 1);
    pts.push([x1, y], [x1 + Math.abs(d), y + d], [w + MARGIN, y + d]);
  } else {
    pts.push([w + MARGIN, y]);
  }
  return pts;
}

// Random orthogonal route with 45° jogs, entering from one edge. It either
// runs off the far side or stops on a via pad part-way across: shorter
// routes pack in far better under the minimum-spacing rule.
function randomRoute(w, h) {
  const horizontal = Math.random() < 0.55;
  const runs = 1 + Math.floor(Math.random() * 3); // straight runs before stopping
  const pts = [];
  if (horizontal) {
    const fromLeft = Math.random() < 0.5;
    let x = fromLeft ? -MARGIN : w + MARGIN;
    let y = rnd(30, h - 30);
    const s = fromLeft ? 1 : -1;
    pts.push([x, y]);
    for (let k = 0; k < runs && (fromLeft ? x < w + MARGIN : x > -MARGIN); k++) {
      x += s * rnd(120, 420);
      pts.push([x, y]);
      if (k === runs - 1) break;
      const d = rnd(20, 70) * (Math.random() < 0.5 ? -1 : 1);
      x += s * Math.abs(d);
      y += d;
      pts.push([x, y]);
    }
  } else {
    const fromTop = Math.random() < 0.5;
    let x = rnd(30, w - 30);
    let y = fromTop ? -MARGIN : h + MARGIN;
    const s = fromTop ? 1 : -1;
    pts.push([x, y]);
    for (let k = 0; k < runs && (fromTop ? y < h + MARGIN : y > -MARGIN); k++) {
      y += s * rnd(90, 300);
      pts.push([x, y]);
      if (k === runs - 1) break;
      const d = rnd(20, 60) * (Math.random() < 0.5 ? -1 : 1);
      y += s * Math.abs(d);
      x += d;
      pts.push([x, y]);
    }
  }
  return pts;
}

function build(w, h, obstacles) {
  const want = w < 640 ? 7 : 14;
  const routes = [];

  // A few traces threaded through the gaps between rows of text.
  const gaps = rowGaps(obstacles, 10).sort(() => Math.random() - 0.5);
  for (const gap of gaps.slice(0, w < 640 ? 2 : 4)) {
    for (let tries = 0; tries < 6; tries++) {
      const pts = gapRoute(gap, w, obstacles);
      if (isClear(pts, obstacles) && farEnough(pts, routes)) {
        routes.push(pts);
        break;
      }
    }
  }
  const gapCount = routes.length;

  // Fill the rest from random routes, keeping only those that miss all text.
  const left = obstacles.length ? leftEdge(obstacles) : w;
  for (let tries = 0; tries < 2500 && routes.length < want; tries++) {
    const pts = randomRoute(w, h);
    if (!isClear(pts, obstacles) || !farEnough(pts, routes)) continue;
    // Don't let several routes hug the same narrow left margin.
    if (pts.every((p) => p[0] < left) && routes.filter((r) => r.every((p) => p[0] < left)).length >= 2) continue;
    routes.push(pts);
  }

  // Bends get a pad, as on a real board, and so does a route that stops
  // part-way across (its via); off-screen ends don't.
  const onScreen = ([x, y]) => x > 0 && x < w && y > 0 && y < h;
  const traces = routes.map((pts) => {
    const last = pts[pts.length - 1];
    const pads = pts.slice(1, -1).filter((_, k) => k % 2 === 1).slice(0, 3);
    return { pts, pads: onScreen(last) ? [...pads, last] : pads, comp: null };
  });

  // A few components where there is plenty of room: the trace runs through a
  // resistor zigzag or inductor coil, so the pulse does too. Never on the
  // traces threaded between lines of text (those are numbered first).
  const maxComps = w < 640 ? 1 : 3;
  const counts = { R: 0, L: 0 };
  const candidates = traces.slice(gapCount).sort(() => Math.random() - 0.5);
  for (const t of candidates) {
    if (counts.R + counts.L >= maxComps) break;
    const kind = counts.R <= counts.L ? "R" : "L";
    const placed = insertComponent(t.pts, obstacles, kind, w, h);
    // The zigzag/coil bulges sideways; keep it MIN_GAP from other traces too.
    const others = traces.filter((o) => o !== t).map((o) => o.pts);
    if (!placed || !farEnough(placed.pts, others)) continue;
    counts[kind] += 1;
    t.pts = placed.pts;
    t.comp = { ...placed.comp, name: `${kind}${counts[kind]}` };
    t.pads = [...t.pads, placed.comp.start, placed.comp.end];
  }

  // A trace may start at a test-point pad but must never end on one: the
  // pulse has to finish somewhere real. So every trace that stops part-way
  // across ends in a GND symbol (a trace heading down grounds where it
  // ends; one running sideways first drops a short stub), placed only where
  // the symbol is clear of the text and of other traces. If a GND doesn't
  // fit there, the trace is reversed instead: it starts at that pad and its
  // pulse flows out to the edge.
  const maxGnd = w < 640 ? 2 : 5;
  let grounds = 0;
  const tryGround = (t) => {
    const n = t.pts.length;
    const [ex, ey] = t.pts[n - 1];
    const [px, py] = t.pts[n - 2];
    let pts = t.pts;
    let gx = ex;
    let gy = ey;
    if (px === ex && ey > py) {
      // already heading down
    } else if (py === ey) {
      gy = ey + 18;
      pts = [...t.pts, [ex, gy]];
    } else {
      return false;
    }
    const bars = [
      [[gx - 10, gy], [gx + 10, gy]],
      [[gx - 6.5, gy + 5], [gx + 6.5, gy + 5]],
      [[gx - 3, gy + 10], [gx + 3, gy + 10]],
    ];
    const box = { l: gx - 16, r: gx + 16, t: gy - 4, b: gy + 18 };
    if (box.l < 10 || box.r > w - 10 || box.b > h * 0.85) return false;
    if (obstacles.some((o) => o.l < box.r && o.r > box.l && o.t < box.b && o.b > box.t)) return false;
    const others = traces.filter((o) => o !== t).map((o) => o.pts);
    if (!bars.every((b) => farEnough(b, others, 18)) || !farEnough(pts, others)) return false;
    t.pts = pts;
    t.gnd = [gx, gy];
    t.pads = t.pads.filter(([x, y]) => !(x === ex && y === ey));
    return true;
  };
  for (const t of [...traces].sort(() => Math.random() - 0.5)) {
    if (!onScreen(t.pts[t.pts.length - 1])) continue;
    if (grounds < maxGnd && !t.comp && tryGround(t)) {
      grounds += 1;
    } else {
      t.pts = [...t.pts].reverse(); // start at the pad, run out to the edge
    }
  }

  // One pulse at a time per trace, always PULSE_PX long: it travels the trace
  // (about 260px/s, 2.2–7s per trip), then the trace rests for the rest of
  // the cycle (travel is 60% of it). The gap after the pulse is the trace
  // length plus the resting distance, so only one pulse is ever on a trace.
  // The pulse path's pathLength makes one unit = pulse + gap, and the CSS
  // animation slides the pattern by exactly 1 unit per cycle.
  return traces.map((t, i) => {
    const len = pathLength(t.pts);
    const travel = Math.min(7, Math.max(2.2, len / 260));
    const cycle = travel / 0.6;
    const period = (len / travel) * cycle; // px covered in one cycle
    return {
      id: i,
      d: toPath(t.pts),
      pads: t.pads,
      comp: t.comp,
      gnd: t.gnd,
      units: len / period,
      dash: PULSE_PX / period,
      gap: (period - PULSE_PX) / period,
      dur: cycle,
      delay: -rnd(0, cycle), // start mid-cycle so traces don't pulse in step
      draw: i * 0.08,
    };
  });
}

export default function CircuitBackground({ containerRef, className = "" }) {
  const [layout, setLayout] = useState(null);

  useEffect(() => {
    const container = containerRef?.current;
    if (!container) return;
    let cancelled = false;
    let timer;

    const route = () => {
      if (cancelled) return;
      const c = container.getBoundingClientRect();
      const obstacles = collectObstacles(container);
      setLayout({ w: c.width, h: c.height, traces: build(c.width, c.height, obstacles) });
    };

    // Wait for the name's font and the hero's entrance animations to settle,
    // so the text is measured where it finally sits.
    let started = false;
    fontsLoaded().then(() => {
      timer = setTimeout(() => {
        started = true;
        route();
      }, 1200);
    });

    // Re-route whenever the hero or its content changes size: window
    // resizes, a late font swap re-wrapping the name, and so on.
    let last = "";
    const observer = new ResizeObserver(() => {
      const r = container.getBoundingClientRect();
      const inner = container.querySelector('[data-obstacle="name"]')?.getBoundingClientRect();
      const key = `${Math.round(r.width)}x${Math.round(r.height)}:${inner ? Math.round(inner.height) : 0}`;
      if (key === last) return;
      last = key;
      if (!started) return;
      clearTimeout(timer);
      timer = setTimeout(route, 250);
    });
    observer.observe(container);
    const nameEl = container.querySelector('[data-obstacle="name"]');
    if (nameEl) observer.observe(nameEl);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      observer.disconnect();
    };
  }, [containerRef]);

  return (
    <svg
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      viewBox={layout ? `0 0 ${layout.w} ${layout.h}` : undefined}
      aria-hidden="true"
    >
      <defs>
        <filter id="signal-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {layout?.traces.map((t) => (
        <g key={`${layout.w}-${t.id}`}>
          <path d={t.d} pathLength="1" className="bg-trace" style={{ animationDelay: `${t.draw}s` }} />
          <path
            d={t.d}
            pathLength={t.units}
            className="bg-pulse"
            filter="url(#signal-glow)"
            style={{
              strokeDasharray: `${t.dash} ${t.gap}`,
              animationDelay: `${t.delay}s`,
              animationDuration: `${t.dur}s`,
            }}
          />
          {t.gnd && (
            <g className="bg-gnd">
              <line x1={t.gnd[0] - 10} y1={t.gnd[1]} x2={t.gnd[0] + 10} y2={t.gnd[1]} />
              <line x1={t.gnd[0] - 6.5} y1={t.gnd[1] + 5} x2={t.gnd[0] + 6.5} y2={t.gnd[1] + 5} />
              <line x1={t.gnd[0] - 3} y1={t.gnd[1] + 10} x2={t.gnd[0] + 3} y2={t.gnd[1] + 10} />
            </g>
          )}
          {t.comp && (
            <text
              x={t.comp.label[0]}
              y={t.comp.label[1]}
              className="bg-comp-label"
              textAnchor={t.comp.vertical ? "start" : "middle"}
              dominantBaseline={t.comp.vertical ? "middle" : "auto"}
            >
              {t.comp.name}
            </text>
          )}
          {t.pads.map(([cx, cy], k) => (
            <circle
              key={k}
              cx={cx}
              cy={cy}
              r="2.6"
              className="bg-pad"
              style={{ animationDelay: `${(t.id * 0.18 + k * 0.4).toFixed(2)}s` }}
            />
          ))}
        </g>
      ))}
    </svg>
  );
}
