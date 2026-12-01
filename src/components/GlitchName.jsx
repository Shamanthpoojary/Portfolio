import { useEffect, useRef, useState } from "react";

function randomBit() {
  return Math.random() < 0.5 ? "0" : "1";
}

// Preserves spaces so the layout never reflows mid-glitch.
function scramble(text, revealCount) {
  return text
    .split("")
    .map((ch, i) => (ch === " " || i < revealCount ? ch : randomBit()))
    .join("");
}

const SCRAMBLE_MS = 380;
const SCRAMBLE_TICK = 45;
const DECODE_TICK = 35;
const FIRST_GLITCH_DELAY = 1800;
const REPEAT_EVERY = 14000;

// The real <h1> always holds the plain name, so crawlers, screen readers and
// the pre-rendered HTML all read "Shamanth S Poojary". The 0/1 scramble runs on
// an aria-hidden copy stacked on top; the heading only fades out (opacity keeps
// it in the accessibility tree) for the fraction of a second the copy is busy.
export default function GlitchName({ text, className }) {
  const [display, setDisplay] = useState(null);
  const timers = useRef([]);

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const track = (id) => {
      timers.current.push(id);
      return id;
    };

    function decodeTick(revealed) {
      if (revealed < text.length) {
        setDisplay(scramble(text, revealed));
        track(setTimeout(() => decodeTick(revealed + 1), DECODE_TICK));
      } else {
        setDisplay(null);
      }
    }

    function scrambleTick(elapsed) {
      setDisplay(scramble(text, 0));
      if (elapsed < SCRAMBLE_MS) {
        track(setTimeout(() => scrambleTick(elapsed + SCRAMBLE_TICK), SCRAMBLE_TICK));
      } else {
        decodeTick(0);
      }
    }

    track(setTimeout(() => scrambleTick(0), FIRST_GLITCH_DELAY));
    const interval = setInterval(() => scrambleTick(0), REPEAT_EVERY);

    return () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
      clearInterval(interval);
    };
  }, [text]);

  const glitching = display !== null;

  return (
    <>
      <h1 className={glitching ? `${className} opacity-0` : className}>{text}</h1>
      {glitching && (
        <span className={`${className} seg-overlay`} aria-hidden="true">
          {display}
        </span>
      )}
    </>
  );
}
