// Pure scoring engine shared by the simulator and the admin "push a ball" endpoint.
export const OUTCOMES = ["•", "1", "2", "3", "4", "6", "W", "Wd"];
const BATTERS = [
  "Rajat Patidar",
  "Liam Livingstone",
  "Jitesh Sharma",
  "Tim David",
  "Krunal Pandya",
  "Romario Shepherd",
  "Bhuvneshwar Kumar",
  "Josh Hazlewood",
];
const BOWLERS = [
  "Khaleel Ahmed",
  "Noor Ahmad",
  "Matheesha Pathirana",
  "Ravindra Jadeja",
];
export const INITIAL = {
  battingTeam: "RCB",
  bowlingTeam: "CSK",
  runs: 0,
  wickets: 0,
  overs: "0.0",
  totalOvers: 20,
  status: "Live",
  batters: [
    { name: "Virat Kohli", runs: 0, balls: 0, onStrike: true },
    { name: "Phil Salt", runs: 0, balls: 0, onStrike: false },
  ],
  bowler: { name: "Khaleel Ahmed", overs: "0.0", runs: 0, wickets: 0 },
  thisOver: [],
};
const toBalls = (o) => {
  const [a, b = 0] = String(o).split(".").map(Number);
  return a * 6 + b;
};
const fmt = (balls) => `${Math.floor(balls / 6)}.${balls % 6}`;
export const isFinished = (m) =>
  m.wickets >= 10 || toBalls(m.overs) >= m.totalOvers * 6;

// Returns a NEW match object with one delivery applied (throws if innings is over / bad outcome)
export function applyBall(match, outcome) {
  if (!OUTCOMES.includes(outcome)) throw new Error("Invalid outcome");
  const m = structuredClone(match);
  if (isFinished(m)) throw new Error("Innings is over");
  let legal = toBalls(m.overs);
  if (legal > 0 && legal % 6 === 0 && m.thisOver.length) {
    // previous over finished → new over
    m.thisOver = [];
    m.batters.forEach((b) => (b.onStrike = !b.onStrike));
    m.bowler = {
      name: BOWLERS[(legal / 6) % BOWLERS.length],
      overs: "0.0",
      runs: 0,
      wickets: 0,
    };
  }
  const striker = m.batters.find((b) => b.onStrike);
  const add = (r) => {
    m.runs += r;
    m.bowler.runs += r;
  };
  if (outcome === "Wd") add(1);
  else {
    legal++;
    striker.balls++;
    m.bowler.overs = fmt(toBalls(m.bowler.overs) + 1);
    if (outcome === "W") {
      m.wickets++;
      m.bowler.wickets++;
      Object.assign(striker, {
        name: BATTERS[(m.wickets - 1) % BATTERS.length],
        runs: 0,
        balls: 0,
      });
    } else if (outcome !== "•") {
      const r = Number(outcome);
      add(r);
      striker.runs += r;
      if (r % 2) m.batters.forEach((b) => (b.onStrike = !b.onStrike));
    }
  }
  m.thisOver.push(outcome);
  m.overs = fmt(legal);
  m.status = isFinished(m) ? "Completed" : "Live";
  return m;
}
