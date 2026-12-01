import { motion } from "framer-motion";

// `level` lets a section lead its own page: on /about or /experience the
// section title is that page's <h1>; on the home page it stays an <h2>.
export default function SectionHeading({ index, title, subtitle, level = 2 }) {
  const Heading = level === 1 ? "h1" : "h2";
  return (
    <motion.div
      className="mb-12"
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.6 }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex items-center gap-3 font-mono text-sm text-trace">
        <span className="text-copper">//</span>
        <span>{index}</span>
        <span className="h-px flex-1 max-w-16 bg-border-hi" />
      </div>
      <Heading className="mt-2 font-mono text-2xl font-bold text-text sm:text-3xl">
        {title}
      </Heading>
      {subtitle && (
        <p className="mt-2 max-w-2xl text-sm text-muted sm:text-base">{subtitle}</p>
      )}
    </motion.div>
  );
}
