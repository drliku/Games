import { AnimatePresence, motion } from "framer-motion";
import type { HistoricalEvent } from "../data/events";
import { useEventImage } from "../lib/images";

/** Same backdrop for every event while its photo loads, so the colour never hints at the era. */
const FALLBACK = "radial-gradient(circle at 30% 20%, #3a4680 0%, #232f5c 50%, #121833 100%)";

export default function CardBackground({ event }: { event: HistoricalEvent }) {
  const src = useEventImage(event);

  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: FALLBACK }}>
      <AnimatePresence>
        {src && (
          <motion.img
            key={src}
            src={src}
            alt=""
            draggable={false}
            className="absolute inset-0 h-full w-full object-cover"
            initial={{ opacity: 0, scale: 1.12 }}
            animate={{ opacity: 1, scale: 1.02 }}
            exit={{ opacity: 0 }}
            transition={{ opacity: { duration: 0.6 }, scale: { duration: 8, ease: "easeOut" } }}
          />
        )}
      </AnimatePresence>
      {/* Readability overlays */}
      <div className="absolute inset-0 bg-ink/55" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/20 to-ink/50" />
    </div>
  );
}
