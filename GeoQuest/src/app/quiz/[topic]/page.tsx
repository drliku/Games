import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { QuizClient } from "@/components/QuizClient";
import { isTopicId, TOPIC_BY_ID, TOPICS } from "@/lib/topics";

export function generateStaticParams() {
  return TOPICS.map((t) => ({ topic: t.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ topic: string }> }): Promise<Metadata> {
  const { topic } = await params;
  const meta = isTopicId(topic) ? TOPIC_BY_ID.get(topic) : undefined;
  return { title: meta ? `${meta.title} — GeoQuest` : "GeoQuest" };
}

export default async function QuizPage({ params }: { params: Promise<{ topic: string }> }) {
  const { topic } = await params;
  if (!isTopicId(topic)) notFound();
  return <QuizClient topic={topic} />;
}
