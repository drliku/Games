"use client";

import { useCallback, useRef, useState } from "react";
import { Chess } from "chess.js";
import { clsx } from "clsx";
import { Eye, EyeOff, FlipVertical2, RotateCcw, Undo2 } from "lucide-react";
import type { BoardOrientation, MoveSpec, Square } from "@/types/chess";
import { START_FEN } from "@/lib/chess/rules";
import { ChessBoard } from "./ChessBoard";
import { useMoveInteraction } from "./use-move-interaction";
import { Button } from "@/components/ui/Button";
import { useSettingsStore } from "@/store/settings-store";
import { MOVEMENT_RULES } from "@/lib/chess/rules";

function describeStatus(game: Chess): { text: string; tone: "normal" | "check" | "over" } {
  const side = game.turn() === "w" ? "White" : "Black";
  if (game.isCheckmate()) return { text: `Checkmate! ${side === "White" ? "Black" : "White"} wins.`, tone: "over" };
  if (game.isStalemate()) return { text: `Stalemate. ${side} has no legal moves but is not in check, so the game is a draw.`, tone: "over" };
  if (game.isInsufficientMaterial()) return { text: "Draw: neither side has enough pieces left to checkmate.", tone: "over" };
  if (game.isThreefoldRepetition()) return { text: "Draw by threefold repetition.", tone: "over" };
  if (game.isDrawByFiftyMoves()) return { text: "Draw by the fifty-move rule.", tone: "over" };
  if (game.inCheck()) return { text: `${side} is in check and must get out of it.`, tone: "check" };
  return { text: `${side} to move.`, tone: "normal" };
}

/** A sandbox where the learner plays legal moves for both sides in turn. */
export function FreePracticeBoard() {
  const defaultOrientation = useSettingsStore((s) => s.boardOrientation);
  const gameRef = useRef(new Chess(START_FEN));
  const [fen, setFen] = useState(START_FEN);
  const [history, setHistory] = useState<string[]>([]);
  const [lastMove, setLastMove] = useState<{ from: Square; to: Square } | null>(null);
  const [flipped, setFlipped] = useState<BoardOrientation | null>(null);
  const [showMoves, setShowMoves] = useState(true);
  const [message, setMessage] = useState<string | null>(null);
  const [status, setStatus] = useState(() => describeStatus(new Chess(START_FEN)));
  const orientation = flipped ?? defaultOrientation;

  const sync = useCallback(() => {
    const game = gameRef.current;
    const verbose = game.history({ verbose: true });
    const last = verbose.at(-1);
    setStatus(describeStatus(game));
    setFen(game.fen());
    setHistory(game.history());
    setLastMove(last ? { from: last.from as Square, to: last.to as Square } : null);
  }, []);

  const onAttempt = useCallback(
    (move: MoveSpec) => {
      const game = gameRef.current;
      const piece = game.get(move.from);
      try {
        game.move({ from: move.from, to: move.to, promotion: move.promotion });
        setMessage(null);
        sync();
        return true;
      } catch {
        if (piece) {
          setMessage(
            game.inCheck()
              ? "That move doesn't get your king out of check. Every move must leave your king safe."
              : `That's not a legal move. ${MOVEMENT_RULES[piece.type]} A piece also can't leave its own king in check.`,
          );
        }
        return false;
      }
    },
    [sync],
  );

  const interaction = useMoveInteraction({ fen, enabled: status.tone !== "over", onAttempt });

  const restart = () => {
    gameRef.current = new Chess(START_FEN);
    setMessage(null);
    sync();
  };
  const undo = () => {
    gameRef.current.undo();
    setMessage(null);
    sync();
  };

  const moves: { n: number; white: string; black?: string }[] = [];
  for (let i = 0; i < history.length; i += 2) moves.push({ n: i / 2 + 1, white: history[i], black: history[i + 1] });

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="mx-auto w-full max-w-[600px]">
        <ChessBoard
          id="practice"
          fen={fen}
          orientation={orientation}
          selected={interaction.selected}
          legalTargets={showMoves ? interaction.targets : []}
          lastMove={lastMove}
          canDragPiece={interaction.canDrag}
          onSquareClick={interaction.handleSquareClick}
          onPieceDrop={interaction.handleDrop}
          promotion={interaction.promotion}
          label="Free practice board"
        />
      </div>
      <div className="space-y-4">
        <div
          className={clsx(
            "rounded-2xl border px-4 py-3.5",
            status.tone === "over" && "border-gold/50 bg-gold-soft",
            status.tone === "check" && "border-danger/30 bg-danger-soft",
            status.tone === "normal" && "border-line bg-surface",
          )}
          aria-live="polite"
        >
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-ink-faint">Game status</p>
          <p className="mt-0.5 font-bold text-ink">{status.text}</p>
          {message && <p className="mt-2 text-sm leading-snug text-ink-soft">{message}</p>}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Button variant="secondary" onClick={restart} icon={<RotateCcw className="size-4" />}>
            Restart
          </Button>
          <Button variant="secondary" onClick={undo} disabled={history.length === 0} icon={<Undo2 className="size-4" />}>
            Undo
          </Button>
          <Button
            variant="secondary"
            onClick={() => setFlipped(orientation === "white" ? "black" : "white")}
            icon={<FlipVertical2 className="size-4" />}
          >
            Flip board
          </Button>
          <Button
            variant="secondary"
            onClick={() => setShowMoves((v) => !v)}
            icon={showMoves ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
            aria-pressed={showMoves}
          >
            {showMoves ? "Moves shown" : "Moves hidden"}
          </Button>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-4">
          <p className="mb-2 text-[13px] font-bold text-ink-soft">Moves played</p>
          {moves.length === 0 ? (
            <p className="text-sm text-ink-faint">No moves yet. White moves first.</p>
          ) : (
            <ol className="scrollbar-thin grid max-h-48 grid-cols-[auto_1fr_1fr] gap-x-3 gap-y-1 overflow-y-auto font-mono text-sm">
              {moves.map((m) => (
                <li key={m.n} className="contents">
                  <span className="text-ink-faint">{m.n}.</span>
                  <span className="font-semibold text-ink">{m.white}</span>
                  <span className="font-semibold text-ink">{m.black ?? ""}</span>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </div>
  );
}
