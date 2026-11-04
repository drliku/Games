import { getPuzzle } from './data/puzzles';
import { useRoute } from './hooks/useRoute';
import { useTheme } from './hooks/useTheme';
import { Game } from './pages/Game';
import { Home } from './pages/Home';
import { HowToPlay } from './pages/HowToPlay';
import { PuzzleSelect } from './pages/PuzzleSelect';

export default function App() {
  useTheme();
  const route = useRoute();

  if (route.page === 'select') return <PuzzleSelect difficulty={route.difficulty} />;
  if (route.page === 'how') return <HowToPlay />;
  if (route.page === 'play') {
    const puzzle = getPuzzle(route.id);
    // Keyed by id so every puzzle starts with fresh game state.
    if (puzzle) return <Game key={puzzle.id} puzzle={puzzle} />;
  }
  return <Home />;
}
