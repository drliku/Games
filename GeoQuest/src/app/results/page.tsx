import type { Metadata } from "next";
import { ResultsView } from "@/components/ResultsView";

export const metadata: Metadata = { title: "Your results — GeoQuest" };

export default function ResultsPage() {
  return <ResultsView />;
}
