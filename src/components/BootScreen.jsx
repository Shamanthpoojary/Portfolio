import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const BOOT_LINES = [
  "$ power_on --target=firmware_engineer",
  "[  0.001] initializing clock tree ......... OK",
  "[  0.014] mounting bootloader ............. OK",
  "[  0.082] loading firmware image: shamanth.bin",
  "[  0.140] verifying checksum .............. OK",
  "[  0.201] starting RTOS scheduler .......... OK",
  "[  0.256] enumerating peripherals: UART, SPI, I2C, GPIO",
  "[  0.318] link established ................ 100%",
  "> boot complete",
];

export default function BootScreen({ onDone }) {
  const [visible, setVisible] = useState(true);
  const [lineCount, setLineCount] = useState(0);

  // The boot sequence plays once per visit. Coming back to the home page
  // (e.g. the Back button on a project page) skips it; an inline script in
  // index.html already hid it before first paint, so it never flashes.
  useEffect(() => {
    if (document.documentElement.classList.contains("booted")) {
      setVisible(false);
      onDone?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, on mount
  }, []);

  useEffect(() => {
    if (!visible) return;
    if (lineCount >= BOOT_LINES.length) {
      const t = setTimeout(() => {
        setVisible(false);
        try {
          sessionStorage.setItem("booted", "1");
        } catch {
          // Storage blocked: the boot screen just plays again next time.
        }
        onDone?.();
      }, 350);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setLineCount((c) => c + 1), 140);
    return () => clearTimeout(t);
  }, [lineCount, onDone, visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="boot-failsafe fixed inset-0 z-50 flex items-center justify-center bg-bg"
          aria-hidden="true"
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="w-full max-w-lg px-6 font-mono text-xs sm:text-sm">
            {BOOT_LINES.slice(0, lineCount).map((line, i) => (
              <div
                key={i}
                className={
                  line.startsWith(">")
                    ? "mt-2 text-trace text-glow"
                    : "text-muted"
                }
              >
                {line}
              </div>
            ))}
            <span className="inline-block h-3.5 w-2 translate-y-0.5 animate-blink bg-trace" />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
