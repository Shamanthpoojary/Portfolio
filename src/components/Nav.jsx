import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";

const SECTIONS = [
  { id: "about", label: "about" },
  { id: "experience", label: "experience" },
  { id: "skills", label: "skills" },
  { id: "projects", label: "projects" },
  { id: "education", label: "education" },
  { id: "availability", label: "freelance" },
  { id: "contact", label: "contact" },
];

// On the home page the links scroll to sections; on any other page they lead
// back to the matching section of the home page.
export default function Nav({ home = true }) {
  const LINKS = SECTIONS.map((s) => ({ href: `${home ? "" : "/"}#${s.id}`, label: s.label }));
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-colors ${
        scrolled
          ? "border-border bg-bg/90 backdrop-blur"
          : "border-transparent bg-transparent"
      }`}
    >
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <a href={home ? "#top" : "/"} className="flex items-center gap-2 font-mono text-sm font-semibold">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-trace opacity-60" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-trace" />
          </span>
          <span className="text-text">shamanth</span>
          <span className="text-trace">.fw</span>
        </a>

        <ul className="hidden items-center gap-8 font-mono text-xs uppercase tracking-wider text-muted md:flex">
          {LINKS.map((link) => (
            <li key={link.href}>
              <a href={link.href} className="transition-colors hover:text-trace">
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <button
          className="text-text md:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle navigation"
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {open && (
        <ul className="flex flex-col gap-1 border-t border-border bg-bg px-6 py-4 font-mono text-sm text-muted md:hidden">
          {LINKS.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="block py-2 transition-colors hover:text-trace"
                onClick={() => setOpen(false)}
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}
