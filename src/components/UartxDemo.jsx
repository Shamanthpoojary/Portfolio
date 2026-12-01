import { useEffect, useMemo, useRef, useState } from "react";
import { Play, Pause, Trash2, X, Download } from "lucide-react";
import { GithubIcon } from "./BrandIcons";
import { projects } from "../data/content";

const uartx = projects.find((p) => p.id === "uartx");

// A simulated firmware log: a TWS earbud chattering over UART. Mostly routine
// debug noise, with the occasional warning or error buried in it — exactly the
// situation UartX is built for.
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const rnd = (a, b) => Math.floor(a + Math.random() * (b - a + 1));

const SOURCES = [
  { w: 30, make: () => `D/AUDIO: i2s dma half-complete, frames=${rnd(240, 256)}` },
  { w: 18, make: () => `D/BT: rx acl len=${rnd(40, 900)} handle=0x00${pick(["40", "41"])}` },
  { w: 12, make: () => `I/BT: a2dp stream ${pick(["SBC", "AAC"])} bitpool=${rnd(48, 53)} rssi=-${rnd(48, 72)}dBm` },
  { w: 10, make: () => `D/SENSOR: in-ear prox=${rnd(800, 1400)} wear=${pick(["1", "1", "1", "0"])}` },
  { w: 8, make: () => `I/BATT: ${(3.7 + Math.random() * 0.45).toFixed(2)}V ${rnd(40, 100)}% temp=${rnd(29, 36)}C` },
  { w: 6, make: () => `D/OS: idle ${rnd(62, 88)}% heap free=${rnd(18, 24)}k` },
  { w: 4, make: () => `I/TWS: sniff ${pick(["enter", "exit"])} peer link ok` },
  { w: 2, make: () => `W/AUDIO: i2s underrun, inserted ${rnd(1, 4)} silent frames` },
  { w: 2, make: () => `W/BT: a2dp tx queue ${rnd(80, 98)}% full` },
  { w: 1, make: () => `E/I2C: NACK from codec @0x1A, retry ${rnd(1, 3)}/3` },
  { w: 1, make: () => `E/TWS: peer link supervision timeout, reconnecting` },
];
const TOTAL_W = SOURCES.reduce((s, x) => s + x.w, 0);

function nextMessage() {
  let r = Math.random() * TOTAL_W;
  for (const s of SOURCES) {
    if ((r -= s.w) < 0) return s.make();
  }
  return SOURCES[0].make();
}

function stamp(ms) {
  const h = String(Math.floor(ms / 3600000)).padStart(2, "0");
  const m = String(Math.floor(ms / 60000) % 60).padStart(2, "0");
  const s = String(Math.floor(ms / 1000) % 60).padStart(2, "0");
  return `${h}:${m}:${s}.${String(ms % 1000).padStart(3, "0")}`;
}

// UartX-style keyword colour rules.
function lineColor(text) {
  if (text.startsWith("E/")) return "text-danger";
  if (text.startsWith("W/")) return "text-amber";
  if (text.includes("/BT") || text.includes("/TWS")) return "text-trace";
  if (text.includes("/AUDIO")) return "text-copper";
  return "text-muted";
}

// "E/|W/" style patterns: plain text, case-insensitive, | means OR.
function makeMatcher(pattern) {
  const terms = pattern
    .split("|")
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);
  if (terms.length === 0) return () => true;
  return (text) => {
    const lower = text.toLowerCase();
    return terms.some((t) => lower.includes(t));
  };
}

const MAX_LINES = 3000;
const SHOWN = 250;
const PRESETS = ["E/|W/", "BT", "AUDIO", "BATT"];

function LogPane({ lines, label, count, empty }) {
  const ref = useRef(null);
  const stick = useRef(true);

  useEffect(() => {
    const el = ref.current;
    if (el && stick.current) el.scrollTop = el.scrollHeight;
  }, [lines]);

  return (
    <div className="flex min-h-0 flex-1 flex-col rounded border border-border bg-bg">
      <div className="flex items-center justify-between border-b border-border px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-muted">
        <span>{label}</span>
        <span>{count.toLocaleString()} lines</span>
      </div>
      <div
        ref={ref}
        onScroll={(e) => {
          const el = e.currentTarget;
          stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 24;
        }}
        className="h-48 overflow-y-auto px-3 py-2 font-mono text-[11px] leading-relaxed sm:h-64"
      >
        {lines.length === 0 ? (
          <p className="text-muted/60">{empty}</p>
        ) : (
          lines.map((l) => (
            <div key={l.id} className="whitespace-pre-wrap break-all">
              <span className="text-muted/50">[{stamp(l.t)}] </span>
              <span className={lineColor(l.text)}>{l.text}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function DemoConsole({ onClose }) {
  const [lines, setLines] = useState([]);
  const [paused, setPaused] = useState(false);
  const [pattern, setPattern] = useState("E/|W/");
  const [rx, setRx] = useState(false);
  const idRef = useRef(0);
  const clockRef = useRef(rnd(1200, 4000));

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      const burst = rnd(1, 3);
      const fresh = [];
      for (let i = 0; i < burst; i++) {
        clockRef.current += rnd(3, 40);
        fresh.push({ id: idRef.current++, t: clockRef.current, text: nextMessage() });
      }
      setLines((prev) => {
        const next = prev.concat(fresh);
        return next.length > MAX_LINES ? next.slice(next.length - MAX_LINES) : next;
      });
      setRx(true);
      setTimeout(() => setRx(false), 40);
    }, 90);
    return () => clearInterval(timer);
  }, [paused]);

  // The filter runs over everything recorded so far, not just new lines —
  // change the pattern and earlier matches appear immediately.
  const matches = useMemo(() => {
    const match = makeMatcher(pattern);
    return lines.filter((l) => match(l.text));
  }, [lines, pattern]);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
        <span className="flex items-center gap-1.5 rounded border border-border-hi px-2 py-1 text-text">
          <span
            className={`h-2 w-2 rounded-full ${rx && !paused ? "bg-trace shadow-[0_0_6px_rgba(46,230,168,0.9)]" : "bg-border-hi"}`}
          />
          RX
        </span>
        <span className="text-muted">COM7 · 921600 8N1 · simulated TWS earbud</span>
        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="flex items-center gap-1 rounded border border-border-hi px-2 py-1 text-text hover:border-trace hover:text-trace"
          >
            {paused ? <Play size={12} /> : <Pause size={12} />}
            {paused ? "resume" : "pause"}
          </button>
          <button
            type="button"
            onClick={() => setLines([])}
            className="flex items-center gap-1 rounded border border-border-hi px-2 py-1 text-text hover:border-trace hover:text-trace"
          >
            <Trash2 size={12} /> clear
          </button>
        </div>
      </div>

      <LogPane lines={lines.slice(-SHOWN)} label="Main log — recording everything" count={lines.length} empty="Waiting for data…" />

      <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
        <label htmlFor="uartx-filter" className="text-copper">
          filter:
        </label>
        <input
          id="uartx-filter"
          value={pattern}
          onChange={(e) => setPattern(e.target.value)}
          placeholder="e.g. E/|W/  (| = or)"
          spellCheck={false}
          className="min-w-0 flex-1 rounded border border-border-hi bg-bg px-2 py-1 text-text outline-none focus:border-trace"
        />
        {PRESETS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPattern(p)}
            className={`rounded border px-2 py-1 ${pattern === p ? "border-trace text-trace" : "border-border-hi text-muted hover:text-text"}`}
          >
            {p}
          </button>
        ))}
      </div>

      <LogPane
        lines={matches.slice(-SHOWN)}
        label={`Filter window — ${pattern || "everything"}`}
        count={matches.length}
        empty="No matching lines yet — the main log keeps recording."
      />

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3 text-xs text-muted">
        <p>
          The firmware never stops logging; the filter only decides what you look at.
        </p>
        <div className="flex items-center gap-4 font-mono">
          <a href={uartx.releases} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-copper hover:underline">
            <Download size={13} /> get UartX
          </a>
          <a href={uartx.repo} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-trace hover:underline">
            <GithubIcon size={13} /> source
          </a>
          <button type="button" onClick={onClose} className="text-text hover:text-trace sm:hidden">
            close
          </button>
        </div>
      </div>
    </div>
  );
}

// A small "live demo" button that opens a simulated UartX session in a dialog.
// The console only mounts while open, so nothing runs (or renders on the
// server) until someone asks for it.
export default function UartxDemoButton({ className = "" }) {
  const [open, setOpen] = useState(false);
  const closeRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`inline-flex items-center gap-1.5 rounded border border-trace bg-trace/10 px-2.5 py-1 font-mono text-xs font-semibold text-trace transition-colors hover:bg-trace/20 ${className}`}
      >
        <Play size={12} /> live demo
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-6"
          onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="uartx-demo-title"
            className="max-h-full w-full max-w-4xl overflow-y-auto rounded-lg border border-trace-dim bg-panel p-4 shadow-[0_0_40px_rgba(46,230,168,0.12)] sm:p-6"
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <h2 id="uartx-demo-title" className="font-mono text-lg font-bold text-text">
                  UartX <span className="text-trace">live demo</span>
                </h2>
                <p className="mt-1 text-xs text-muted">
                  A simulated serial stream in the browser. Try a filter: the window searches
                  everything already captured, not just new lines.
                </p>
              </div>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close demo"
                className="rounded border border-border-hi p-1.5 text-muted hover:border-trace hover:text-trace"
              >
                <X size={16} />
              </button>
            </div>
            <DemoConsole onClose={() => setOpen(false)} />
          </div>
        </div>
      )}
    </>
  );
}
