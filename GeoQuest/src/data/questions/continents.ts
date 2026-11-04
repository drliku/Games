import type { Question } from "@/lib/types";
import { makeBuilder } from "./helpers";

const q = makeBuilder("continents", "cnt");

/**
 * Hand-written continent questions. Many more "Which continent is X in?"
 * questions are generated from the country list (see generators.ts).
 * Uses the seven-continent model; Central America and the Caribbean
 * count as North America.
 */
export const CONTINENT_QUESTIONS: Question[] = [
  // ── Easy ────────────────────────────────────────────────
  q("e01", "easy", "Which is the largest continent by area?", "Asia", ["Africa", "North America", "Europe"],
    "Asia covers about 44 million km² — around 30% of Earth's land area."),
  q("e02", "easy", "Which is the smallest continent by area?", "Australia", ["Europe", "Antarctica", "South America"],
    "Australia (the continent, often grouped as Oceania) is the smallest at about 8.6 million km²."),
  q("e03", "easy", "Which continent has the most people?", "Asia", ["Africa", "Europe", "North America"],
    "Around 60% of the world's population lives in Asia."),
  q("e04", "easy", "Which continent is almost entirely covered by ice?", "Antarctica", ["Europe", "North America", "Asia"],
    "About 98% of Antarctica is covered by an ice sheet averaging nearly 2 km thick."),
  q("e05", "easy", "How many continents are there in the most commonly taught model?", "Seven", ["Five", "Six", "Eight"],
    "Africa, Antarctica, Asia, Australia/Oceania, Europe, North America and South America."),
  q("e06", "easy", "Which continent has the most countries?", "Africa", ["Asia", "Europe", "South America"],
    "Africa has 54 internationally recognised countries."),
  q("e07", "easy", "The Equator crosses which of these continents?", "South America", ["Europe", "Antarctica", "Australia"],
    "The Equator passes through South America, Africa and the islands of Asia (Indonesia)."),
  q("e08", "easy", "On which continent do kangaroos live in the wild?", "Australia", ["Africa", "South America", "Asia"],
    "Kangaroos are marsupials native to Australia and New Guinea."),

  // ── Medium ──────────────────────────────────────────────
  q("m01", "medium", "Which continent has no permanent human residents?", "Antarctica", ["Australia", "Europe", "South America"],
    "Only scientists and support staff live in Antarctica, at research stations, for limited periods."),
  q("m02", "medium", "The Isthmus of Panama connects which two continents?", "North and South America", ["Africa and Asia", "Europe and Asia", "Asia and Australia"],
    "The isthmus formed about 3 million years ago, linking the Americas and separating the Atlantic from the Pacific."),
  q("m03", "medium", "Which is the second-largest continent by area?", "Africa", ["North America", "South America", "Antarctica"],
    "Africa covers about 30 million km² — about 20% of Earth's land."),
  q("m04", "medium", "Which continent is crossed by both the Equator and the Prime Meridian?", "Africa", ["Europe", "South America", "Asia"],
    "The two lines meet in the Gulf of Guinea, just off the coast of West Africa."),
  q("m05", "medium", "The Suez Canal is usually taken as the boundary between Africa and which continent?", "Asia", ["Europe", "Oceania", "North America"],
    "The Sinai Peninsula, east of the canal, is the part of Egypt that lies in Asia."),
  q("m06", "medium", "Which continent has the highest average elevation?", "Antarctica", ["Asia", "South America", "North America"],
    "Thanks to its thick ice sheet, Antarctica averages about 2,500 m above sea level."),
  q("m07", "medium", "Apart from Antarctica, which continent has the fewest people?", "Australia / Oceania", ["Europe", "South America", "North America"],
    "Oceania has only around 45 million people in total."),
  q("m08", "medium", "Greenland is geographically part of which continent?", "North America", ["Europe", "Asia", "Antarctica"],
    "Greenland sits on the North American tectonic plate, although it is politically linked to Denmark."),
  q("m09", "medium", "The Strait of Gibraltar separates Europe from which continent?", "Africa", ["Asia", "North America", "South America"],
    "Spain and Morocco are only about 14 km apart at the narrowest point."),

  // ── Hard ────────────────────────────────────────────────
  q("h01", "hard", "Mount Elbrus (5,642 m) is often listed as the highest peak of which continent?", "Europe", ["Asia", "Africa", "North America"],
    "Elbrus is in the Caucasus of Russia. Depending on where the Europe–Asia boundary is drawn, Mont Blanc is sometimes listed instead."),
  q("h02", "hard", "The lowest point on land, the shore of the Dead Sea, is on which continent?", "Asia", ["Africa", "Europe", "North America"],
    "The Dead Sea shore is more than 430 m below sea level."),
  q("h03", "hard", "The Ural Mountains and Ural River form part of the boundary between Europe and which continent?", "Asia", ["Africa", "North America", "Oceania"],
    "Russia and Kazakhstan both have territory on either side of this boundary."),
  q("h04", "hard", "Mount Vinson is the highest point of which continent?", "Antarctica", ["South America", "North America", "Australia"],
    "Mount Vinson rises about 4,892 m in the Ellsworth Mountains."),
  q("h05", "hard", "Madagascar is part of which continent?", "Africa", ["Asia", "Oceania", "Antarctica"],
    "Madagascar split from the Indian subcontinent about 88 million years ago and is home to unique wildlife like lemurs."),
  q("h06", "hard", "The Bering Strait separates Asia from which continent?", "North America", ["Europe", "South America", "Antarctica"],
    "During ice ages, a land bridge called Beringia connected Siberia and Alaska."),
  q("h07", "hard", "Zealandia, a largely submerged continental landmass, lies mostly beneath the ocean around which country?", "New Zealand", ["Japan", "Chile", "Iceland"],
    "About 94% of Zealandia is underwater; New Zealand and New Caledonia are its highest parts."),
  q("h08", "hard", "Which is the only continent that lies entirely in the Southern Hemisphere and is not crossed by the Antarctic Circle?", "Australia", ["South America", "Africa", "Antarctica"],
    "South America and Africa both cross the Equator; Antarctica lies mostly within the Antarctic Circle."),
];
