// Deterministic seed critic panel. These are demo reviews written for SahiNahi,
// not quotes from real critics or outlets. Each title's count of Sahi verdicts
// follows its broad critical reception (see data/titles.js).

const PANEL = [
  ["Meera Krishnan", "Panel, Chennai"], ["Arjun Bhatt", "Panel, Mumbai"], ["Sohini Das", "Panel, Kolkata"],
  ["Ravi Teja Rao", "Panel, Hyderabad"], ["Anjali Menon", "Panel, Kochi"], ["Kiran Shetty", "Panel, Bengaluru"],
  ["Pooja Kulkarni", "Panel, Pune"], ["Farhan Qureshi", "Panel, Delhi"], ["Lakshmi Narayan", "Panel, Madurai"],
  ["Devika Pillai", "Panel, Thiruvananthapuram"], ["Siddharth Ghosh", "Panel, Kolkata"], ["Nikhil Joshi", "Panel, Nagpur"],
  ["Harini Subramanian", "Panel, Coimbatore"], ["Aditya Varma", "Panel, Vijayawada"],
];

const SAHI_LINES = [
  "Earns every minute of its running time.",
  "Rooted, specific and deeply felt.",
  "The performances carry it well past its rough edges.",
  "Confident filmmaking that trusts its audience.",
  "Funny, tender and sharper than it first looks.",
  "Builds to a payoff that lands hard.",
  "A crowd-pleaser with real craft underneath.",
  "One of the year's most assured pieces of storytelling.",
  "Its writing is the quiet star here.",
  "Gripping from the first scene to the last.",
];
const NAHI_LINES = [
  "Loud where it needed to be clear.",
  "Too long, and it feels every minute of it.",
  "A strong premise that the script never trusts.",
  "Style that rarely turns into substance.",
  "The spectacle drowns out the people in it.",
  "Uneven tone undercuts its best moments.",
  "Never decides what kind of film it wants to be.",
  "The second half unravels what the first built.",
];

function hash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

export function criticReviewsFor(title) {
  const [total, sahi] = title.critic;
  const start = hash(title.slug) % PANEL.length;
  const reviews = [];
  // Spread Nahi verdicts through the list rather than bunching them at the end.
  const nahiIdx = new Set();
  const nahi = total - sahi;
  for (let k = 0; k < nahi; k++) nahiIdx.add(Math.floor(((k + 0.5) * total) / nahi));
  for (let i = 0; i < total; i++) {
    const [critic, outlet] = PANEL[(start + i) % PANEL.length];
    const isSahi = !nahiIdx.has(i);
    const bank = isSahi ? SAHI_LINES : NAHI_LINES;
    reviews.push({
      critic, outlet,
      verdict: isSahi ? "sahi" : "nahi",
      text: bank[hash(title.slug + i) % bank.length],
    });
  }
  return reviews;
}
