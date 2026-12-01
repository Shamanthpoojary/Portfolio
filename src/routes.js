// Every page the site pre-renders. scripts/prerender.mjs writes one static
// HTML file per entry (with its own <title>, description and canonical URL) and
// builds sitemap.xml from this list, so a new page only needs adding here and
// in App.jsx.
import { personal, projects } from "./data/content";

const uartx = projects.find((p) => p.id === "uartx");

export const routes = [
  {
    path: "/",
    title: `${personal.shortName} — Embedded Firmware Engineer`,
    description: personal.bio,
    priority: "1.0",
  },
  {
    path: "/about",
    title: `About ${personal.shortName} — Embedded Firmware Engineer`,
    description: `About ${personal.name}: ${personal.bio}`,
    priority: "0.8",
  },
  {
    path: "/experience",
    title: `Experience — ${personal.shortName}, Embedded Firmware Engineer`,
    description: `${personal.shortName}'s work history: firmware and audio product development at MIVI, embedded Linux and GNSS tooling at SpanIdea, and STM32/ESP32 firmware at Zilliot Technologies.`,
    priority: "0.8",
  },
  {
    path: "/projects/uartx",
    title: `UartX: UART Debugging & Log Analysis Tool — ${personal.shortName}`,
    description: uartx.description,
    priority: "0.7",
  },
  {
    // Written to dist/404.html, which Vercel serves for any unknown URL.
    path: "/404",
    title: `Page not found — ${personal.shortName}`,
    description: "This page does not exist.",
    noindex: true,
  },
];

export function normalizePath(pathname) {
  const p = pathname.replace(/\/index\.html$/, "").replace(/\/+$/, "");
  return p === "" ? "/" : p;
}
