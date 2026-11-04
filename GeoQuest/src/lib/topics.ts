import type { TopicId } from "./types";

export interface TopicMeta {
  id: TopicId;
  title: string;
  short: string;
  description: string;
  /** Wikipedia article whose lead photo is used as the card image. */
  cardImage?: string;
  /** Special illustrated cards (no photo). */
  cardArt?: "flags" | "map";
  /** Tailwind gradient used behind/over the image. */
  gradient: string;
  accent: string;
  icon: "flag" | "building" | "mountain" | "map-pin" | "waves" | "anchor" | "landmark" | "globe" | "sun" | "shuffle";
}

export const TOPICS: TopicMeta[] = [
  {
    id: "flags",
    title: "Guess the Flag",
    short: "Flags",
    description: "Spot the country from its flag — from the famous to the fiendishly similar.",
    cardArt: "flags",
    gradient: "from-[#f37064] via-[#c4506a] to-[#243056]",
    accent: "#f37064",
    icon: "flag",
  },
  {
    id: "capitals",
    title: "Capital Cities",
    short: "Capitals",
    description: "Name the capital — or the country behind it. Not everything is the biggest city!",
    cardImage: "Prague",
    gradient: "from-[#243056] via-[#3b4c86] to-[#f37064]",
    accent: "#f37064",
    icon: "building",
  },
  {
    id: "mountains",
    title: "Mountains",
    short: "Mountains",
    description: "Peaks, ranges and volcanoes from the Himalayas to the Andes.",
    cardImage: "Matterhorn",
    gradient: "from-[#5868a8] via-[#2f3d70] to-[#1b2447]",
    accent: "#ff9e8a",
    icon: "mountain",
  },
  {
    id: "countries",
    title: "Guess the Country",
    short: "Map",
    description: "Name the highlighted country, or find it yourself on a real world map.",
    cardArt: "map",
    gradient: "from-[#f37064] via-[#e2554b] to-[#7a2f45]",
    accent: "#f37064",
    icon: "map-pin",
  },
  {
    id: "rivers-lakes",
    title: "Rivers & Lakes",
    short: "Rivers",
    description: "The Nile, the Amazon, Lake Baikal and the waters that shaped civilisations.",
    cardImage: "Moraine_Lake",
    gradient: "from-[#4f6bc0] via-[#2d3f78] to-[#243056]",
    accent: "#ff9e8a",
    icon: "waves",
  },
  {
    id: "oceans-seas",
    title: "Oceans & Seas",
    short: "Oceans",
    description: "Five oceans, dozens of seas and the straits that connect them.",
    cardImage: "Bora_Bora",
    gradient: "from-[#2a3d82] via-[#243056] to-[#141c3a]",
    accent: "#ff9e8a",
    icon: "anchor",
  },
  {
    id: "landmarks",
    title: "Famous Landmarks",
    short: "Landmarks",
    description: "See the photo, name the place. Wonders of the world, old and new.",
    cardImage: "Machu_Picchu",
    gradient: "from-[#ff9e8a] via-[#f37064] to-[#8c3348]",
    accent: "#f37064",
    icon: "landmark",
  },
  {
    id: "continents",
    title: "Continents",
    short: "Continents",
    description: "A beginner-friendly tour of the seven continents and where countries sit.",
    cardArt: "map",
    gradient: "from-[#243056] via-[#7a4a74] to-[#f37064]",
    accent: "#f37064",
    icon: "globe",
  },
  {
    id: "deserts-wonders",
    title: "Deserts & Natural Wonders",
    short: "Wonders",
    description: "Sahara sands, roaring waterfalls, coral reefs and record-breaking places.",
    cardImage: "Sossusvlei",
    gradient: "from-[#ffb08a] via-[#f37064] to-[#a63a3f]",
    accent: "#f37064",
    icon: "sun",
  },
  {
    id: "mixed",
    title: "Mixed Geography",
    short: "Mixed",
    description: "A random blend of every quiz. The ultimate test of your world knowledge.",
    cardImage: "The_Blue_Marble",
    gradient: "from-[#f37064] via-[#5a3c6e] to-[#243056]",
    accent: "#f37064",
    icon: "shuffle",
  },
];

export const TOPIC_BY_ID = new Map(TOPICS.map((t) => [t.id, t]));

export function isTopicId(value: string): value is TopicId {
  return TOPIC_BY_ID.has(value as TopicId);
}
