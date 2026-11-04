"use client";

import { useState } from "react";
import { Info, X } from "lucide-react";
import type { LessonSlot } from "@/types/curriculum";
import type { ProgressData } from "@/types/progress";
import { lessonState, type LessonState } from "@/lib/progression/progression";
import { getLearningPath } from "@/data/lessons";
import { LessonNode } from "./LessonNode";

const ROW = 150;
const WIDTH = 320;
const NOTICE_WIDTH = 256;
/** Horizontal offsets that make the path wind gently left and right. */
const WAVE = [0, 56, 84, 56, 0, -56, -84, -56];

function blockedMessage(slot: LessonSlot, state: LessonState, progress: ProgressData): string {
  if (state === "upcoming") return `“${slot.title}” is still being written. It will appear here in a future update.`;
  const path = getLearningPath();
  const index = path.findIndex((l) => l.id === slot.id);
  const missing = path.slice(0, index).find((l) => !progress.lessons[l.id]);
  return missing
    ? `Complete “${missing.title}” first to unlock this lesson. Lessons unlock one at a time, in order.`
    : "Complete the previous lesson to unlock this one.";
}

export function LessonPath({ slots, progress }: { slots: LessonSlot[]; progress: ProgressData }) {
  const [notice, setNotice] = useState<{ id: string; text: string } | null>(null);

  const points = slots.map((_, i) => ({ x: WIDTH / 2 + WAVE[i % WAVE.length], y: i * ROW + 50 }));
  const states = slots.map((s) => lessonState(s.id, progress));
  const height = slots.length * ROW;

  return (
    <div className="relative mx-auto max-w-full" style={{ width: WIDTH, height }}>
      <svg className="pointer-events-none absolute inset-0" width={WIDTH} height={height} aria-hidden>
        {points.slice(1).map((p, i) => {
          const a = points[i];
          const done = states[i] === "completed";
          const midY = (a.y + p.y) / 2;
          return (
            <path
              key={i}
              d={`M ${a.x} ${a.y} C ${a.x} ${midY}, ${p.x} ${midY}, ${p.x} ${p.y}`}
              fill="none"
              stroke={done ? "var(--success)" : "var(--line-strong)"}
              strokeWidth={done ? 7 : 5}
              strokeLinecap="round"
              strokeDasharray={done ? undefined : "2 12"}
              style={{ transition: "stroke 500ms ease" }}
            />
          );
        })}
      </svg>
      {slots.map((slot, i) => {
        const rec = progress.lessons[slot.id];
        return (
          <div
            key={slot.id}
            className="absolute -translate-x-1/2"
            style={{ left: points[i].x, top: points[i].y - (states[i] === "current" ? 42 : 34) }}
            data-current={states[i] === "current" ? "true" : undefined}
          >
            <LessonNode
              slot={slot}
              state={states[i]}
              xpEarned={rec?.xpEarned}
              perfect={rec?.bestMistakes === 0}
              onBlockedClick={(s, st) => setNotice({ id: s.id, text: blockedMessage(s, st, progress) })}
            />
          </div>
        );
      })}
      {notice &&
        (() => {
          const i = slots.findIndex((s) => s.id === notice.id);
          const left = Math.max(0, Math.min(WIDTH - NOTICE_WIDTH, points[i].x - NOTICE_WIDTH / 2));
          return (
            <div
              role="status"
              className="absolute z-10 animate-pop-in rounded-2xl border border-line bg-surface p-3.5 text-left shadow-lift"
              style={{ left, top: points[i].y + 78, width: NOTICE_WIDTH }}
            >
              <div className="flex gap-2.5">
                <Info className="mt-0.5 size-4 shrink-0 text-brand" />
                <p className="text-[13px] leading-snug text-ink-soft">{notice.text}</p>
                <button type="button" onClick={() => setNotice(null)} className="-m-1 h-fit rounded-md p-1 text-ink-faint hover:text-ink" aria-label="Dismiss">
                  <X className="size-4" />
                </button>
              </div>
            </div>
          );
        })()}
    </div>
  );
}
