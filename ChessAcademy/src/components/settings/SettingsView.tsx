"use client";

import { useState } from "react";
import { clsx } from "clsx";
import { AlertTriangle, Check, Monitor, Moon, Sun, Trash2 } from "lucide-react";
import { useSettingsStore, type AnimationPreference, type ThemePreference } from "@/store/settings-store";
import { useProgressStore } from "@/store/progress-store";
import { useHydrated } from "@/hooks/use-progress";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Skeleton } from "@/components/ui/Skeleton";
import { ChessBoard } from "@/components/chess/ChessBoard";
import { START_FEN } from "@/lib/chess/rules";
import type { BoardOrientation } from "@/types/chess";

function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string; icon?: React.ReactNode }[];
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex flex-wrap gap-1 rounded-2xl bg-muted p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={clsx(
            "press inline-flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-sm font-bold",
            value === o.value ? "bg-surface text-ink shadow-card" : "text-ink-soft hover:text-ink",
          )}
        >
          {o.icon}
          {o.label}
        </button>
      ))}
    </div>
  );
}

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={clsx("relative h-7 w-12 shrink-0 rounded-full transition-colors", checked ? "bg-brand" : "bg-line-strong")}
    >
      <span className={clsx("absolute top-1 size-5 rounded-full bg-white shadow transition-transform", checked ? "translate-x-6" : "translate-x-1")} />
    </button>
  );
}

function Row({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
      <div className="min-w-0">
        <p className="font-extrabold text-ink">{title}</p>
        <p className="mt-0.5 text-sm leading-snug text-ink-soft">{description}</p>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

export function SettingsView() {
  const hydrated = useHydrated();
  const settings = useSettingsStore();
  const resetProgress = useProgressStore((s) => s.resetProgress);
  const [confirming, setConfirming] = useState(false);
  const [typed, setTyped] = useState("");
  const [done, setDone] = useState(false);

  if (!hydrated) return <Skeleton className="h-96" />;

  return (
    <div className="space-y-6">
      <Card className="divide-y divide-line">
        <Row title="Theme" description="Choose light, dark, or follow your device.">
          <Segmented<ThemePreference>
            label="Theme"
            value={settings.theme}
            onChange={(theme) => settings.update({ theme })}
            options={[
              { value: "light", label: "Light", icon: <Sun className="size-4" /> },
              { value: "dark", label: "Dark", icon: <Moon className="size-4" /> },
              { value: "system", label: "System", icon: <Monitor className="size-4" /> },
            ]}
          />
        </Row>
        <Row title="Animations" description="Piece movement and interface motion. “System” follows your device's reduced-motion setting.">
          <Segmented<AnimationPreference>
            label="Animations"
            value={settings.animations}
            onChange={(animations) => settings.update({ animations })}
            options={[
              { value: "on", label: "On" },
              { value: "off", label: "Off" },
              { value: "system", label: "System" },
            ]}
          />
        </Row>
      </Card>

      <Card>
        <div className="grid gap-0 md:grid-cols-[1fr_220px]">
          <div className="divide-y divide-line">
            <Row title="Show coordinates" description="Letters and numbers along the board's edges. Lessons that teach coordinates always show them.">
              <Toggle checked={settings.showCoordinates} onChange={(showCoordinates) => settings.update({ showCoordinates })} label="Show coordinates" />
            </Row>
            <Row title="Board orientation" description="Which side sits at the bottom of the Practice board. Lessons and puzzles use the view each exercise needs.">
              <Segmented<BoardOrientation>
                label="Board orientation"
                value={settings.boardOrientation}
                onChange={(boardOrientation) => settings.update({ boardOrientation })}
                options={[
                  { value: "white", label: "White" },
                  { value: "black", label: "Black" },
                ]}
              />
            </Row>
          </div>
          <div className="border-t border-line p-5 md:border-l md:border-t-0">
            <p className="mb-2 text-xs font-bold text-ink-faint">Preview</p>
            <ChessBoard id="settings-preview" fen={START_FEN} orientation={settings.boardOrientation} interactive={false} label="Board preview" />
          </div>
        </div>
      </Card>

      <Card className="border-danger/25">
        <Row title="Reset all progress" description="Deletes your XP, completed lessons, puzzles, achievements and streak on this device. Settings are kept.">
          <Button variant="secondary" onClick={() => setConfirming(true)} icon={<Trash2 className="size-4 text-danger" />}>
            Reset progress
          </Button>
        </Row>
        {done && (
          <p className="flex items-center gap-2 px-5 pb-4 text-sm font-bold text-brand" role="status">
            <Check className="size-4" /> Progress has been reset.
          </p>
        )}
      </Card>

      <Modal
        open={confirming}
        onClose={() => {
          setConfirming(false);
          setTyped("");
        }}
        label="Confirm progress reset"
      >
        <div className="p-6">
          <div className="mb-4 grid size-12 place-items-center rounded-2xl bg-danger-soft text-danger">
            <AlertTriangle className="size-6" />
          </div>
          <h2 className="font-display text-xl font-bold text-ink">Reset all progress?</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">
            This permanently removes all lessons, XP, puzzles and achievements saved on this device. It cannot be undone.
          </p>
          <label className="mt-5 block text-sm font-bold text-ink" htmlFor="confirm-reset">
            Type <span className="font-mono text-danger">RESET</span> to confirm
          </label>
          <input
            id="confirm-reset"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            autoComplete="off"
            className="mt-2 h-11 w-full rounded-xl border border-line-strong bg-canvas px-3 font-mono text-ink outline-none focus:border-danger"
          />
          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <Button
              variant="secondary"
              onClick={() => {
                setConfirming(false);
                setTyped("");
              }}
              data-autofocus
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              disabled={typed.trim().toUpperCase() !== "RESET"}
              onClick={() => {
                resetProgress();
                setConfirming(false);
                setTyped("");
                setDone(true);
              }}
            >
              Reset everything
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
