import { motion } from "framer-motion";
import { forwardRef } from "react";

interface ClueCardProps {
  index: number;
  text: string;
  isLatest: boolean;
}

export const ClueCard = forwardRef<HTMLLIElement, ClueCardProps>(function ClueCard({ index, text, isLatest }, ref) {
  return (
    <motion.li
      ref={ref}
      layout="position"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className={`flex scroll-mt-24 scroll-mb-8 gap-4 rounded-2xl border p-4 transition-colors duration-300 sm:p-5 ${
        isLatest ? "border-accent/50 bg-accent-soft/60" : "border-line bg-surface-2/50"
      }`}
    >
      <span
        className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-semibold transition-colors duration-300 ${
          isLatest ? "bg-accent text-on-accent" : "bg-line text-muted"
        }`}
        aria-hidden
      >
        {index + 1}
      </span>
      <p className={`pt-0.5 font-medium leading-snug ${isLatest ? "text-lg text-ink sm:text-xl" : "text-base text-muted sm:text-lg"}`}>
        <span className="sr-only">Clue {index + 1}: </span>
        {text}
      </p>
    </motion.li>
  );
});
