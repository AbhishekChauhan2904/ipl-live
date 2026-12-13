import React from "react";

export function TitlesChart({ teams, followed }) {
  const sorted = [...teams].sort((a, b) => b.titles - a.titles);
  const max = Math.max(1, ...sorted.map((t) => t.titles));
  return (
    <div className="chart">
      <h4>IPL titles</h4>
      <div className="cols">
        {sorted.map((t) => (
          <div key={t._id} className="col">
            <small>{t.titles}</small>
            <i
              className={followed.has(t._id) ? "f" : ""}
              style={{ height: `${(t.titles / max) * 80 + 4}px` }}
            />
            <small>{t.short}</small>
          </div>
        ))}
      </div>
    </div>
  );
}
export function SeasonChart({ teams }) {
  if (!teams.length)
    return (
      <div className="chart">
        <h4>Season record</h4>
        <p className="muted">Follow a team to compare records.</p>
      </div>
    );
  return (
    <div className="chart">
      <h4>Season record</h4>
      {teams.map((t) => {
        const g = t.wins + t.losses || 1;
        return (
          <div className="rec" key={t._id}>
            <b>{t.short}</b>
            <div className="track">
              <i style={{ width: `${(t.wins / g) * 100}%` }} />
            </div>
            <small>
              {t.wins}W {t.losses}L · {t.points} pts
            </small>
          </div>
        );
      })}
    </div>
  );
}
