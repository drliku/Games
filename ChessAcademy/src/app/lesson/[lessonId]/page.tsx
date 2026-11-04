import type { Metadata } from "next";
import { LessonGate } from "@/components/lessons/LessonGate";
import { getAllSlots, getSlot } from "@/data/lessons";

export function generateStaticParams() {
  return getAllSlots().map((s) => ({ lessonId: s.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ lessonId: string }> }): Promise<Metadata> {
  const { lessonId } = await params;
  return { title: getSlot(lessonId)?.title ?? "Lesson" };
}

export default async function LessonPage({ params }: { params: Promise<{ lessonId: string }> }) {
  const { lessonId } = await params;
  return <LessonGate lessonId={lessonId} />;
}
