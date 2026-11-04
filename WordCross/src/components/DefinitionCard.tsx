import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, X } from 'lucide-react';

export interface DefinitionEntry {
  word: string;
  text: string | null;
}

interface Props {
  entries: DefinitionEntry[] | null;
  id: number;
  onClose: () => void;
}

/** Floating card with the meaning of a discovered word. */
export default function DefinitionCard({ entries, id, onClose }: Props) {
  return (
    <AnimatePresence>
      {entries && entries.length > 0 && (
        <motion.div
          key={id}
          role="status"
          className="absolute inset-x-0 bottom-1 z-10 mx-auto w-full max-w-md rounded-2xl border border-white/10 bg-slate-900/95 p-3.5 pr-11 shadow-2xl backdrop-blur"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          transition={{ duration: 0.2 }}
        >
          <button
            onClick={onClose}
            aria-label="Close definition"
            className="absolute right-2 top-2 grid size-8 place-items-center rounded-full text-slate-400 hover:bg-white/10 hover:text-white"
          >
            <X size={16} />
          </button>
          <div className="space-y-2">
            {entries.map((e) => (
              <div key={e.word}>
                <div className="flex items-center gap-2 text-sm font-bold tracking-wider">
                  <BookOpen size={15} className="text-[var(--a1)]" aria-hidden="true" />
                  {e.word}
                </div>
                <p className="mt-0.5 text-sm leading-snug text-slate-300">{e.text ?? 'No definition available.'}</p>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
