import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import SectionHeading from "./SectionHeading";
import { experience } from "../data/content";

// Which role sits on the "reading line" — a thin band 40% down the viewport.
// Whichever card crosses it lights its LED; scrolling on hands the glow to the
// next role down the signal path.
function useActiveIndex(count) {
  const refs = useRef([]);
  const [active, setActive] = useState(-1);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(Number(entry.target.dataset.index));
        }
      },
      { rootMargin: "-40% 0px -59% 0px" }
    );
    refs.current.slice(0, count).forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, [count]);

  return [refs, active];
}

export default function Experience({ standalone = false }) {
  const [itemRefs, active] = useActiveIndex(experience.length);
  const listRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ["start 40%", "end 40%"],
  });
  const traceFill = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  return (
    <section id="experience" className="relative border-b border-border bg-bg-soft">
      <div className="mx-auto max-w-6xl px-6 py-24">
        <SectionHeading
          index="02"
          title="Experience"
          level={standalone ? 1 : 2}
          subtitle="Signal path through the roles that got me here."
        />

        <div className="relative" ref={listRef}>
          {/* Dark copper trace, with a lit trace that follows the scroll. */}
          <div
            className="absolute left-[15px] top-2 bottom-0 w-px bg-border-hi sm:left-[19px]"
            aria-hidden="true"
          />
          <motion.div
            className="absolute left-[15px] top-2 bottom-0 w-px origin-top bg-trace shadow-[0_0_8px_rgba(46,230,168,0.8)] sm:left-[19px]"
            style={{ scaleY: traceFill }}
            aria-hidden="true"
          />

          <ul className="space-y-10">
            {experience.map((job, i) => {
              const lit = i === active;
              return (
                <motion.li
                  key={`${job.company}-${job.start}`}
                  ref={(el) => {
                    itemRefs.current[i] = el;
                  }}
                  data-index={i}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.5, delay: i * 0.05 }}
                  className="relative pl-10 sm:pl-14"
                >
                  <span
                    data-lit={lit}
                    aria-hidden="true"
                    className={`timeline-led absolute left-0 top-1.5 flex h-8 w-8 items-center justify-center rounded-full border-2 bg-panel sm:h-10 sm:w-10 ${
                      job.current ? "border-trace" : "border-border-hi"
                    }`}
                  >
                    <span
                      className={`timeline-led-die h-2.5 w-2.5 rounded-full ${
                        job.current && !lit ? "animate-blink bg-trace" : "bg-muted"
                      }`}
                    />
                  </span>

                  <div
                    className={`rounded-lg border bg-panel/70 p-5 transition-colors duration-500 sm:p-6 ${
                      lit ? "border-trace-dim" : "border-border"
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

          {!standalone && (
            <p className="mt-10 pl-10 font-mono text-sm sm:pl-14">
              <a href="/experience" className="text-trace hover:underline">
                full experience page →
              </a>
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
