import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";
import { AppProviders } from "@/components/layout/AppProviders";
import { AppShell } from "@/components/layout/AppShell";
import { getCategory } from "@/data/categories";
import { LessonGate } from "@/components/lessons/LessonGate";
import { CategoryDetail } from "@/components/roadmap/CategoryDetail";
import HomePage from "@/app/page";
import LearnPage from "@/app/learn/page";
import PracticePage from "@/app/practice/page";
import PuzzlesPage from "@/app/puzzles/page";
import AchievementsPage from "@/app/achievements/page";
import ProgressPage from "@/app/progress/page";
import SettingsPage from "@/app/settings/page";
import NotFound from "@/app/not-found";
import Link from "./shims/next-link";
import { usePath } from "./shims/router";

/** Mirrors the Next.js routes in src/app. */
function Route() {
  const path = usePath();
  const parts = path.split("/").filter(Boolean);

  if (parts.length === 0) return <HomePage />;
  if (parts[0] === "lesson" && parts[1]) return <LessonGate key={parts[1]} lessonId={parts[1]} />;
  if (parts[0] === "learn" && parts[1]) {
    const category = getCategory(parts[1]);
    if (!category) return <NotFound />;
    return (
      <div className="mx-auto max-w-3xl">
        <Link href="/learn" className="mb-5 inline-flex items-center gap-1.5 text-sm font-bold text-ink-soft hover:text-ink">
          ← Learning map
        </Link>
        <CategoryDetail key={category.id} categoryId={category.id} />
      </div>
    );
  }
  const pages: Record<string, () => React.ReactNode> = {
    learn: LearnPage,
    practice: PracticePage,
    puzzles: PuzzlesPage,
    achievements: AchievementsPage,
    progress: ProgressPage,
    settings: SettingsPage,
  };
  const Page = parts.length === 1 ? pages[parts[0]] : undefined;
  return Page ? <Page /> : <NotFound />;
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AppProviders>
      <AppShell>
        <Route />
      </AppShell>
    </AppProviders>
  </StrictMode>,
);
