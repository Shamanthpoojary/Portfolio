// Tiny PCB-style router for the hero's animated traces.
//
// The hero's text and boxes are tagged with data-obstacle. collectObstacles()
// measures them (in px, relative to the hero section), and every candidate
// trace is checked against them: a route that would cross any text is thrown
// away and another is tried. The result is traces that run through the gaps
// between lines and around the content instead of under it.
//
// data-obstacle values:
//   "text"     - the element's inline content (tight glyph box)
//   "name"     - the text node of the <h1> inside (the name)
//   "typed"    - a typewriter line: its left edge plus the width of the
//                longest string it will show (data-longest)
//   "box"      - the element's own box
//   "children" - each child element's box (button rows, card grids)

const PAD = 7; // keep traces this far from any text

export const rnd = (a, b) => a + Math.random() * (b - a);

// Resolves once the name's segment font has actually loaded. document.fonts
// .ready alone can resolve before a font has even started loading, and the
// segment font is much wider than its fallback (on phones the name wraps to
// a second line once it arrives), so measuring early puts traces in the
// wrong place.
export function fontsLoaded() {
  const fonts = document.fonts;
  if (!fonts) return Promise.resolve();
  return Promise.all([fonts.load('400 1em "DSEG14 Classic"'), fonts.ready]).catch(() => {});
}

function rel(r, c) {
  return { l: r.left - c.left, r: r.right - c.left, t: r.top - c.top, b: r.bottom - c.top };
}

function textWidth(el, text) {
  const style = getComputedStyle(el);
  const ctx = document.createElement("canvas").getContext("2d");
  ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  return ctx.measureText(text).width;
}

export function nameBox(container) {
  const h1 = container.querySelector('[data-obstacle="name"] h1');
  const text = h1 && [...h1.childNodes].find((n) => n.nodeType === Node.TEXT_NODE);
  if (!text) return null;
  const range = document.createRange();
  range.selectNodeContents(text);
  const r = range.getBoundingClientRect();
  return r.width ? rel(r, container.getBoundingClientRect()) : null;
}

export function collectObstacles(container) {
  const c = container.getBoundingClientRect();
  const out = [];
  for (const el of container.querySelectorAll("[data-obstacle]")) {
    const kind = el.dataset.obstacle;
    if (kind === "name") {
      const n = nameBox(container);
      if (n) out.push({ ...n, name: true });
    } else if (kind === "text") {
      const range = document.createRange();
      range.selectNodeContents(el);
      const r = range.getBoundingClientRect();
      if (r.width) out.push(rel(r, c));
    } else if (kind === "typed") {
      // Reserve room for the longest string the line will ever show. On
      // narrow screens that string wraps onto extra lines below the box.
      const r = el.getBoundingClientRect();
      const full = textWidth(el, el.dataset.longest || "") + 24; // + "$ " and cursor
      const lines = Math.max(1, Math.ceil(full / r.width));
      const lineH = parseFloat(getComputedStyle(el).lineHeight) || r.height;
      out.push({
        l: r.left - c.left,
        r: r.left - c.left + Math.min(full, r.width),
        t: r.top - c.top,
        b: r.top - c.top + Math.max(r.height, lines * lineH),
      });
    } else if (kind === "children") {
      for (const child of el.children) {
        const r = child.getBoundingClientRect();
        if (r.width) out.push(rel(r, c));
      }
    } else {
      const r = el.getBoundingClientRect();
      if (r.width) out.push(rel(r, c));
    }
  }
  return out.map((o) => ({ ...o, l: o.l - PAD, r: o.r + PAD, t: o.t - PAD, b: o.b + PAD }));
}

// Liang–Barsky: does segment (x0,y0)-(x1,y1) touch rectangle r?
function segHits(x0, y0, x1, y1, r) {
  let t0 = 0;
  let t1 = 1;
  const dx = x1 - x0;
  const dy = y1 - y0;
  const p = [-dx, dx, -dy, dy];
  const q = [x0 - r.l, r.r - x0, y0 - r.t, r.b - y0];
  for (let i = 0; i < 4; i++) {
    if (p[i] === 0) {
      if (q[i] < 0) return false;
    } else {
      const t = q[i] / p[i];
      if (p[i] < 0) {
        if (t > t1) return false;
        if (t > t0) t0 = t;
      } else {
        if (t < t0) return false;
        if (t < t1) t1 = t;
      }
    }
  }
  return true;
}

// A route is clear if no segment touches an obstacle. `skipFirst` lets a
// burst trace leave the name it starts on.
export function isClear(pts, obstacles, { skipFirst = false } = {}) {
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    for (const o of obstacles) {
      if (skipFirst && i === 1 && o.name) continue;
      if (segHits(x0, y0, x1, y1, o)) return false;
    }
  }
  return true;
}

// Minimum spacing between any two traces: room for two resistor zigzags
// side by side. Traces never cross each other either.
export const MIN_GAP = 28;

function pointSegDist(px, py, x0, y0, x1, y1) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len2 = dx * dx + dy * dy;
  const t = len2 ? Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / len2)) : 0;
  return Math.hypot(px - (x0 + t * dx), py - (y0 + t * dy));
}

function segsCross(a, b, c, d) {
  const o = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]));
  return o(a, b, c) !== o(a, b, d) && o(c, d, a) !== o(c, d, b);
}

function segDist(a, b, c, d) {
  if (segsCross(a, b, c, d)) return 0;
  return Math.min(
    pointSegDist(a[0], a[1], c[0], c[1], d[0], d[1]),
    pointSegDist(b[0], b[1], c[0], c[1], d[0], d[1]),
    pointSegDist(c[0], c[1], a[0], a[1], b[0], b[1]),
    pointSegDist(d[0], d[1], a[0], a[1], b[0], b[1])
  );
}

// True if route `pts` stays at least `gap` px from every route in `others`.
export function farEnough(pts, others, gap = MIN_GAP) {
  for (const other of others) {
    for (let i = 1; i < pts.length; i++) {
      for (let j = 1; j < other.length; j++) {
        if (segDist(pts[i - 1], pts[i], other[j - 1], other[j]) < gap) return false;
      }
    }
  }
  return true;
}

export function pathLength(pts) {
  let n = 0;
  for (let i = 1; i < pts.length; i++) n += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return n;
}

export function toPath(pts) {
  return "M" + pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" L");
}

// Horizontal gaps between rows of content: y-bands no obstacle covers, at
// least `min` px tall, limited to the content's vertical extent.
export function rowGaps(obstacles, min = 6) {
  const spans = obstacles.map((o) => [o.t, o.b]).sort((a, b) => a[0] - b[0]);
  const merged = [];
  for (const s of spans) {
    const last = merged[merged.length - 1];
    if (last && s[0] <= last[1]) last[1] = Math.max(last[1], s[1]);
    else merged.push([...s]);
  }
  const gaps = [];
  for (let i = 1; i < merged.length; i++) {
    const top = merged[i - 1][1];
    const bottom = merged[i][0];
    if (bottom - top >= min) gaps.push({ top, bottom, mid: (top + bottom) / 2 });
  }
  return gaps;
}

// Rightmost obstacle edge among obstacles overlapping the y-band [t, b].
export function rightEdgeIn(obstacles, t, b) {
  let edge = -Infinity;
  for (const o of obstacles) if (o.b > t && o.t < b) edge = Math.max(edge, o.r);
  return edge;
}

export function leftEdge(obstacles) {
  return Math.min(...obstacles.map((o) => o.l));
}

// Splices a resistor (zigzag) or inductor (coil loops) into a long straight
// stretch of a route, so the pulse travels through the component's shape.
// Only placed where the component plus a wide margin is clear of all text and
// fully on screen. Returns { pts, comp } or null if there is no room.
const COMP_LEN = 48;
const COMP_AMP = 6;
const COMP_CLEAR = 22; // extra room required around a component

function componentShape(kind, len) {
  // Local coordinates: u runs along the trace (0..len), v is the offset.
  if (kind === "R") {
    const pts = [[0, 0]];
    for (let i = 0; i < 6; i++) pts.push([((2 * i + 1) * len) / 12, i % 2 ? COMP_AMP : -COMP_AMP]);
    pts.push([len, 0]);
    return pts;
  }
  const loops = 4;
  const r = len / (loops * 2);
  const pts = [[0, 0]];
  for (let k = 0; k < loops; k++) {
    const cx = r + k * 2 * r;
    for (let j = 1; j <= 8; j++) {
      const a = Math.PI - (j * Math.PI) / 8;
      pts.push([cx + r * Math.cos(a), -r * Math.sin(a) * 1.1]);
    }
  }
  return pts;
}

export function insertComponent(pts, obstacles, kind, w, h) {
  const order = [...Array(pts.length - 1).keys()].sort(() => Math.random() - 0.5);
  for (const i of order) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    const horizontal = y0 === y1;
    const vertical = x0 === x1;
    if (!horizontal && !vertical) continue;
    const segLen = Math.abs(horizontal ? x1 - x0 : y1 - y0);
    if (segLen < COMP_LEN + 120) continue;

    const dir = horizontal ? Math.sign(x1 - x0) : Math.sign(y1 - y0);
    const along = rnd(60, segLen - COMP_LEN - 60);
    const sx = horizontal ? x0 + dir * along : x0;
    const sy = horizontal ? y0 : y0 + dir * along;
    const ex = horizontal ? sx + dir * COMP_LEN : sx;
    const ey = horizontal ? sy : sy + dir * COMP_LEN;

    const box = {
      l: Math.min(sx, ex) - (horizontal ? 10 : COMP_AMP + COMP_CLEAR),
      r: Math.max(sx, ex) + (horizontal ? 10 : COMP_AMP + COMP_CLEAR),
      t: Math.min(sy, ey) - (horizontal ? COMP_AMP + COMP_CLEAR : 10),
      b: Math.max(sy, ey) + (horizontal ? COMP_AMP + COMP_CLEAR : 10),
    };
    // On screen, and above the bottom fifth, where the hero fades to black.
    if (box.l < 30 || box.t < 30 || box.r > w - 30 || box.b > h * 0.8) continue;
    if (obstacles.some((o) => o.l < box.r && o.r > box.l && o.t < box.b && o.b > box.t)) continue;

    const shape = componentShape(kind, COMP_LEN).map(([u, v]) =>
      horizontal ? [sx + dir * u, sy + v] : [sx + v, sy + dir * u]
    );
    const label = horizontal ? [(sx + ex) / 2, sy - COMP_AMP - 8] : [sx + COMP_AMP + 8, (sy + ey) / 2];
    return {
      pts: [...pts.slice(0, i + 1), ...shape, ...pts.slice(i + 1)],
      comp: { kind, start: [sx, sy], end: [ex, ey], label, vertical },
    };
  }
  return null;
}
