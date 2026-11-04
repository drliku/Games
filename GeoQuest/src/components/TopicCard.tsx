"use client";

import { Play, Trophy } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import type { BestScore } from "@/lib/storage";
import type { TopicMeta } from "@/lib/topics";
import { Flag } from "./Flag";
import { TopicIcon } from "./TopicIcon";
import { WikiImage } from "./WikiImage";
import { WorldMap } from "./WorldMap";

const MOSAIC = ["JP", "BR", "CA", "ZA", "SE", "KR", "MX", "IN", "GR", "KE", "CH", "NP", "AU", "AR", "TR", "DE", "NO", "JM", "PT", "VN", "IE", "CL", "UA", "MA"];
const CONTINENT_SAMPLE = ["076", "156", "036", "250", "818", "124", "032", "356", "566", "643"];
const COUNTRY_SAMPLE = ["724", "484", "380", "392", "710", "604", "752", "360"];

function CardArt({ topic }: { topic: TopicMeta }) {
  if (topic.cardArt === "flags") {
    return (
      <div className="absolute inset-0 overflow-hidden bg-bg-2">
        <div className="absolute -inset-6 grid rotate-[-8deg] grid-cols-6 gap-2 opacity-90 transition-transform duration-700 group-hover:scale-110">
          {MOSAIC.map((c) => (
            <Flag key={c} code={c} className="aspect-[4/3] rounded-md shadow-md" />
          ))}
        </div>
      </div>
    );
  }
  if (topic.cardArt === "map") {
    return (
      <div className="absolute inset-0 grid place-items-center bg-[var(--map-ocean)] transition-transform duration-700 group-hover:scale-110">
        <WorldMap
          resolution="110m"
          zoomable={false}
          highlight={topic.id === "continents" ? CONTINENT_SAMPLE : COUNTRY_SAMPLE}
          className="w-[135%] max-w-none rounded-none border-0"
          ariaLabel=""
        />
      </div>
    );
  }
  return (
    <WikiImage
      title={topic.cardImage ?? "Earth"}
      alt=""
      width={640}
      quietFallback
      className="absolute inset-0 transition-transform duration-700 group-hover:scale-110"
    />
  );
}

export function TopicCard({ topic, best, index, wide = false }: { topic: TopicMeta; best?: BestScore; index: number; wide?: boolean }) {
  return (
    <motion.div
      className={wide ? "lg:col-span-3" : undefined}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: index * 0.05, ease: "easeOut" }}
    >
      <Link
        href={`/quiz/${topic.id}`}
        className={`group relative flex h-full flex-col overflow-hidden ${wide ? "lg:flex-row" : ""} rounded-3xl border border-line bg-surface shadow-xl shadow-black/10 transition duration-300 hover:-translate-y-1 hover:border-accent/40 hover:shadow-2xl hover:shadow-accent-3/15 focus-visible:outline-2 focus-visible:outline-accent`}
      >
        <div className={`relative overflow-hidden bg-gradient-to-br ${topic.gradient} ${wide ? "aspect-[16/10] lg:aspect-auto lg:w-1/2 lg:min-h-64" : "aspect-[16/10]"}`}>
          {!topic.cardArt && <TopicIcon icon={topic.icon} className="absolute -right-6 -bottom-8 h-44 w-44 text-white/15" />}
          <CardArt topic={topic} />
          <div className={`absolute inset-0 bg-gradient-to-br ${topic.gradient} opacity-45 mix-blend-soft-light`} />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
          <span className="absolute top-3 left-3 grid h-10 w-10 place-items-center rounded-2xl bg-white/15 text-white ring-1 ring-white/25 backdrop-blur-md">
            <TopicIcon icon={topic.icon} className="h-5 w-5" />
          </span>
          {best && (
            <span className="absolute top-3 right-3 flex items-center gap-1 rounded-full bg-black/45 px-2.5 py-1 text-xs font-semibold text-amber-300 ring-1 ring-white/15 backdrop-blur-md">
              <Trophy className="h-3.5 w-3.5" /> {best.score.toLocaleString()}
            </span>
          )}
          <h3 className="absolute right-4 bottom-3 left-4 font-display text-xl font-bold text-white drop-shadow sm:text-2xl">
            {topic.title}
          </h3>
        </div>
        <div className={`flex flex-1 flex-col gap-4 p-4 sm:p-5 ${wide ? "lg:justify-center lg:p-8" : ""}`}>
          <p className={`text-sm leading-relaxed text-muted ${wide ? "lg:text-base" : ""}`}>{topic.description}</p>
          <div className={`mt-auto flex items-center justify-between ${wide ? "lg:mt-2" : ""}`}>
            <span className="text-xs font-medium text-muted">
              {best ? `Best: ${best.correct}/${best.total} · ${best.difficulty}` : "Not played yet"}
            </span>
            <span
              className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold text-white shadow-lg transition group-hover:gap-2.5"
              style={{ background: `linear-gradient(135deg, ${topic.accent}, var(--accent-2))` }}
            >
              <Play className="h-4 w-4 fill-current" /> Play
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
