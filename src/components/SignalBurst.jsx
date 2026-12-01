import { useEffect, useState } from "react";
import {
  collectObstacles,
  farEnough,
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

// Traces leave the name like a real PCB fan-out: start points evenly spaced
// along the top edge, so neighbouring traces stay at least MIN_GAP apart and
// never cross. The rightmost ones turn right in nested steps (the leftmost of
// them climbs highest and passes over the rest), stacked one pitch apart;
// the others rise straight up and stop on a pad below whatever text is
// above them. One trace each leaves the right end, runs through the gap
// under the name, and spurs into the left margin. Every route is also
// checked against the hero's text (lib/pcbRouter.js).
const PITCH = 30; // spacing between neighbouring burst traces (>= MIN_GAP)
const TURN = 14; // size of each 45° chamfer
const TOP_MARGIN = 24; // keep turned traces this far below the section top
const RIGHT_SHARE = 0.7; // share of the top fan that turns right

// Nearest obstacle bottom above (x, y), so a rising trace can stop short of it.
function ceilingAt(x, y, obstacles) {
  return obstacles
    .filter((o) => !o.name && o.b < y && o.l < x && o.r > x)
    .reduce((m, o) => Math.max(m, o.b), 0);
}

function topFan(n, w, obstacles) {
  const y0 = n.t - 4;
  const xs = [];
  for (let x = n.l + 12; x <= n.r - 8; x += PITCH) xs.push(x);

  // How many nested right turns fit between the name and the section top.
  const room = Math.floor((y0 - TURN - 18 - TOP_MARGIN) / PITCH) + 1;
  const nRight = Math.max(0, Math.min(room, Math.round(xs.length * RIGHT_SHARE)));
  const straight = xs.slice(0, xs.length - nRight);
  const right = xs.slice(xs.length - nRight);

  const routes = [];
  for (const x of straight) {
    const stop = Math.max(ceilingAt(x, y0, obstacles) + 14, y0 - rnd(60, 220), TOP_MARGIN);
    if (y0 - stop >= 24) routes.push([[x, y0], [x, stop]]);
  }
  right.forEach((x, j) => {
    const rise = 18 + (right.length - 1 - j) * PITCH; // leftmost climbs highest
    const yh = y0 - rise - TURN;
    const end = rnd(Math.max(x + 120, w * 0.5), w - 40);
    routes.push([[x, y0], [x, y0 - rise], [x + TURN, yh], [end, yh]]);
  });
  return routes;
}

// Leaves the right end of the name and runs into the open space.
function rightRoute(n, w) {
  const x = n.r + 5;
  const y = (n.t + n.b) / 2;
  const out = 20;
  const drop = rnd(20, 60);
  return [
    [x, y],
    [x + out, y],
    [x + out + drop, y + drop],
    [rnd(Math.max(x + out + drop + 100, w * 0.55), w - 40), y + drop],
  ];
}

// Leaves the bottom of the name into the gap above the next line of text,
// runs right inside that gap until it is clear of the text below, then drops
// into the open space (or carries straight on to the edge).
function bottomGapRoute(n, w, obstacles) {
  const x = rnd((n.l + n.r) / 2, n.r - 6);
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
  const routes = [];
  const accept = (pts) => {
    // Clear of the text, and at least MIN_GAP from every other trace.
    if (pts && isClear(pts, obstacles, { skipFirst: true }) && farEnough(pts, routes)) {
      routes.push(pts);
      return true;
    }
    return false;
  };

  topFan(n, w, obstacles).forEach(accept);
  for (let i = 0; i < 12 && !accept(rightRoute(n, w)); i++);
  for (let i = 0; i < 20 && !accept(bottomGapRoute(n, w, obstacles)); i++);
  for (let i = 0; i < 12 && !accept(leftRoute(n)); i++);
  return routes.map((pts, i) => {
    const len = pathLength(pts);
    return {
      id: i,
      d: toPath(pts),
      end: pts[pts.length - 1],
      delay: rnd(0, 0.55),
      // Same pulse length (px) and speed on every trace; long runs just take
      // longer to travel.
      dash: 24 / len,
      dur: Math.min(2.4, Math.max(0.6, len / 520)),
    };
  });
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
            style={{
              strokeDasharray: `${t.dash} 2`,
              animationDelay: `${t.delay}s`,
              animationDuration: `${t.dur}s`,
            }}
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
