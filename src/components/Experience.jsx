import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import SectionHeading from "./SectionHeading";
import { experience } from "../data/content";

// The reading line: a fixed height on screen (fraction of the viewport).
// The signal head on the timeline always sits exactly level with it.
const READING_LINE = 0.45;

// A generic LED schematic symbol (anode on top, cathode bar below, two
// emission arrows), drawn on the timeline trace so the signal flows through
// it. state: "off" | "passed" (dimly lit) | "on" (the role being read).
function Diode({ state }) {
  return (
    <svg viewBox="0 0 40 48" className={`diode diode-${state}`} aria-hidden="true">
      <line x1="20" y1="0" x2="20" y2="15" className="diode-lead" />
      <polygon points="9,15 31,15 20,30" className="diode-body" />
      <line x1="9" y1="30" x2="31" y2="30" className="diode-bar" />
      <line x1="20" y1="30" x2="20" y2="48" className="diode-lead" />
      <g className="diode-rays">
        <line x1="28" y1="20" x2="36" y2="12" />
        <polyline points="31.5,12 36,12 36,16.5" />
        <line x1="31" y1="25" x2="39" y2="17" />
        <polyline points="34.5,17 39,17 39,21.5" />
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
      const head = Math.max(0, Math.min(box.height, window.innerHeight * READING_LINE - box.top));
      list.style.setProperty("--signal", `${head}px`);

      // The LED counts as reached once the head touches its body.
      let reached = -1;
      diodeRefs.current.forEach((el, i) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        if (r.top + r.height * 0.3 - box.top <= head) reached = i;
      });
      const done = head >= box.height - 1 && box.bottom < window.innerHeight * READING_LINE;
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

        <div className="relative" ref={listRef} style={{ "--signal": "0px" }}>
          {/* Dark trace, the lit part above the signal head, and the head. */}
          <div className="absolute left-[15px] top-0 bottom-0 w-px bg-border-hi sm:left-[19px]" aria-hidden="true" />
          <div
            className="absolute left-[15px] top-0 w-px bg-trace shadow-[0_0_8px_rgba(46,230,168,0.8)] sm:left-[19px]"
            style={{ height: "var(--signal)" }}
            aria-hidden="true"
          />
          <div className="signal-head left-[15px] sm:left-[19px]" style={{ top: "var(--signal)" }} aria-hidden="true" />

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
                    // Sized so the diode's leads (at half its width) sit on
                    // the trace: 40px wide → x 16 on phones, 48px → x 20.
                    className="absolute -left-[4px] top-1 block h-12 w-10 sm:h-[58px] sm:w-12"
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
