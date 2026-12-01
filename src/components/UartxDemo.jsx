import { useEffect, useRef, useState } from "react";
import { projects } from "../data/content";

const uartx = projects.find((p) => p.id === "uartx");

// Colours, fonts and line format are taken from the UartX app itself
// (src/theme.cpp, src/appconstants.h, src/colorrules.cpp), so the demo looks
// like the real window rather than like this site.
const C = {
  window: "#141414",
  ribbon: "#1a1a1a",
  group: "#202020",
  border: "#2e2e2e",
  borderHi: "#3a3a3a",
  button: "#2a2a2a",
  primary: "#4a4a4a",
  field: "#121212",
  termBg: "#0c0c0c",
  termFg: "#cccccc",
  text: "#d8d8d8",
  label: "#b4b4b4",
  dim: "#7d7d7d",
  tx: "#7f93a8",
  sys: "#5c6370",
};

const RULES = [
  { key: "E", name: "Error", color: "#ff5555" },
  { key: "W", name: "Warning", color: "#e5c07b" },
  { key: "I", name: "Info", color: "#61afef" },
  { key: "D", name: "Debug", color: "#8a8f98" },
];

const MONO = 'Consolas, "Lucida Console", Menlo, Monaco, "DejaVu Sans Mono", monospace';
const UI = '"Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif';

// A simulated TWS earbud chattering over UART: mostly routine debug noise,
// with the odd warning or error buried in it.
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const rnd = (a, b) => Math.floor(a + Math.random() * (b - a + 1));

const SOURCES = [
  { w: 22, lvl: "D", tag: "I2S", make: () => `dma half-complete frames=${rnd(240, 256)}` },
  { w: 16, lvl: "D", tag: "BT", make: () => `rx acl len=${rnd(40, 900)} handle=0x00${pick(["40", "41"])}` },
  { w: 10, lvl: "I", tag: "A2DP", make: () => `stream ${pick(["SBC", "AAC"])} bitpool=${rnd(48, 53)} rssi=-${rnd(48, 72)}dBm` },
  { w: 9, lvl: "D", tag: "SENS", make: () => `in-ear prox=${rnd(800, 1400)} wear=${pick([1, 1, 1, 0])}` },
  { w: 7, lvl: "I", tag: "BATT", make: () => `vbat ${(3.7 + Math.random() * 0.45).toFixed(2)}V ${rnd(40, 100)}% t=${rnd(29, 36)}C` },
  { w: 7, lvl: "D", tag: "MEM", make: () => `heap free=${rnd(18, 24)}KB/32KB` },
  { w: 6, lvl: "D", tag: "TASK", make: () => `idle=${rnd(62, 92)}% max_stack=audio ${rnd(600, 900)}/1024B` },
  { w: 4, lvl: "I", tag: "TWS", make: () => `sniff ${pick(["enter", "exit"])} peer link ok` },
  { w: 3, lvl: "W", tag: "I2S", make: () => `underrun, inserted ${rnd(1, 4)} silent frames` },
  { w: 2, lvl: "W", tag: "A2DP", make: () => `tx queue ${rnd(80, 98)}% full` },
  { w: 2, lvl: "E", tag: "CODEC", make: () => `i2c NACK @0x1A, retry ${rnd(1, 3)}/3` },
  { w: 1, lvl: "E", tag: "TWS", make: () => "peer link supervision timeout, reconnecting" },
];
const TOTAL_W = SOURCES.reduce((s, x) => s + x.w, 0);

function nextSource() {
  let r = Math.random() * TOTAL_W;
  for (const s of SOURCES) if ((r -= s.w) < 0) return s;
  return SOURCES[0];
}

function stamp(ms) {
  const m = String(Math.floor(ms / 60000) % 60).padStart(2, "0");
  const s = String(Math.floor(ms / 1000) % 60).padStart(2, "0");
  return `[${m}:${s}.${String(ms % 1000).padStart(3, "0")}]`;
}

function makeLine(id, t) {
  const src = nextSource();
  return { id, t, lvl: src.lvl, text: `${stamp(t)} |${src.lvl}| ${src.tag.padEnd(5)} ${src.make()}` };
}

const REPLIES = {
  help: ["commands: help, version, reboot, batt"],
  version: ["fw tws-demo 1.4.0 (UartX demo)"],
  batt: () => [`vbat ${(3.7 + Math.random() * 0.45).toFixed(2)}V ${rnd(40, 100)}%`],
  reboot: ["rebooting...", "boot: rom ok, app @0x2C000000", "bt stack up, waiting for peer"],
};

const MAX_LINES = 3000;
const SHOWN = 300;

function Btn({ children, primary, ...props }) {
  return (
    <button
      type="button"
      {...props}
      style={{
        background: primary ? C.primary : C.button,
        borderColor: primary ? "#666666" : C.borderHi,
        color: primary ? "#ffffff" : C.text,
        fontWeight: primary ? 700 : 400,
      }}
      className="shrink-0 rounded border px-3 py-1 text-[12px] hover:brightness-125"
    >
      {children}
    </button>
  );
}

function Check({ checked, onChange, children, swatch }) {
  return (
    <label className="flex cursor-pointer items-center gap-1.5 whitespace-nowrap text-[12px]" style={{ color: C.text }}>
      <input type="checkbox" checked={checked} onChange={onChange} className="h-3.5 w-3.5 accent-[#5a5a5a]" />
      {swatch && <span className="inline-block h-2.5 w-2.5" style={{ background: swatch }} />}
      {children}
    </label>
  );
}

function Group({ title, children }) {
  return (
    <div
      className="flex shrink-0 flex-col justify-between rounded border px-3 pb-1 pt-2"
      style={{ background: C.group, borderColor: C.border }}
    >
      <div className="flex items-center gap-2">{children}</div>
      <div className="mt-1 text-center text-[10px]" style={{ color: C.dim }}>
        {title}
      </div>
    </div>
  );
}

function Terminal({ lines, colorFor, autoscroll, empty }) {
  const ref = useRef(null);
  useEffect(() => {
    if (autoscroll && ref.current) ref.current.scrollTop = ref.current.scrollHeight;
  }, [lines, autoscroll]);

  return (
    <div
      ref={ref}
      className="min-h-0 flex-1 overflow-auto border px-2 py-1"
      style={{ background: C.termBg, borderColor: C.border, fontFamily: MONO }}
    >
      {lines.length === 0 ? (
        <div className="text-[12px]" style={{ color: C.sys }}>
          {empty}
        </div>
      ) : (
        lines.map((l) => (
          <div key={l.id} className="whitespace-pre text-[12px] leading-[1.45]" style={{ color: colorFor(l) }}>
            {l.text}
          </div>
        ))
      )}
    </div>
  );
}

function DemoWindow({ onClose }) {
  const [lines, setLines] = useState([]);
  const [connected, setConnected] = useState(true);
  const [autoscroll, setAutoscroll] = useState(true);
  // What the Filter window collects. Starts with errors only.
  const [rules, setRules] = useState({ E: true, W: false, I: false, D: false });
  const [filter, setFilter] = useState("");
  const [filtered, setFiltered] = useState([]);
  // Read inside push(), which runs from timers, so they must not be stale.
  const rulesRef = useRef(rules);
  const filterRef = useRef(filter);
  useEffect(() => {
    rulesRef.current = rules;
  }, [rules]);
  useEffect(() => {
    filterRef.current = filter;
  }, [filter]);
  const [cmd, setCmd] = useState("");
  const [rxBytes, setRxBytes] = useState(0);
  const idRef = useRef(0);
  const clockRef = useRef(0);
  const logName = useRef(
    `uartx_${new Date().toISOString().slice(0, 10)}_COM5_${String(rnd(100000, 235959))}.log`
  );

  // The Filter window is append-only, like a second terminal: each new line
  // is checked once, as it arrives, against the boxes ticked at that moment.
  // Ticking or unticking a box changes what comes next, never what is
  // already in the window.
  const accepts = (l) => {
    if (rulesRef.current[l.lvl]) return true;
    const needle = filterRef.current.trim().toLowerCase();
    return needle !== "" && l.text.toLowerCase().includes(needle);
  };

  const push = (fresh) => {
    const cap = (arr) => (arr.length > MAX_LINES ? arr.slice(arr.length - MAX_LINES) : arr);
    setLines((prev) => cap(prev.concat(fresh)));
    const wanted = fresh.filter(accepts);
    if (wanted.length) setFiltered((prev) => cap(prev.concat(wanted)));
    setRxBytes((b) => b + fresh.reduce((s, l) => s + l.text.length + 2, 0));
  };

  // Start with some captured history, so the Filter window already holds the
  // errors from it when the demo opens.
  useEffect(() => {
    const history = [];
    for (let i = 0; i < 180; i++) {
      clockRef.current += rnd(8, 60);
      history.push(makeLine(idRef.current++, clockRef.current));
    }
    push(history);
  }, []);

  useEffect(() => {
    if (!connected) return;
    const timer = setInterval(() => {
      const fresh = [];
      for (let i = rnd(1, 3); i > 0; i--) {
        clockRef.current += rnd(8, 60);
        fresh.push(makeLine(idRef.current++, clockRef.current));
      }
      push(fresh);
    }, 110);
    return () => clearInterval(timer);
  }, [connected]);

  const colorFor = (l) => {
    if (l.color) return l.color;
    // Debug stays plain terminal text; the other levels always carry their
    // rule colour, in both panes.
    const rule = RULES.find((r) => r.key === l.lvl);
    return rule && rule.key !== "D" ? rule.color : C.termFg;
  };

  function send(e) {
    e.preventDefault();
    const text = cmd.trim();
    if (!text) return;
    clockRef.current += 5;
    const out = [{ id: idRef.current++, t: clockRef.current, lvl: "TX", text: `${stamp(clockRef.current)} >> ${text}`, color: C.tx }];
    const reply = REPLIES[text.toLowerCase()];
    const replyLines = typeof reply === "function" ? reply() : reply || [`unknown command '${text}', try 'help'`];
    for (const r of replyLines) {
      clockRef.current += rnd(2, 12);
      out.push({ id: idRef.current++, t: clockRef.current, lvl: "I", text: `${stamp(clockRef.current)} |I| SHELL ${r}` });
    }
    push(out);
    setCmd("");
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="UartX live demo"
      className="flex h-full w-full max-w-[1120px] flex-col overflow-hidden rounded-md border shadow-2xl sm:max-h-[780px]"
      style={{ background: C.window, borderColor: C.borderHi, color: C.text, fontFamily: UI }}
    >
      {/* Title bar */}
      <div className="flex h-8 shrink-0 items-center gap-2 pl-3" style={{ background: "#1f1f1f" }}>
        <img src="/uartx-icon.png" alt="" width="16" height="16" className="h-4 w-4 rounded-sm" />
        <span className="truncate text-[12px]">UartX - UART Terminal &amp; Log Filter</span>
        <span className="hidden rounded px-1.5 text-[10px] sm:inline" style={{ background: C.button, color: C.dim }}>
          browser demo
        </span>
        <div className="ml-auto flex h-full items-stretch">
          <span aria-hidden="true" className="hidden w-11 items-center justify-center text-[13px] sm:flex" style={{ color: C.dim }}>
            ─
          </span>
          <span aria-hidden="true" className="hidden w-11 items-center justify-center text-[11px] sm:flex" style={{ color: C.dim }}>
            ▢
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close demo"
            className="flex w-11 items-center justify-center text-[14px] hover:bg-[#c42b1c] hover:text-white"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Menu bar (decorative) */}
      <div aria-hidden="true" className="flex shrink-0 gap-1 border-b px-2 py-0.5 text-[12px]" style={{ borderColor: C.border }}>
        {["Session", "Settings", "Tools", "View", "Help"].map((m) => (
          <span key={m} className="rounded px-2.5 py-1">
            {m}
          </span>
        ))}
      </div>

      {/* Ribbon — scrolls sideways on narrow screens instead of growing */}
      <div className="flex shrink-0 gap-2 overflow-x-auto border-b px-2 py-2" style={{ background: C.ribbon, borderColor: C.border }}>
        <Group title="Connection">
          <span className="text-[12px]" style={{ color: C.label }}>
            Port
          </span>
          <span className="rounded border px-2 py-1 text-[12px]" style={{ background: C.field, borderColor: C.borderHi }}>
            COM5 ▾
          </span>
          <span className="text-[12px]" style={{ color: C.label }}>
            Baud
          </span>
          <span className="rounded border px-2 py-1 text-[12px]" style={{ background: C.field, borderColor: C.borderHi }}>
            921600 ▾
          </span>
          <Btn primary onClick={() => setConnected((c) => !c)}>
            {connected ? "Disconnect" : "Connect"}
          </Btn>
        </Group>
        <Group title="Terminal">
          <Btn onClick={() => setLines([])}>Clear</Btn>
          <Check checked={autoscroll} onChange={() => setAutoscroll((a) => !a)}>
            Autoscroll
          </Check>
        </Group>
      </div>

      {/* Main terminal + Filter window */}
      <div className="flex min-h-0 flex-1 flex-col gap-2 p-2 lg:flex-row">
        <div className="flex min-h-0 flex-1 flex-col">
          <Terminal lines={lines.slice(-SHOWN)} colorFor={colorFor} autoscroll={autoscroll} empty="(cleared — still recording)" />
        </div>

        <div className="flex min-h-0 flex-1 flex-col rounded border lg:max-w-[46%]" style={{ borderColor: C.borderHi }}>
          <div className="flex shrink-0 items-center gap-2 border-b px-2 py-1 text-[12px]" style={{ background: "#1f1f1f", borderColor: C.border }}>
            <img src="/uartx-icon.png" alt="" width="14" height="14" className="h-3.5 w-3.5 rounded-sm" />
            Filter - UartX
            <span className="ml-auto" style={{ color: C.dim }}>
              {filtered.length.toLocaleString()} lines
            </span>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1 px-2 pt-1.5">
            <span className="text-[12px]" style={{ color: C.label }}>
              Color rules:
            </span>
            {RULES.map((r) => (
              <Check
                key={r.key}
                swatch={r.color}
                checked={rules[r.key]}
                onChange={() => setRules((s) => ({ ...s, [r.key]: !s[r.key] }))}
              >
                {r.name}
              </Check>
            ))}
            <span className="ml-auto">
              <Btn onClick={() => setFiltered([])}>Clear</Btn>
            </span>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-1.5 px-2 py-1.5">
            <label htmlFor="uartx-demo-filter" className="text-[12px]" style={{ color: C.label }}>
              Show lines containing:
            </label>
            <input
              id="uartx-demo-filter"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              spellCheck={false}
              placeholder="e.g. A2DP (applies to new lines)"
              className="w-28 min-w-0 flex-1 rounded border px-2 py-0.5 text-[12px] outline-none focus:border-[#7a7a7a]"
              style={{ background: C.field, borderColor: C.borderHi, color: C.text, fontFamily: MONO }}
            />
          </div>
          <div className="flex min-h-0 flex-1 flex-col px-2 pb-2">
            <Terminal
              lines={filtered.slice(-SHOWN)}
              colorFor={colorFor}
              autoscroll={autoscroll}
              empty="Nothing yet: new lines matching the ticked rules land here."
            />
          </div>
        </div>
      </div>

      {/* Send box */}
      <form onSubmit={send} className="flex shrink-0 items-center gap-2 px-2 pb-2">
        <label htmlFor="uartx-demo-send" className="text-[12px]" style={{ color: C.label }}>
          Send
        </label>
        <input
          id="uartx-demo-send"
          value={cmd}
          onChange={(e) => setCmd(e.target.value)}
          placeholder="Type a command and press Enter · try: help"
          autoComplete="off"
          className="min-w-0 flex-1 rounded border px-2 py-1 text-[12px] outline-none focus:border-[#7a7a7a]"
          style={{ background: C.field, borderColor: C.borderHi, color: C.text }}
        />
        <Btn type="submit">Send</Btn>
      </form>

      {/* Status bar — always visible, holds the links */}
      <div
        className="flex shrink-0 items-center gap-3 border-t px-2 py-1 text-[11px]"
        style={{ background: "#1f1f1f", borderColor: C.border, color: C.label }}
      >
        <span className="min-w-0 truncate">
          {connected ? "connected" : "disconnected"} | COM5 @ 921600 | RX {rxBytes.toLocaleString()} bytes
          <span className="hidden md:inline"> | log: {logName.current}</span>
        </span>
        <span className="ml-auto flex shrink-0 items-center gap-3">
          <a href={uartx.releases} target="_blank" rel="noreferrer" className="hover:underline" style={{ color: "#9ac8ff" }}>
            Download UartX
          </a>
          <a href={uartx.repo} target="_blank" rel="noreferrer" className="hover:underline" style={{ color: "#9ac8ff" }}>
            Source
          </a>
        </span>
      </div>
    </div>
  );
}

// A small "live demo" button that opens a simulated UartX window. The window
// is sized to the viewport (it never scrolls the page) and only mounts while
// open, so nothing runs until someone asks for it.
export default function UartxDemoButton({ className = "" }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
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
        className={`inline-flex items-center gap-1.5 rounded border border-[#4a4a4a] bg-[#2a2a2a] px-2.5 py-1 text-xs font-semibold text-[#d8d8d8] transition-colors hover:bg-[#343434] ${className}`}
      >
        <img src="/uartx-icon.png" alt="" width="14" height="14" className="h-3.5 w-3.5 rounded-sm" />
        live demo
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-2 backdrop-blur-sm sm:p-6"
          style={{ height: "100dvh" }}
          onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}
        >
          <DemoWindow onClose={() => setOpen(false)} />
        </div>
      )}
    </>
  );
}
