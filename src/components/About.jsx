import { motion } from "framer-motion";
import { Cpu, Cable, AudioLines } from "lucide-react";
import SectionHeading from "./SectionHeading";
import { personal } from "../data/content";

const PILLARS = [
  {
    icon: Cpu,
    title: "Bare-Metal & RTOS",
    body: "Firmware built directly on STM32, ESP32 and nRF5 silicon — bare-metal, FreeRTOS and Zephyr, from board bring-up through production.",
  },
  {
    icon: Cable,
    title: "Drivers & Interfaces",
    body: "Low-level peripheral drivers and hardware abstraction layers across UART, SPI, I2C, GPIO, ADC and EEPROM/Flash.",
  },
  {
    icon: AudioLines,
    title: "Audio Products",
    body: "TWS earbuds, soundbars and party speakers end to end: schematic and PCB, I2S, codecs and amplifiers, DSP tuning, through to release.",
  },
];

export default function About({ standalone = false }) {
  return (
    <section id="about" className="relative border-b border-border">
      <div className="mx-auto max-w-6xl px-6 py-24">
        <SectionHeading
          index="01"
          title={standalone ? "About Shamanth Poojary" : "About"}
          level={standalone ? 1 : 2}
          subtitle="A quick datasheet on how I work."
        />

        <div className="grid gap-10 lg:grid-cols-5">
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-2"
          >
            <div className="rounded-lg border border-border bg-panel p-6 font-mono text-sm">
              <div className="mb-4 flex items-center gap-2 border-b border-border pb-3 text-xs text-muted">
                <span className="h-2.5 w-2.5 rounded-full bg-danger/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-trace/70" />
                <span className="ml-2">about.json</span>
              </div>
              <pre className="whitespace-pre-wrap text-muted">
{`{
  "name": "`}<span className="text-trace">{personal.name}</span>{`",
  "role": "`}<span className="text-copper">{personal.role}</span>{`",
  "based_in": "`}<span className="text-text">{personal.location}</span>{`",
  "focus": [
    "bare-metal & RTOS firmware",
    "peripheral drivers",
    "audio hardware & firmware"
  ],
  "status": "`}<span className="text-trace">actively building</span>{`"
}`}
              </pre>
            </div>
          </motion.div>

          <div className="grid gap-5 lg:col-span-3">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.5 }}
              className="text-base leading-relaxed text-muted sm:text-lg"
            >
              {personal.summary}
            </motion.p>

            {!standalone && (
              <p className="font-mono text-sm">
                <a href="/about" className="text-trace hover:underline">
                  more about me →
                </a>
              </p>
            )}

            <div className="grid gap-4 sm:grid-cols-3">
              {PILLARS.map((p, i) => (
                <motion.div
                  key={p.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  className="group rounded-lg border border-border bg-panel/60 p-5 transition-colors hover:border-trace"
                >
                  <p.icon className="mb-3 text-trace" size={22} />
                  <h3 className="font-mono text-sm font-semibold text-text">{p.title}</h3>
                  <p className="mt-2 text-sm text-muted">{p.body}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
