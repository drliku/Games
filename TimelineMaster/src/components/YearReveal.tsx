import { useEffect, useState } from "react";
import { animate } from "framer-motion";
import { formatYear, type HistoricalEvent } from "../data/events";

/** Rolls the number from the known event's year to the mystery year, then settles. */
export default function YearReveal({ from, event }: { from: number; event: HistoricalEvent }) {
  const [value, setValue] = useState(from);

  useEffect(() => {
    const controls = animate(from, event.year, {
      duration: 0.9,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setValue(Math.round(v)),
    });
    return () => controls.stop();
  }, [from, event.year]);

  const done = value === event.year;
  const shown = value === 0 ? 1 : value; // there is no year 0
  return (
    <span className="tabular-nums">
      {formatYear({ year: shown, approx: done ? event.approx : false })}
    </span>
  );
}
