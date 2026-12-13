import React from "react";
import { ballClass, runRate } from "../utils.js";

export default function LiveScore({ match, live }) {
  if (!match)
    return (
      <section className="score empty">
        Waiting for a live match… (run <code>npm run simulate</code>)
      </section>
    );
  const { batters = [], bowler = {}, thisOver = [] } = match;
  const pct = Math.min(100, (parseFloat(match.overs) / match.totalOvers) * 100);
  const thisRuns = thisOver.reduce(
    (a, b) => a + (/^\d$/.test(b) ? +b : b === "Wd" ? 1 : 0),
    0,
  );
  return (
    <section className="score">
      <div className="score-top">
        <span className="pill live">● LIVE</span>
        <span className="vs">
          {match.battingTeam} v {match.bowlingTeam}
        </span>
        <span className="feed">{live ? "● Feed live" : "○ Reconnecting…"}</span>
      </div>
      <div className="score-main">
        <div className="big">
          <small>{match.battingTeam}</small> {match.runs}/{match.wickets}
        </div>
        <div className="meta">
          <div>
            <small>OVERS</small>
            <b>{match.overs}</b> / {match.totalOvers}
          </div>
          <div>
            <small>RUN RATE</small>
            <b className="rr">{runRate(match.runs, match.overs)}</b>
          </div>
        </div>
      </div>
      <div className="bar">
        <i style={{ width: pct + "%" }} />
      </div>
      <div className="score-bot">
        <table>
          <thead>
            <tr>
              <th>BATTER</th>
              <th>R</th>
              <th>B</th>
              <th>SR</th>
            </tr>
          </thead>
          <tbody>
            {batters.map((b) => (
              <tr key={b.name}>
                <td>
                  {b.name}
                  {b.onStrike && <sup aria-label="on strike">*</sup>}
                </td>
                <td>{b.runs}</td>
                <td>{b.balls}</td>
                <td>
                  {b.balls ? ((b.runs / b.balls) * 100).toFixed(1) : "0.0"}
                </td>
              </tr>
            ))}
          </tbody>
          <thead>
            <tr>
              <th>BOWLER</th>
              <th>O</th>
              <th>R-W</th>
              <th>ECON</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{bowler.name}</td>
              <td>{bowler.overs}</td>
              <td>
                {bowler.runs}-{bowler.wickets}
              </td>
              <td>{runRate(bowler.runs || 0, bowler.overs || "0.0")}</td>
            </tr>
          </tbody>
        </table>
        <div className="over">
          <div className="over-h">
            <small>THIS OVER</small>
            <span>{thisRuns} runs</span>
          </div>
          <div className="balls">
            {thisOver.map((b, i) => (
              <span key={i} className={"ball " + ballClass(b)}>
                {b}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
