import { ArrowLeft, Download } from "lucide-react";
import { GithubIcon } from "../components/BrandIcons";
import UartxDemoButton from "../components/UartxDemo";
import { personal, projects, SITE_URL } from "../data/content";

const uartx = projects.find((p) => p.id === "uartx");

// SoftwareApplication structured data, so search results can show UartX as an
// app (OS, licence, download) rather than as a plain page.
const schema = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "UartX",
  description: uartx.description,
  url: `${SITE_URL}/projects/uartx`,
  applicationCategory: "DeveloperApplication",
  applicationSubCategory: "Serial terminal / UART debugging",
  operatingSystem: "Windows, macOS, Linux",
  softwareVersion: uartx.version,
  license: "https://opensource.org/licenses/MIT",
  isAccessibleForFree: true,
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  downloadUrl: uartx.releases,
  codeRepository: uartx.repo,
  programmingLanguage: "C++",
  author: { "@type": "Person", "@id": `${SITE_URL}/#person`, name: personal.name, url: `${SITE_URL}/` },
};

// Goes back to wherever the visitor came from on this site (so the home page
// reopens at the Projects card, scroll position intact); opened directly or
// from another site, it falls back to a plain link to the Projects section.
function BackButton() {
  function goBack(e) {
    let sameSite = false;
    try {
      sameSite = document.referrer && new URL(document.referrer).origin === window.location.origin;
    } catch {
      sameSite = false;
    }
    if (sameSite && window.history.length > 1) {
      e.preventDefault();
      window.history.back();
    }
  }

  return (
    <a
      href="/#projects"
      onClick={goBack}
      className="inline-flex items-center gap-2 rounded border border-border-hi px-4 py-2 font-mono text-sm text-text transition-colors hover:border-trace hover:text-trace"
    >
      <ArrowLeft size={16} /> Back
    </a>
  );
}

export default function UartxPage() {
  return (
    <article className="relative border-b border-border">
      <script
        type="application/ld+json"
        // JSON.stringify output is safe here: it contains no "</script".
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <div className="mx-auto max-w-3xl px-6 py-16 sm:py-20">
        <div className="mb-8">
          <BackButton />
        </div>

        <p className="font-mono text-sm text-copper">
          <a href="/#projects" className="hover:text-trace">
            {"// projects"}
          </a>{" "}
          / uartx
        </p>

        <h1 className="mt-3 font-mono text-3xl font-bold text-text sm:text-4xl">{uartx.name}</h1>
        <p className="mt-2 font-mono text-xs text-muted">
          {uartx.org} · {uartx.period}
        </p>

        <p className="mt-8 text-base leading-relaxed text-muted sm:text-lg">{uartx.description}</p>

        <div className="mt-6 flex flex-wrap items-center gap-3 rounded-lg border border-border bg-panel/60 px-4 py-3">
          <UartxDemoButton />
          <span className="text-sm text-muted">
            Try it in the browser: a simulated earbud log you can filter live.
          </span>
        </div>

        <h2 className="mt-12 font-mono text-xl font-bold text-text">Why I built it</h2>
        <p className="mt-3 leading-relaxed text-muted">
          A busy firmware log scrolls past faster than anyone can read it, and the usual fix is to
          strip log statements until the interesting lines are easy to spot. That changes the
          timing of the very code you are trying to debug, and a timing-sensitive bug can vanish the
          moment you go looking for it. UartX takes the opposite approach: the firmware keeps
          printing everything, the full stream is always recorded, and filtering happens on the
          host side, where it costs the target nothing.
        </p>

        <h2 className="mt-12 font-mono text-xl font-bold text-text">What it does</h2>
        <ul className="mt-4 space-y-2">
          {uartx.bullets.map((b) => (
            <li key={b} className="flex gap-2 text-muted">
              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-trace" />
              <span>{b}</span>
            </li>
          ))}
        </ul>

        <h2 className="mt-12 font-mono text-xl font-bold text-text">Built with</h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {uartx.tech.map((t) => (
            <li
              key={t}
              className="rounded border border-border-hi px-2 py-0.5 font-mono text-xs text-muted"
            >
              {t}
            </li>
          ))}
        </ul>

        <div className="mt-12 flex flex-wrap items-center gap-4 font-mono text-sm">
          <a
            href={uartx.repo}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded border border-trace bg-trace/10 px-5 py-2.5 font-semibold text-trace hover:bg-trace/20"
          >
            <GithubIcon size={16} /> source on GitHub
          </a>
          <a
            href={uartx.releases}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded border border-border-hi px-5 py-2.5 text-text hover:border-trace hover:text-trace"
          >
            <Download size={16} /> download latest release
          </a>
        </div>

        <p className="mt-12 text-sm text-muted">
          Found a bug or want a feature?{" "}
          <a href="/?subject=UartX#send-message" className="text-trace hover:underline">
            Send me a message
          </a>
          .
        </p>

        <div className="mt-12 border-t border-border pt-8">
          <BackButton />
        </div>
      </div>
    </article>
  );
}
