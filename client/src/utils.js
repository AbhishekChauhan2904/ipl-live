export const LABELS = {
  name: "Name",
  short: "Short",
  captain: "Captain",
  headCoach: "Head coach",
  homeGround: "Home ground",
  titles: "Titles",
  wins: "Wins",
  losses: "Losses",
  points: "Points",
};
export const FOLLOWABLE = [
  "captain",
  "headCoach",
  "homeGround",
  "titles",
  "wins",
  "losses",
  "points",
];
export const greeting = (h = new Date().getHours()) =>
  h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
export function timeAgo(date, now = Date.now()) {
  const m = Math.max(0, Math.floor((now - new Date(date)) / 60000));
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  return h < 24 ? `${h} h ago` : `${Math.floor(h / 24)} d ago`;
}
// Title + rows for a (possibly grouped) notification
export function describe(n) {
  if (n.changes.length === 1) {
    const c = n.changes[0];
    return {
      title: `${LABELS[c.field] || c.field} updated`,
      single: String(c.value),
      rows: [],
    };
  }
  return {
    title: `${n.changes.length} fields updated`,
    single: null,
    rows: n.changes.map((c) => [LABELS[c.field] || c.field, String(c.value)]),
  };
}
export const runRate = (runs, overs) => {
  const [o, b = 0] = String(overs).split(".").map(Number);
  const balls = o * 6 + b;
  return balls ? ((runs * 6) / balls).toFixed(2) : "0.00";
};
export const ballClass = (b) =>
  b === "W" ? "w" : b === "4" || b === "6" ? "b" : b === "Wd" ? "wd" : "";
