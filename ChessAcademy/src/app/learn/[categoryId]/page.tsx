import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { CATEGORIES, getCategory } from "@/data/categories";
import { CategoryDetail } from "@/components/roadmap/CategoryDetail";

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ categoryId: c.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ categoryId: string }> }): Promise<Metadata> {
  const { categoryId } = await params;
  return { title: getCategory(categoryId)?.title ?? "Category" };
}

export default async function CategoryPage({ params }: { params: Promise<{ categoryId: string }> }) {
  const { categoryId } = await params;
  const category = getCategory(categoryId);
  if (!category) notFound();
  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/learn" className="mb-5 inline-flex items-center gap-1.5 text-sm font-bold text-ink-soft hover:text-ink">
        <ArrowLeft className="size-4" /> Learning map
      </Link>
      <CategoryDetail categoryId={category.id} />
    </div>
  );
}
