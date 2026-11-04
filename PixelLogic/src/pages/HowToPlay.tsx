import { TopBar } from '../components/Chrome';
import { Tutorial } from '../components/Tutorial';
import { navigate } from '../hooks/useRoute';

export function HowToPlay() {
  return (
    <div className="min-h-dvh pb-14">
      <TopBar onBack={() => navigate({ page: 'home' })} backLabel="Home" center={<span className="font-display text-base font-semibold text-ink">Pixel Logic</span>} />
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <h1 className="mt-6 font-display text-3xl font-semibold text-ink">How to Play</h1>
        <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-faint">
          Each number is a clue about one row or column. Fill squares to match every clue and a picture appears.
        </p>
        <div className="mt-6">
          <Tutorial />
        </div>
        <div className="mt-8 rounded-2xl border border-line bg-panel p-5 text-sm text-muted">
          <h2 className="font-display text-base font-semibold text-ink">Controls</h2>
          <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
            <li><b className="text-ink">Left-click / tap</b> — fill a square</li>
            <li><b className="text-ink">Right-click / X tool</b> — mark a square empty</li>
            <li><b className="text-ink">Drag</b> — paint along a row or column</li>
            <li><b className="text-ink">Z / Y</b> — undo / redo</li>
            <li><b className="text-ink">H</b> — reveal one square as a hint</li>
            <li><b className="text-ink">R</b> — restart (asks first)</li>
            <li><b className="text-ink">Arrow keys + Space / X</b> — play with the keyboard</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
