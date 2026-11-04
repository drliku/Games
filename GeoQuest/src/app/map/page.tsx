import type { Metadata } from "next";
import { MapExplorer } from "@/components/MapExplorer";

export const metadata: Metadata = { title: "World map — GeoQuest" };

export default function MapPage() {
  return <MapExplorer />;
}
