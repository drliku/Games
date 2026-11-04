import type { FigureSource, HistoricalFigure } from "../types/game";
import { ancientFigures } from "./figures/ancient";
import { artsFigures } from "./figures/arts";
import { explorationFigures } from "./figures/exploration";
import { scienceFigures } from "./figures/science";
import { worldFigures } from "./figures/world";
import { localPortraits } from "./localPortraits";
import { portraits } from "./portraits";

/**
 * All playable figures. To add more, append entries to one of the files in
 * `./figures/` (or add a new file and spread it in here), then run
 * `npm run portraits` to look up portrait images and `npm run validate`.
 */
export const figureSources: FigureSource[] = [
  ...ancientFigures,
  ...scienceFigures,
  ...artsFigures,
  ...explorationFigures,
  ...worldFigures,
];

/** Figures with their original (remote) portrait URLs. */
export const remoteFigures: HistoricalFigure[] = figureSources.map(({ wikiTitle: _wikiTitle, ...f }) => ({
  ...f,
  imageUrl: f.imageUrl ?? portraits[f.id] ?? "",
}));

/** Playable figures. Bundled copies of portraits (see `npm run portraits:download`) win over remote URLs. */
export const historicalFigures: HistoricalFigure[] = remoteFigures.map((f) => ({
  ...f,
  imageUrl: localPortraits[f.id] ?? f.imageUrl,
}));

export const figureById: ReadonlyMap<string, HistoricalFigure> = new Map(historicalFigures.map((f) => [f.id, f]));
