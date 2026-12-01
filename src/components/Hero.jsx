import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ArrowDown, Mail } from "lucide-react";
import CircuitBackground from "./CircuitBackground";
import { GithubIcon, InstagramIcon, LinkedinIcon } from "./BrandIcons";
import { ResistorIcon, ChipIcon, CapacitorIcon } from "./ElectronicIcons";
import GlitchName from "./GlitchName";
import SignalBurst from "./SignalBurst";
import { personal, stats } from "../data/content";

const STAT_ICONS = [ResistorIcon, ChipIcon, CapacitorIcon];

const ROLES = [
  "Embedded Firmware Engineer",
  "Bare-Metal & FreeRTOS Developer",
  "Peripheral Drivers — UART / SPI / I2C / I2S",
  "Audio Products — TWS, Soundbars, Speakers",
  "Embedded GUI — LVGL & Qt",
];

function useTypewriter(words, { typeMs = 55, deleteMs = 30, holdMs = 1400 } = {}) {
  const [wordIndex, setWordIndex] = useState(0);
  const [text, setText] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const current = words[wordIndex % words.length];
    let timeout;

    if (!deleting && text === current) {
      timeout = setTimeout(() => setDeleting(true), holdMs);
    } else if (deleting && text === "") {
      setDeleting(false);
      setWordIndex((i) => i + 1);
    } else {
      timeout = setTimeout(() => {
        setText((t) =>
          deleting ? current.slice(0, t.length - 1) : current.slice(0, t.length + 1)
        );
      }, deleting ? deleteMs : typeMs);
    }
    return () => clearTimeout(timeout);
  }, [text, deleting, wordIndex, words, typeMs, deleteMs, holdMs]);

  return text;
}

export default function Hero({ started = true }) {
  const typed = useTypewriter(ROLES);
  const sectionRef = useRef(null);
  const nameRef = useRef(null);

  return (
    <section
      ref={sectionRef}
      id="top"
      className="relative overflow-hidden border-b border-border pcb-grid-bg"
    >
      <CircuitBackground containerRef={sectionRef} className="opacity-95" />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-bg/25 to-bg" />
      <SignalBurst targetRef={nameRef} containerRef={sectionRef} active={started} />

      <div className="relative mx-auto flex min-h-[88vh] max-w-6xl flex-col justify-center px-6 py-24">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="mb-4 font-mono text-sm text-copper"
          data-obstacle="text"
        >
          {"// blink_led.c"}
        </motion.p>

        {/* Not faded in: the name is the one thing that must be visible in the
            pre-rendered HTML before any script runs. */}
        <div className="max-w-3xl">
          <p className="block font-mono text-xl font-semibold text-muted sm:text-2xl" data-obstacle="text">
            I&apos;m
          </p>
          <div
            ref={nameRef}
            data-obstacle="name"
            className="seg-slot mt-3 block text-[1.15rem] sm:text-[1.6rem] md:text-[2.1rem]"
          >
            <span className="name-retro seg-ghost" aria-hidden="true">
              {personal.name.replace(/\S/g, "8")}
            </span>
            <GlitchName text={personal.name} className="name-retro block" />
          </div>
        </div>

        <div
          className="mt-4 h-8 font-mono text-lg text-muted sm:text-xl"
          data-obstacle="typed"
          data-longest={ROLES.reduce((a, b) => (b.length > a.length ? b : a))}
        >
          <span className="text-copper">$</span> {typed}
          <span className="ml-1 inline-block h-5 w-2.5 translate-y-0.5 animate-blink bg-trace" />
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.6 }}
          className="mt-6 max-w-xl text-base text-muted sm:text-lg"
          data-obstacle="text"
        >
          {personal.bio}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.5 }}
          className="mt-8 flex flex-wrap items-center gap-4"
          data-obstacle="children"
        >
          <a
            href="#projects"
            className="rounded border border-trace bg-trace/10 px-5 py-2.5 font-mono text-sm font-semibold text-trace transition-colors hover:bg-trace/20"
          >
            view_projects()
          </a>
          <a
            href="#contact"
            className="rounded border border-border-hi px-5 py-2.5 font-mono text-sm text-text transition-colors hover:border-trace hover:text-trace"
          >
            get_in_touch()
          </a>
          <div className="flex items-center gap-3 pl-2 text-muted">
            <a href={`mailto:${personal.email}`} aria-label="Email" className="hover:text-trace">
              <Mail size={18} />
            </a>
            <a href={personal.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="hover:text-trace">
              <LinkedinIcon size={18} />
            </a>
            <a href={personal.github} target="_blank" rel="noreferrer" aria-label="GitHub" className="hover:text-trace">
              <GithubIcon size={18} />
            </a>
            <a href={personal.instagram} target="_blank" rel="noreferrer" aria-label="Instagram" className="hover:text-trace">
              <InstagramIcon size={18} />
            </a>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 0.6 }}
          className="mt-16 grid grid-cols-1 gap-4 sm:grid-cols-3"
          data-obstacle="children"
        >
          {stats.map((s, i) => {
            const Icon = STAT_ICONS[i % STAT_ICONS.length];
            return (
              <div
                key={s.label}
                className="flex items-center gap-3 rounded border border-border bg-panel/60 px-4 py-3"
              >
                <Icon size={28} className="shrink-0 text-copper" />
                <div>
                  <div className="font-mono text-xl font-bold text-trace">{s.value}</div>
                  <div className="mt-0.5 text-[11px] uppercase tracking-wider text-muted">
                    {s.label}
                  </div>
                </div>
              </div>
            );
          })}
        </motion.div>
      </div>

      <a
        href="#about"
        className="absolute bottom-6 left-1/2 -translate-x-1/2 text-muted hover:text-trace"
        aria-label="Scroll down"
        data-obstacle="box"
      >
        <motion.span
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 1.6, repeat: Infinity }}
          className="block"
        >
          <ArrowDown size={20} />
        </motion.span>
      </a>
    </section>
  );
}
