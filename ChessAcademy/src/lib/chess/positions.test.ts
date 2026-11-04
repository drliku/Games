import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createGame, positionError } from "./rules";

/** Every FEN string literal in the source code, with the file it came from. */
function fenLiterals(): { file: string; fen: string }[] {
  const out: { file: string; fen: string }[] = [];
  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(p);
      else if (/\.tsx?$/.test(entry.name) && !entry.name.endsWith(".test.ts")) {
        const src = fs.readFileSync(p, "utf8");
        for (const m of src.matchAll(/"([pnbrqkPNBRQK1-8/]{15,} [wb] [KQkq-]+ [a-h36-]+ \d+ \d+)"/g)) out.push({ file: p, fen: m[1] });
      }
    }
  };
  walk(path.resolve(__dirname, "../.."));
  return out;
}

describe("positions anywhere in the app", () => {
  it("finds the app's positions", () => {
    expect(fenLiterals().length).toBeGreaterThan(150);
  });

  it("every position with both kings is a legal, playable position", () => {
    const problems = fenLiterals()
      .filter(({ fen }) => {
        const placement = fen.split(" ")[0];
        // Diagrams without both kings are display-only and never played.
        return (placement.match(/K/g) ?? []).length === 1 && (placement.match(/k/g) ?? []).length === 1;
      })
      .map(({ file, fen }) => ({ file: path.basename(file), fen, error: positionError(fen) }))
      .filter((p) => p.error);
    expect(problems).toEqual([]);
  });
});

describe("positionError", () => {
  it("rejects a position where the side that just moved is in check", () => {
    // The original Cornered King puzzle: White to move, but Black's king is already attacked.
    expect(positionError("k7/8/1K6/8/8/8/8/7Q w - - 0 1")).toMatch(/in check/);
    expect(() => createGame("k7/8/1K6/8/8/8/8/7Q w - - 0 1")).toThrow(/in check/);
  });

  it("rejects missing or extra kings and accepts normal positions", () => {
    expect(positionError("8/8/8/8/8/8/8/4K3 w - - 0 1")).toMatch(/king/);
    expect(positionError("k7/8/1K6/8/8/8/7Q/8 w - - 0 1")).toBeNull();
    expect(positionError("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1")).toBeNull();
  });
});
