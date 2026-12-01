import { useEffect, useState } from "react";

const PAGES = [
  { href: "/", label: "home", note: "the whole board" },
  { href: "/about", label: "about", note: "who I am and how I work" },
  { href: "/experience", label: "experience", note: "roles and what I shipped" },
  { href: "/projects/uartx", label: "uartx", note: "my open-source serial terminal" },
];

// One file (dist/404.html) answers every unknown URL, so the requested path is
// only known in the browser. It's filled in after hydration to keep the
// server and client markup identical.
export default function NotFoundPage() {
  const [path, setPath] = useState("");
  useEffect(() => setPath(window.location.pathname), []);

  return (
    <section className="relative border-b border-border pcb-grid-bg">
      <div className="mx-auto max-w-3xl px-6 py-24 sm:py-32">
        <p className="font-mono text-sm text-copper">{"// i2c_scan()"}</p>
        <h1 className="mt-3 font-mono text-4xl font-bold text-text sm:text-5xl">
          404 <span className="text-danger">NACK</span>
        </h1>
        <p className="mt-3 font-mono text-lg text-muted">Device not found on the bus.</p>

        <div className="mt-8 rounded-lg border border-border bg-panel p-5 font-mono text-xs leading-relaxed sm:text-sm">
          <div className="text-muted">$ i2cdetect -y 1</div>
          <div className="text-muted">
            scanning <span className="text-text">{path || "this address"}</span> ...
          </div>
          <div className="text-danger">E/I2C: no ACK at this address</div>
          <div className="text-amber">W/NAV: page moved or never existed</div>
          <div className="mt-2 text-trace">&gt; devices that do respond:</div>
        </div>

        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {PAGES.map((p) => (
            <li key={p.href}>
              <a
                href={p.href}
                className="group flex items-center justify-between rounded-lg border border-border bg-panel/60 px-4 py-3 transition-colors hover:border-trace"
              >
                <span>
                  <span className="block font-mono text-sm font-semibold text-text group-hover:text-trace">
                    {p.href}
                  </span>
                  <span className="block text-xs text-muted">{p.note}</span>
                </span>
                <span className="font-mono text-xs text-trace">ACK</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
