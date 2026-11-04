import type { Difficulty, Question } from "@/lib/types";

/**
 * Landmark questions: a photo of the landmark (loaded from Wikipedia) is
 * shown and the player picks where it is. If the photo cannot load, the
 * landmark's name is shown in the question instead.
 */
function lm(
  n: string,
  difficulty: Difficulty,
  name: string,
  wiki: string,
  answer: string,
  wrong: [string, string, string],
  explanation: string,
  mapId?: string,
): Question {
  return {
    id: `lmk-${n}`,
    topic: "landmarks",
    difficulty,
    kind: "choice",
    prompt: "Where is this landmark located?",
    options: [answer, ...wrong],
    answer,
    explanation,
    image: { wiki, alt: "Photo of a famous landmark", reveal: name, fallbackPrompt: `Where would you find ${withArticle(name)}?` },
    map: mapId ? { reveal: [mapId] } : undefined,
  };
}

/** Names that read naturally without "the". */
const NO_ARTICLE = /^(Machu Picchu|Petra|Big Ben|Christ the Redeemer|Angkor Wat|Sagrada|Chich|Neuschwanstein|Burj|Mount Rushmore|Stonehenge|Saint Basil|Hagia|Borobudur|Temples|Potala|Meteora|Church|Shwedagon|Charles|Sheikh|Tikal|Göbekli|Kinkaku|Atomium|Alhambra|Moai)/;
function withArticle(name: string): string {
  return NO_ARTICLE.test(name) ? name : `the ${name}`;
}

export const LANDMARK_QUESTIONS: Question[] = [
  // ── Easy ────────────────────────────────────────────────
  lm("e01", "easy", "Eiffel Tower", "Eiffel_Tower", "Paris, France", ["London, United Kingdom", "Rome, Italy", "Brussels, Belgium"],
    "The Eiffel Tower was built for the 1889 World's Fair and was the world's tallest structure until 1930.", "250"),
  lm("e02", "easy", "Taj Mahal", "Taj_Mahal", "Agra, India", ["Lahore, Pakistan", "Jaipur, India", "Dhaka, Bangladesh"],
    "Emperor Shah Jahan built the Taj Mahal as a mausoleum for his wife Mumtaz Mahal; it was completed around 1653.", "356"),
  lm("e03", "easy", "Colosseum", "Colosseum", "Rome, Italy", ["Athens, Greece", "Istanbul, Turkey", "Naples, Italy"],
    "Completed in 80 AD, the Colosseum could hold an estimated 50,000 spectators.", "380"),
  lm("e04", "easy", "Machu Picchu", "Machu_Picchu", "Peru", ["Bolivia", "Mexico", "Colombia"],
    "This 15th-century Inca citadel sits at about 2,430 m in the Andes above the Urubamba valley.", "604"),
  lm("e05", "easy", "Petra", "Petra", "Jordan", ["Egypt", "Saudi Arabia", "Lebanon"],
    "Petra was carved into rose-red sandstone cliffs by the Nabataeans over 2,000 years ago.", "400"),
  lm("e06", "easy", "Great Wall of China", "Great_Wall_of_China", "China", ["Mongolia", "Japan", "South Korea"],
    "Including all its branches, the Great Wall stretches more than 21,000 km.", "156"),
  lm("e07", "easy", "Statue of Liberty", "Statue_of_Liberty", "New York City, United States", ["Boston, United States", "Washington, D.C., United States", "Toronto, Canada"],
    "The statue was a gift from France and was dedicated in 1886.", "840"),
  lm("e08", "easy", "Sydney Opera House", "Sydney_Opera_House", "Sydney, Australia", ["Melbourne, Australia", "Auckland, New Zealand", "Brisbane, Australia"],
    "Designed by Danish architect Jørn Utzon, it opened in 1973.", "036"),
  lm("e09", "easy", "Great Pyramid of Giza", "Great_Pyramid_of_Giza", "Egypt", ["Mexico", "Iraq", "Morocco"],
    "Built around 2560 BC, it is the oldest of the Seven Wonders of the Ancient World and the only one still standing.", "818"),
  lm("e10", "easy", "Big Ben (Elizabeth Tower)", "Big_Ben", "London, United Kingdom", ["Paris, France", "Dublin, Ireland", "Edinburgh, United Kingdom"],
    "Big Ben is the nickname of the great bell; the tower was renamed Elizabeth Tower in 2012.", "826"),
  lm("e11", "easy", "Christ the Redeemer", "Christ_the_Redeemer_(statue)", "Rio de Janeiro, Brazil", ["São Paulo, Brazil", "Buenos Aires, Argentina", "Lima, Peru"],
    "The 30 m statue stands on Corcovado mountain and was completed in 1931.", "076"),
  lm("e12", "easy", "Leaning Tower of Pisa", "Leaning_Tower_of_Pisa", "Pisa, Italy", ["Florence, Italy", "Venice, Italy", "Madrid, Spain"],
    "The tower began to lean during construction in the 12th century because of soft ground.", "380"),
  lm("e13", "easy", "Golden Gate Bridge", "Golden_Gate_Bridge", "San Francisco, United States", ["Los Angeles, United States", "Seattle, United States", "Vancouver, Canada"],
    "When it opened in 1937 it was the longest suspension bridge span in the world.", "840"),

  // ── Medium ──────────────────────────────────────────────
  lm("m01", "medium", "Angkor Wat", "Angkor_Wat", "Cambodia", ["Thailand", "Myanmar", "Indonesia"],
    "Angkor Wat is the largest religious monument in the world and appears on Cambodia's flag.", "116"),
  lm("m02", "medium", "Sagrada Família", "Sagrada_Família", "Barcelona, Spain", ["Madrid, Spain", "Lisbon, Portugal", "Milan, Italy"],
    "Antoni Gaudí's basilica has been under construction since 1882.", "724"),
  lm("m03", "medium", "Acropolis of Athens", "Acropolis_of_Athens", "Athens, Greece", ["Rome, Italy", "Istanbul, Turkey", "Sofia, Bulgaria"],
    "The Parthenon on the Acropolis was completed in 438 BC and dedicated to the goddess Athena.", "300"),
  lm("m04", "medium", "Chichén Itzá", "Chichen_Itza", "Mexico", ["Guatemala", "Peru", "Belize"],
    "The Maya pyramid El Castillo casts a serpent-shaped shadow at the spring and autumn equinoxes.", "484"),
  lm("m05", "medium", "Neuschwanstein Castle", "Neuschwanstein_Castle", "Germany", ["Austria", "Switzerland", "Czechia"],
    "Built for King Ludwig II of Bavaria, this fairy-tale castle inspired Disney's Sleeping Beauty castle.", "276"),
  lm("m06", "medium", "Burj Khalifa", "Burj_Khalifa", "Dubai, United Arab Emirates", ["Doha, Qatar", "Abu Dhabi, United Arab Emirates", "Riyadh, Saudi Arabia"],
    "At 828 m, the Burj Khalifa has been the world's tallest building since 2010.", "784"),
  lm("m07", "medium", "Moai of Easter Island", "Moai", "Chile", ["Peru", "New Zealand", "Fiji"],
    "Easter Island (Rapa Nui) is a Chilean territory in the Pacific, about 3,500 km off the coast.", "152"),
  lm("m08", "medium", "Mount Rushmore", "Mount_Rushmore", "South Dakota, United States", ["Colorado, United States", "Montana, United States", "Alberta, Canada"],
    "It shows presidents Washington, Jefferson, Theodore Roosevelt and Lincoln, carved between 1927 and 1941.", "840"),
  lm("m09", "medium", "Stonehenge", "Stonehenge", "England, United Kingdom", ["Ireland", "Brittany, France", "Denmark"],
    "Stonehenge on Salisbury Plain was built in stages from around 3000 BC.", "826"),
  lm("m10", "medium", "Saint Basil's Cathedral", "Saint_Basil's_Cathedral", "Moscow, Russia", ["Kyiv, Ukraine", "St Petersburg, Russia", "Minsk, Belarus"],
    "Its colourful onion domes stand on Red Square; it was completed in 1561.", "643"),
  lm("m11", "medium", "Alhambra", "Alhambra", "Granada, Spain", ["Seville, Spain", "Marrakesh, Morocco", "Lisbon, Portugal"],
    "The Alhambra was the palace-fortress of the Nasrid emirs, the last Muslim rulers of Spain.", "724"),
  lm("m12", "medium", "Forbidden City", "Forbidden_City", "Beijing, China", ["Shanghai, China", "Seoul, South Korea", "Hanoi, Vietnam"],
    "For nearly 500 years it was the palace of the Ming and Qing emperors.", "156"),
  lm("m13", "medium", "Hagia Sophia", "Hagia_Sophia", "Istanbul, Turkey", ["Athens, Greece", "Cairo, Egypt", "Ankara, Turkey"],
    "Completed in 537 AD, its huge dome was an engineering marvel for nearly a thousand years.", "792"),
  lm("m14", "medium", "Brandenburg Gate", "Brandenburg_Gate", "Berlin, Germany", ["Munich, Germany", "Vienna, Austria", "Paris, France"],
    "The 18th-century gate became a symbol of German reunification after the Berlin Wall fell in 1989.", "276"),

  // ── Hard ────────────────────────────────────────────────
  lm("h01", "hard", "Borobudur", "Borobudur", "Indonesia", ["Cambodia", "Myanmar", "Sri Lanka"],
    "Borobudur on Java is the world's largest Buddhist temple, built in the 9th century.", "360"),
  lm("h02", "hard", "Hungarian Parliament Building", "Hungarian_Parliament_Building", "Budapest, Hungary", ["Vienna, Austria", "Prague, Czechia", "London, United Kingdom"],
    "It stands on the bank of the Danube and is the largest building in Hungary.", "348"),
  lm("h03", "hard", "Temples of Bagan", "Bagan", "Myanmar", ["Thailand", "Laos", "Cambodia"],
    "More than 2,000 Buddhist temples and pagodas still stand on the plains of Bagan.", "104"),
  lm("h04", "hard", "Potala Palace", "Potala_Palace", "Lhasa, China (Tibet)", ["Kathmandu, Nepal", "Thimphu, Bhutan", "Leh, India"],
    "The Potala Palace was the winter residence of the Dalai Lamas and sits at about 3,700 m.", "156"),
  lm("h05", "hard", "Meteora monasteries", "Meteora", "Greece", ["Turkey", "Bulgaria", "Cyprus"],
    "Monks built these monasteries on top of huge sandstone pillars from the 14th century onward.", "300"),
  lm("h06", "hard", "Great Mosque of Djenné", "Great_Mosque_of_Djenné", "Mali", ["Niger", "Senegal", "Morocco"],
    "It is the largest mud-brick building in the world, re-plastered by the community every year.", "466"),
  lm("h07", "hard", "Church of Saint George, Lalibela", "Church_of_Saint_George,_Lalibela", "Ethiopia", ["Egypt", "Eritrea", "Sudan"],
    "This cross-shaped church was carved downward out of solid rock, probably in the 12th–13th century.", "231"),
  lm("h08", "hard", "Shwedagon Pagoda", "Shwedagon_Pagoda", "Yangon, Myanmar", ["Bangkok, Thailand", "Colombo, Sri Lanka", "Vientiane, Laos"],
    "The golden stupa is covered in gold plates and crowned with thousands of diamonds.", "104"),
  lm("h09", "hard", "Charles Bridge", "Charles_Bridge", "Prague, Czechia", ["Budapest, Hungary", "Kraków, Poland", "Bratislava, Slovakia"],
    "The stone bridge over the Vltava was begun in 1357 and is lined with 30 statues.", "203"),
  lm("h10", "hard", "Sheikh Zayed Grand Mosque", "Sheikh_Zayed_Grand_Mosque", "Abu Dhabi, United Arab Emirates", ["Dubai, United Arab Emirates", "Muscat, Oman", "Doha, Qatar"],
    "Completed in 2007, it holds one of the world's largest hand-knotted carpets.", "784"),
  lm("h11", "hard", "Tikal", "Tikal", "Guatemala", ["Mexico", "Honduras", "Belize"],
    "Tikal was one of the most powerful Maya cities; its temples rise above the rainforest canopy.", "320"),
  lm("h12", "hard", "Göbekli Tepe", "Göbekli_Tepe", "Turkey", ["Iraq", "Syria", "Iran"],
    "Built around 9500 BC, Göbekli Tepe is thousands of years older than Stonehenge.", "792"),
  lm("h13", "hard", "Kinkaku-ji (Golden Pavilion)", "Kinkaku-ji", "Kyoto, Japan", ["Tokyo, Japan", "Osaka, Japan", "Seoul, South Korea"],
    "The top two floors of this Zen temple are covered in gold leaf.", "392"),
  lm("h14", "hard", "Atomium", "Atomium", "Brussels, Belgium", ["Amsterdam, Netherlands", "Luxembourg City, Luxembourg", "Paris, France"],
    "Built for Expo 58, it represents an iron crystal magnified 165 billion times.", "056"),
];
