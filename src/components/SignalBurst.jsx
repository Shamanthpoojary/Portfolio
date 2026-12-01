import { useEffect, useState } from "react";
import {
  collectObstacles,
  fontsLoaded,
  isClear,
  nameBox,
  pathLength,
  rightEdgeIn,
  rnd,
  toPath,
} from "../lib/pcbRouter";

// One-time intro: a burst of short PCB traces fanning out from the name, each
// carrying a glowing pulse that ends on a pad, as if the name had just been
// powered up and started driving its outputs. It plays once, fades, and
// leaves the regular CircuitBackground running underneath.
//
// Routes are generated in the browser from the name's measured position, so
// the server and client render the same (empty) markup and nothing shifts.

const BURST_MS = 4200;

// The name sits on the left of the hero with open space to its right, so
// most routes head right. Every route is checked against the hero's text
// (lib/pcbRouter.js) and thrown away if it would cross any of it; traces
// leaving the bottom of the name drop into the narrow gap above the role
// line, run right along it past the text, and only then fan out.

// Leaves the right end of the name and runs into the open space.
function rightRoute(n, w) {
  const x = n.r + 5;
  const y = rnd(n.t + 3, n.b - 3);
  const out = rnd(14, 50);
  const jog = rnd(10, 90) * (Math.random() < 0.5 ? -1 : 1);
  const run = rnd(0.25, 0.9) * Math.max(120, w - n.r);
  return [
    [x, y],
    [x + out, y],
    [x + out + Math.abs(jog), y + jog],
    [x + out + Math.abs(jog) + run, y + jog],
  ];
}

// Leaves the top of the name, jogs right, then either keeps rising or turns
// into a long run to the right.
function topRoute(n, w) {
  const x = rnd(n.l + 6, n.r - 6);
  const y = n.t - 4;
  const out = rnd(12, 50);
  const jog = Math.random() < 0.8 ? rnd(16, 110) : -rnd(16, 50);
  const y2 = y - out - Math.abs(jog);
  if (Math.random() < 0.5) {
    return [[x, y], [x, y - out], [x + jog, y2], [x + jog, y2 - rnd(60, 300)]];
  }
  const rise = rnd(10, 60);
  const turn = rnd(14, 40);
  const y3 = y2 - rise - turn;
  return [
    [x, y],
    [x, y - out],
    [x + jog, y2],
    [x + jog, y2 - rise],
    [x + jog + turn, y3],
    [x + jog + turn + rnd(0.25, 0.8) * Math.max(120, w - x), y3],
  ];
}

// Leaves the bottom of the name into the gap above the next line of text,
// runs right inside that gap until it is clear of the text below, then drops
// into the open space (or carries straight on to the edge).
function bottomGapRoute(n, w, obstacles) {
  const x = rnd(n.l + 6, n.r - 6);
  const y = n.b + 4;
  const below = obstacles
    .filter((o) => !o.name && o.t > n.b && o.l < x && o.r > x)
    .reduce((m, o) => Math.min(m, o.t), Infinity);
  const nameFloor = n.b + 7; // padded name box
  if (!Number.isFinite(below) || below - nameFloor < 3) return null;
  const gy = (nameFloor + below) / 2;
  const c = Math.min(6, gy - y - 1);
  const pts = [[x, y], [x, gy - c], [x + c, gy]];
  if (Math.random() < 0.3) {
    pts.push([w + 20, gy]);
    return pts;
  }
  const d = rnd(16, 60);
  const run = rnd(60, 320);
  const clearX = rightEdgeIn(obstacles.filter((o) => !o.name), gy + 1, gy + d + run);
  const xr = Math.max(x + c + 20, clearX + rnd(14, 120));
  pts.push([xr, gy], [xr + d, gy + d], [xr + d, gy + d + run]);
  return pts;
}

// A short spur into the left margin.
function leftRoute(n) {
  const x = n.l - 5;
  const y = rnd(n.t + 3, n.b - 3);
  const out = rnd(10, 40);
  const jog = rnd(10, 40) * (Math.random() < 0.5 ? -1 : 1);
  return [[x, y], [x - out, y], [x - out - Math.abs(jog), y + jog], [x - out - Math.abs(jog) - rnd(30, 140), y + jog]];
}

function makeTraces(n, w, obstacles) {
  const want = w < 640 ? 18 : 36;
  const routes = [];
  for (let tries = 0; tries < want * 40 && routes.length < want; tries++) {
    const r = Math.random();
    const pts =
      r < 0.35 ? rightRoute(n, w) : r < 0.65 ? topRoute(n, w) : r < 0.95 ? bottomGapRoute(n, w, obstacles) : leftRoute(n);
    if (pts && isClear(pts, obstacles, { skipFirst: true })) routes.push(pts);
  }
  return routes.map((pts, i) => ({
    id: i,
    d: toPath(pts),
    end: pts[pts.length - 1],
    delay: rnd(0, 0.55),
    // Similar pulse speed on every trace, so long runs take longer.
    dur: Math.min(2.4, Math.max(0.9, pathLength(pts) / 520)),
  }));
}

export default function SignalBurst({ targetRef, containerRef, active }) {
  const [burst, setBurst] = useState(null);

  useEffect(() => {
    if (!active) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    let cancelled = false;
    let done;

    // Wait for the segment font: the fallback font has a different width, so
    // measuring before it loads puts the burst in the wrong place.
    fontsLoaded().then(() => {
      const container = containerRef.current;
      if (cancelled || !container || !targetRef.current) return;

      // The name's letters only (not the full-width <h1> box), plus every
      // other piece of hero text the traces must not cross.
      const name = nameBox(container);
      if (!name) return;
      const c = container.getBoundingClientRect();
      const obstacles = collectObstacles(container);

      setBurst({ w: c.width, h: c.height, traces: makeTraces(name, c.width, obstacles) });
      done = setTimeout(() => setBurst(null), BURST_MS);
    });

    return () => {
      cancelled = true;
      clearTimeout(done);
    };
  }, [active, containerRef, targetRef]);

  if (!burst) return null;

  return (
    <svg
      className="signal-burst pointer-events-none absolute inset-0 h-full w-full"
      width={burst.w}
      height={burst.h}
      viewBox={`0 0 ${burst.w} ${burst.h}`}
      aria-hidden="true"
    >
      <defs>
        <filter id="burst-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {burst.traces.map((t) => (
        <g key={t.id}>
          <path
            d={t.d}
            pathLength="1"
            className="burst-trace"
            style={{ animationDelay: `${t.delay}s`, animationDuration: `${t.dur + 1.2}s` }}
          />
          <path
            d={t.d}
            pathLength="1"
            className="burst-pulse"
            filter="url(#burst-glow)"
            style={{ animationDelay: `${t.delay}s`, animationDuration: `${t.dur}s` }}
          />
          <circle
            cx={t.end[0]}
            cy={t.end[1]}
            r="2.6"
            className="burst-pad"
            style={{ animationDelay: `${t.delay + t.dur * 0.92}s` }}
          />
        </g>
      ))}
    </svg>
  );
}
