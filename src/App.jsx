import { useEffect, useState } from "react";
import BootScreen from "./components/BootScreen";
import Nav from "./components/Nav";
import Hero from "./components/Hero";
import About from "./components/About";
import Experience from "./components/Experience";
import Skills from "./components/Skills";
import Projects from "./components/Projects";
import Education from "./components/Education";
import Availability from "./components/Availability";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import UartxPage from "./pages/UartxPage";
import NotFoundPage from "./pages/NotFoundPage";

function HomePage() {
  const [booted, setBooted] = useState(false);

  // The browser resolves a deep link's #hash before the boot screen finishes,
  // so the jump is lost. Redo it once the boot screen is out of the way,
  // instantly rather than smoothly — a deep link should land where it was
  // aimed, not scroll the whole page first.
  useEffect(() => {
    if (!booted) return;
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;
    document.getElementById(id)?.scrollIntoView({ behavior: "auto", block: "start" });
  }, [booted]);

  // The page itself is always rendered and visible underneath; the boot screen
  // is only an overlay on top of it.
  return (
    <>
      <BootScreen onDone={() => setBooted(true)} />
      <Hero started={booted} />
      <About />
      <Experience />
      <div className="h-1.5 pcb-edge" aria-hidden="true" />
      <Skills />
      <Projects />
      <Education />
      <Availability />
      <div className="h-1.5 pcb-edge" aria-hidden="true" />
      <Contact />
    </>
  );
}

function AboutPage() {
  return (
    <>
      <About standalone />
      <Skills />
      <Education />
    </>
  );
}

function ExperiencePage() {
  return (
    <>
      <Experience standalone />
      <Education />
    </>
  );
}

const PAGES = {
  "/": HomePage,
  "/about": AboutPage,
  "/experience": ExperiencePage,
  "/projects/uartx": UartxPage,
  "/404": NotFoundPage,
};

function App({ path = "/" }) {
  // Any unknown path is served 404.html by Vercel, so it must hydrate as the
  // 404 page too, not fall back to the home page.
  const Page = PAGES[path] ?? NotFoundPage;
  return (
    <div className="min-h-screen">
      <Nav home={path === "/"} />
      <main>
        <Page />
      </main>
      <Footer />
    </div>
  );
}

export default App;
