// ============ EDIT YOUR DETAILS HERE ============
// Portrait image lives in public/ (currently public/sheru.png).
// Everything here is a fictional, just-for-fun persona.

export const CONFIG = {
  name: "Sheru Bhai",
  role: "World's No. 1 Trillionaire",
  location: "HQ: Mumbai · Lives everywhere",
  title: "WORLD’S NO.1", // big word behind the portrait (font size adapts to length)
  photo: "/sheru.png", // cut-out of public/sheru-original.webp
  // Read aloud by screen readers in place of the dot portrait.
  portraitAlt: "Sheru Bhai, a white lion in a white suit, gold chain and aviator sunglasses, waving, drawn in glowing orange dots",
  // For photos without a transparent background: pixels darker than this (0–1) become empty space.
  minBrightness: 0.3,
  // Where the head is in the photo, as fractions of the image (0–1). Only this part turns toward the mouse;
  // the body stays still. x/y = centre of the head, rx/ry = half its width/height.
  head: { x: 0.56, y: 0.21, rx: 0.27, ry: 0.22 },
  // The raised paw that waves every few seconds (ellipse around the paw + the wrist it pivots on).
  paw: { x: 0.12, y: 0.18, rx: 0.12, ry: 0.12, wristX: 0.11, wristY: 0.3 },
  // Sunglasses lenses, for the light glint that sweeps across them.
  lenses: [
    { x: 0.5, y: 0.21, rx: 0.06, ry: 0.035 },
    { x: 0.63, y: 0.21, rx: 0.06, ry: 0.035 },
  ],
  email: "office@sherubhai.com", // placeholder, replace with a real address
  nav: { about: "Legend", work: "Empire", contact: "Office" },

  // ---- Signature dialogue (types itself out when scrolled into view) ----
  dialogueLabel: "The Famous Dialogue",
  dialogue: "Tadban tadban… arban kharban, trillion trillion dollar!",
  dialogueHighlight: "trillion trillion dollar!", // part shown in gold

  // ---- About ----
  aboutLabel: "The Legend",
  about:
    "Started with one gold chain and a dream. Now owns the chain store, the gold mine and the moon it's shipped to. The jungle has one king, and the market has one too.",
  highlight: "one king",
  // Live net-worth counter: starting value and how much it grows every second.
  netWorth: { start: 4_200_000_000_000, perSecond: 1_270_000, label: "Live net worth · counting while you read" },
  stats: [
    { value: "$4.2T", label: "Net worth (before breakfast)" },
    { value: "47", label: "Private islands, 3 shaped like lions" },
    { value: "212", label: "Companies owned across 6 continents" },
    { value: "0", label: "Days off since 2009" },
  ],
  skillsLabel: "Owns",
  skills: [
    "3 Private jets", "1 Gold-plated yacht", "Space station (minor)", "Football club", "Cricket league",
    "Diamond mines", "Car collection: 340", "Personal weather satellite", "A small volcano", "The best biryani spot",
  ],

  // ---- Empire (projects) ----
  workLabel: "The Empire",
  projects: [
    { title: "Sheru Capital", desc: "Global investment house managing $9T. Doesn't take meetings; takes over.", tag: "Finance · Est. 2011", url: "#" },
    { title: "Mane Aerospace", desc: "Reusable rockets with leather seats. Weekly flights to the lunar resort.", tag: "Space · Est. 2016", url: "#" },
    { title: "Golden Den Resorts", desc: "312 seven-star resorts. Every suite comes with a personal chef and a tiger-proof pool.", tag: "Hospitality · Est. 2013", url: "#" },
    { title: "Roar Energy", desc: "Solar farms the size of small countries powering 40 nations.", tag: "Energy · Est. 2018", url: "#" },
    { title: "JungleNet", desc: "Satellite internet so fast it buffers the future.", tag: "Tech · Est. 2020", url: "#" },
    { title: "Sheru Foundation", desc: "Funds 10,000 schools, wildlife reserves and free food for every stray in the city.", tag: "Giving · Est. 2015", url: "#" },
  ],

  // ---- Milestones ----
  timelineLabel: "Milestones",
  timeline: [
    { year: "2009", text: "Sold first lemonade stand. To a bank. For $1 billion." },
    { year: "2011", text: "Founded Sheru Capital with pocket money and pure confidence." },
    { year: "2014", text: "Became the youngest billionaire in the jungle." },
    { year: "2016", text: "Bought a rocket company because the airport queue was too long." },
    { year: "2021", text: "Crossed $1 trillion. Celebrated with chai." },
    { year: "2026", text: "Ranked World's No. 1 Trillionaire. Again." },
  ],

  // ---- Trophy cabinet (cards tilt in 3D under the mouse). icon: cup | medal | crown | star ----
  trophiesLabel: "Trophy Cabinet",
  trophiesTitle: "Awards he didn't even apply for",
  trophies: [
    { icon: "crown", year: "2026", title: "Forbes Jungle List", text: "#1 richest on Earth, 12 years running." },
    { icon: "cup", year: "2025", title: "Golden Mane Award", text: "Best-dressed predator on the planet." },
    { icon: "medal", year: "2024", title: "Nobel Prize in Making It Rain", text: "For outstanding services to the coin economy." },
    { icon: "star", year: "2023", title: "Guinness World Record", text: "Most gold chains worn at once: 47." },
    { icon: "cup", year: "2022", title: "Lifetime Achievement in Roaring", text: "Heard clearly from three continents away." },
    { icon: "crown", year: "2021", title: "TIME Lion of the Year", text: "Cover star. Four times. Same suit." },
  ],

  // ---- Contact ----
  contactLabel: "Private Office",
  contactHeading: ["Let's talk", "big business."],
  contactNote: "Meetings by invitation only. Minimum ticket size: one island.",
  socials: [
    { label: "Instagram", url: "https://www.instagram.com/sheruuubhaaai" },
  ],
  footerNote: "Sheru Bhai Holdings · All empires reserved",

  // ---- Stock-market ticker (top band). Prices drift live, mostly upward. ----
  ticker: [
    { sym: "SHERU CAPITAL", price: 9420.69, change: 4.2 },
    { sym: "MANE AEROSPACE", price: 6969.0, change: 6.9 },
    { sym: "GOLDEN DEN", price: 3120.5, change: 2.7 },
    { sym: "ROAR ENERGY", price: 4410.25, change: 11.2 },
    { sym: "JUNGLENET", price: 2048.0, change: 3.3 },
    { sym: "GOLD CHAIN INDEX", price: 24000.0, change: 1.8 },
    { sym: "CHAI FUTURES", price: 12.5, change: 0.9 },
    { sym: "BIRYANI INDEX", price: 999.99, change: 7.7 },
    { sym: "ISLAND REIT", price: 47000.0, change: 2.1 },
  ],

  // ---- "How rich is Sheru?" calculator ----
  calcLabel: "Reality Check",
  calcTitle: "How rich is Sheru Bhai?",
  usdToInr: 84, // approximate exchange rate used for ₹ input

  // ---- Secret keyboard code: type this word anywhere on the page ----
  secretWord: "tadban",
  secretHint: "psst… type “tadban”",
};
