import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import SectionHeading from "./SectionHeading";
import { experience } from "../data/content";

// The reading line: a fixed height on screen (fraction of the viewport).
// The signal head on the timeline always sits exactly level with it.
const READING_LINE = 0.45;
const GND_H = 26; // height of the GND symbol under the end of the trace
const GND_BAR_Y = 8; // its top bar, from the symbol's top
const VCC_BAR_Y = 3; // the VCC bar, from the top of the rail
const HEAD_LEN = 18; // full length of the signal head
const EMERGE = 30; // distance over which it emerges from VCC / sinks into GND

// The standard LED schematic symbol: a diode (anode on top, cathode bar
// below) inside a circle, with two parallel emission arrows outside the
// circle pointing up-right (about 6px apart, 4px clear of the circle, so
// nothing overlaps). It sits on the timeline trace so the signal flows
// through it. state: "off" | "passed" (dimly lit) | "on" (the role being
// read). The leads are at x=20 of a 44-wide viewBox.
function Diode({ state }) {
  return (
    <svg viewBox="0 0 44 52" className={`diode diode-${state}`} aria-hidden="true">
      <line x1="20" y1="0" x2="20" y2="13" className="diode-lead" />
      <line x1="20" y1="39" x2="20" y2="52" className="diode-lead" />
      <g className="diode-core">
        <circle cx="20" cy="26" r="13" className="diode-ring" />
        <circle cx="20" cy="26" r="13" className="diode-case" />
        <line x1="20" y1="13" x2="20" y2="19" className="diode-lead" />
        <polygon points="12,19 28,19 20,32" className="diode-body" />
        <line x1="12" y1="32" x2="28" y2="32" className="diode-bar" />
        <line x1="20" y1="32" x2="20" y2="39" className="diode-lead" />
      </g>
      {/* Two parallel emission arrows with solid heads, leaving the case
          up-right; shafts start 3–4px outside the circle, 7px apart. */}
      <g className="diode-rays">
        <line x1="31" y1="14" x2="35.2" y2="9.8" />
        <polygon points="38,7 36.73,11.39 33.61,8.27" />
        <line x1="36" y1="19" x2="40.2" y2="14.8" />
        <polygon points="43,12 41.73,16.39 38.61,13.27" />
      </g>
    </svg>
  );
}

// Tracks the signal head (px from the top of the timeline) straight from
// the scroll position, every frame, with no smoothing, so it moves exactly
// with the page. Returns which LED the head has most recently reached.
function useSignal(listRef, diodeRefs) {
  const [active, setActive] = useState(-1);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    let frame = 0;
    let last = -2;

    const update = () => {
      frame = 0;
      const box = list.getBoundingClientRect();
      // The signal travels from the VCC bar to GND's top bar and never
      // shows outside that span.
      const end = box.height - GND_H + GND_BAR_Y;
      const head = Math.max(VCC_BAR_Y, Math.min(end, window.innerHeight * READING_LINE - box.top));
      list.style.setProperty("--signal", `${head}px`);

      // Diverge out of VCC, converge into GND: the head grows and fades in
      // over its first EMERGE px below the VCC bar, and shrinks and fades
      // out over its last EMERGE px above GND, so it emerges from one symbol
      // and sinks into the other instead of passing through them.
      const grow = Math.min(1, (head - VCC_BAR_Y) / EMERGE, (end - head) / EMERGE);
      const a = Math.max(0, grow);
      list.style.setProperty("--head-a", a.toFixed(3));
      list.style.setProperty("--head-len", `${(HEAD_LEN * a).toFixed(1)}px`);
      // VCC glows harder while it is still holding the signal.
      list.dataset.vccHot = head - VCC_BAR_Y < 6 ? "1" : "0";

      // The LED counts as reached once the head touches its body. While the
      // head is passing through an LED it hides, so the signal reads as
      // entering the LED and lighting it, then carrying on below.
      let reached = -1;
      let inside = false;
      diodeRefs.current.forEach((el, i) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        if (r.top + r.height * 0.3 - box.top <= head) reached = i;
        if (head > r.top - box.top + 4 && head < r.bottom - box.top + 14) inside = true;
      });
      list.dataset.inLed = inside ? "1" : "0";
      // Reaching GND completes the circuit: every LED has been passed.
      const done = head >= end - 1;
      const next = done ? experience.length : reached;
      if (next !== last) {
        last = next;
        setActive(next);
      }
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [listRef, diodeRefs]);

  return active;
}

export default function Experience({ standalone = false }) {
  const listRef = useRef(null);
  const diodeRefs = useRef([]);
  const active = useSignal(listRef, diodeRefs);

  return (
    <section id="experience" className="relative border-b border-border bg-bg-soft">
      <div className="mx-auto max-w-6xl px-6 py-24">
        <SectionHeading
          index="02"
          title="Experience"
          level={standalone ? 1 : 2}
          subtitle="Signal path through the roles that got me here."
        />

        <div
          className="relative pb-12 pt-10"
          ref={listRef}
          style={{ "--signal": "3px", "--head-a": 0, "--head-len": "0px" }}
        >
          {/* The rail: VCC at the top feeds the trace, GND closes it at the
              bottom. Dark trace, the lit part above the signal head, and the
              head itself. */}
          <span className="rail-label left-[30px] top-[-4px] sm:left-[34px]" aria-hidden="true">VCC</span>
          <svg viewBox="0 0 24 28" className="rail-sym rail-on rail-vcc absolute left-[3.5px] top-0 h-[28px] w-6 sm:left-[7.5px]" aria-hidden="true">
            <line x1="2" y1="3" x2="22" y2="3" className="rail-bar" />
            <line x1="12" y1="3" x2="12" y2="28" />
          </svg>
          <div className="absolute left-[15px] top-[28px] bottom-[26px] w-px bg-border-hi sm:left-[19px]" aria-hidden="true" />
          <div
            className="absolute left-[15px] top-[3px] w-px bg-trace shadow-[0_0_8px_rgba(46,230,168,0.8)] sm:left-[19px]"
            style={{ height: "calc(var(--signal) - 3px)" }}
            aria-hidden="true"
          />
          <div className="signal-head left-[15px] sm:left-[19px]" style={{ top: "var(--signal)" }} aria-hidden="true" />
          <svg
            viewBox="0 0 24 26"
            className={`rail-sym absolute bottom-0 left-[3.5px] h-[26px] w-6 sm:left-[7.5px] ${
              active === experience.length ? "rail-on rail-strike" : ""
            }`}
            aria-hidden="true"
          >
            <line x1="12" y1="0" x2="12" y2="8" />
            <line x1="2" y1="8" x2="22" y2="8" className="rail-bar" />
            <line x1="6" y1="13.5" x2="18" y2="13.5" className="rail-bar" />
            <line x1="9.5" y1="19" x2="14.5" y2="19" className="rail-bar" />
          </svg>
          <span className="rail-label bottom-[3px] left-[30px] sm:left-[34px]" aria-hidden="true">GND</span>

          <ul className="space-y-10">
            {experience.map((job, i) => {
              const state = i === active ? "on" : i < active ? "passed" : "off";
              return (
                <motion.li
                  key={`${job.company}-${job.start}`}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.5, delay: i * 0.05 }}
                  className="relative pl-10 sm:pl-14"
                >
                  <span
                    ref={(el) => {
                      diodeRefs.current[i] = el;
                    }}
                    // Sized so the diode's leads (x=20 of 44 in the viewBox)
                    // sit on the trace: 43px wide puts them at 15.5px on
                    // phones, 52px at 19.6px on larger screens.
                    className="absolute -left-[4px] top-0 block h-[51px] w-[43px] sm:h-[61px] sm:w-[52px]"
                  >
                    <Diode state={state} />
                  </span>

                  <div
                    className={`rounded-lg border bg-panel/70 p-5 transition-colors duration-300 sm:p-6 ${
                      state === "on" ? "border-trace-dim" : "border-border"
                    }`}
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-mono text-lg font-semibold text-text">
                        {job.role}{" "}
                        <span className="text-trace">@ {job.company}</span>
                      </h3>
                      <span className="font-mono text-xs uppercase tracking-wider text-muted">
                        {job.start} — {job.current ? (
                          <span className="text-trace">present</span>
                        ) : (
                          job.end
                        )}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-muted">{job.location}</p>

                    <ul className="mt-4 space-y-2">
                      {job.bullets.map((b, idx) => (
                        <li key={idx} className="flex gap-2 text-sm text-muted">
                          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-copper" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {job.stack.map((s) => (
                        <span
                          key={s}
                          className="rounded border border-border-hi px-2 py-0.5 font-mono text-[11px] text-muted"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
