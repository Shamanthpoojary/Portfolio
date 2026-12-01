import { useEffect, useState } from "react";

// One-time intro: a burst of short PCB traces fanning out from the name, each
// carrying a glowing pulse that ends on a pad, as if the name had just been
// powered up and started driving its outputs. It plays once, fades, and
// leaves the regular CircuitBackground running underneath.
//
// Routes are generated in the browser from the name's measured position, so
// the server and client render the same (empty) markup and nothing shifts.

const rnd = (a, b) => a + Math.random() * (b - a);
const BURST_MS = 3600;

// One orthogonal-with-45°-bend route, leaving the name's edge outward.
function route(box, side) {
  const out = rnd(14, 60); // first straight run, away from the edge
  const bend = rnd(16, 70) * (Math.random() < 0.5 ? -1 : 1); // 45° jog
  const run = rnd(60, 300); // long run after the bend

  if (side === "top" || side === "bottom") {
    const s = side === "top" ? -1 : 1;
    const x = rnd(box.left + 6, box.right - 6);
    const y = side === "top" ? box.top - 4 : box.bottom + 4;
    const pts = [
      [x, y],
      [x, y + s * out],
      [x + bend, y + s * (out + Math.abs(bend))],
      [x + bend, y + s * (out + Math.abs(bend) + run)],
    ];
    return pts;
  }
  const s = side === "left" ? -1 : 1;
  const x = side === "left" ? box.left - 6 : box.right + 6;
  const y = rnd(box.top + 4, box.bottom - 4);
  return [
    [x, y],
    [x + s * out, y],
    [x + s * (out + Math.abs(bend)), y + bend],
    [x + s * (out + Math.abs(bend) + run), y + bend],
  ];
}

function makeTraces(box, width) {
  const count = width < 640 ? 16 : 30;
  const traces = [];
  for (let i = 0; i < count; i++) {
    const r = Math.random();
    const side = r < 0.36 ? "top" : r < 0.72 ? "bottom" : r < 0.86 ? "left" : "right";
    const pts = route(box, side);
    traces.push({
      id: i,
      d: "M" + pts.map((p) => p.map((n) => n.toFixed(1)).join(",")).join(" L"),
      end: pts[pts.length - 1],
      delay: rnd(0, 0.55),
      dur: rnd(0.9, 1.6),
    });
  }
  return traces;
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
    const fontsReady = document.fonts?.ready ?? Promise.resolve();
    fontsReady.then(() => {
      const container = containerRef.current;
      const heading = targetRef.current?.querySelector("h1");
      if (cancelled || !container || !heading) return;

      // Measure the name's text node only. Selecting the element's contents
      // would include the full-width <h1> block box, which reaches far past
      // the last letter on wide screens.
      const text = [...heading.childNodes].find((n) => n.nodeType === Node.TEXT_NODE);
      if (!text) return;
      const range = document.createRange();
      range.selectNodeContents(text);
      const t = range.getBoundingClientRect();
      const c = container.getBoundingClientRect();
      if (!t.width) return;
      const box = {
        left: t.left - c.left,
        right: t.right - c.left,
        top: t.top - c.top,
        bottom: t.bottom - c.top,
      };

      setBurst({ w: c.width, h: c.height, traces: makeTraces(box, c.width) });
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
