import { Hand, Keyboard, Lightbulb, Shuffle, Sparkles, Star } from 'lucide-react';
import Modal from './Modal';

const STEPS = [
  { icon: Hand, title: 'Swipe to spell', text: 'Drag across the letters in the wheel, then let go to submit the word.' },
  { icon: Sparkles, title: 'Fill the crossword', text: 'Correct words drop into the grid. Find every word to finish the puzzle.' },
  { icon: Star, title: 'Bonus words', text: 'Real words that are not in the grid are saved to your bonus list.' },
  { icon: Lightbulb, title: 'Hints & definitions', text: 'Hints reveal one letter. Tap any finished word in the grid to see its meaning.' },
  { icon: Shuffle, title: 'Shuffle', text: 'Stuck? Shuffle the wheel to see the letters in a new order.' },
  { icon: Keyboard, title: 'Tap or type', text: 'Tap letters one by one and press ✓, or type on a keyboard and press Enter.' },
];

export default function HowToPlayModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} title="How to Play">
      <ul className="space-y-3">
        {STEPS.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex gap-3 rounded-2xl bg-white/[0.04] p-3">
            <span className="accent-grad grid size-10 shrink-0 place-items-center rounded-xl text-white">
              <Icon size={20} aria-hidden="true" />
            </span>
            <span>
              <span className="block font-semibold">{title}</span>
              <span className="block text-sm leading-snug text-slate-400">{text}</span>
            </span>
          </li>
        ))}
      </ul>
      <button onClick={onClose} className="accent-grad mt-5 w-full rounded-2xl py-3 font-bold text-white shadow-lg">
        Got it
      </button>
    </Modal>
  );
}
