"use client";

import { Map as MapIcon, Moon, Shuffle, Sun, Volume2, VolumeX } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { pickOne } from "@/lib/random";
import { BRAIN_MARK_SRC } from "@/lib/assets";
import { TOPICS } from "@/lib/topics";
import { useSettings } from "./SettingsProvider";

export function useRandomQuiz() {
  const router = useRouter();
  return () => {
    const topic = pickOne(TOPICS);
    router.push(`/quiz/${topic.id}?d=medium&n=10&start=1`);
  };
}

export function Header() {
  const { theme, toggleTheme, soundOn, toggleSound } = useSettings();
  const randomQuiz = useRandomQuiz();

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/75 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 sm:px-6">
        <Link href="/" className="group mr-auto flex min-w-0 items-center gap-2 sm:gap-3" aria-label="GeoQuest by The Brain Maze — home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={BRAIN_MARK_SRC}
            alt=""
            width={40}
            height={40}
            className="h-9 w-9 shrink-0 rounded-lg shadow-lg sm:h-10 sm:w-10 shadow-accent/25 transition group-hover:-rotate-6"
          />
          <span className="flex flex-col leading-none">
            <span className="font-display text-lg text-accent sm:text-[1.45rem]">GeoQuest</span>
            <span className="mt-0.5 hidden text-[10px] font-semibold tracking-[0.18em] text-muted uppercase sm:block">by The Brain Maze</span>
          </span>
        </Link>

        <Link
          href="/map"
          className="hidden items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium text-muted transition hover:bg-surface hover:text-fg sm:flex"
        >
          <MapIcon className="h-4 w-4" /> World map
        </Link>
        <button
          type="button"
          onClick={randomQuiz}
          aria-label="Random quiz"
          className="flex h-10 items-center gap-1.5 rounded-xl bg-surface px-3 py-2 text-sm font-semibold text-fg ring-1 ring-line transition hover:bg-surface-2"
        >
          <Shuffle className="h-4 w-4 text-accent" /> <span className="hidden sm:inline">Random quiz</span>
        </button>
        <Link
          href="/map"
          aria-label="World map"
          className="grid h-10 w-10 place-items-center rounded-xl text-muted transition hover:bg-surface hover:text-fg sm:hidden"
        >
          <MapIcon className="h-5 w-5" />
        </Link>
        <button
          type="button"
          onClick={toggleSound}
          aria-label={soundOn ? "Turn sound off" : "Turn sound on"}
          aria-pressed={soundOn}
          title={soundOn ? "Sound on" : "Sound off"}
          className="grid h-10 w-10 place-items-center rounded-xl text-muted transition hover:bg-surface hover:text-fg"
        >
          {soundOn ? <Volume2 className="h-5 w-5 text-accent" /> : <VolumeX className="h-5 w-5" />}
        </button>
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          title={theme === "dark" ? "Light mode" : "Dark mode"}
          className="grid h-10 w-10 place-items-center rounded-xl text-muted transition hover:bg-surface hover:text-fg"
        >
          {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>
      </div>
    </header>
  );
}
