import React from "react";
import { FOLLOWABLE, LABELS } from "../utils.js";

export function MyTeam({ team, sub, count, onUnfollow, onFields }) {
  const all = sub.fields.length === 0;
  const toggle = (f) => {
    const next = sub.fields.includes(f)
      ? sub.fields.filter((x) => x !== f)
      : [...sub.fields, f];
    onFields(team._id, next);
  };
  return (
    <article className="team">
      <header>
        <span className="badge">{team.short}</span>
        <div>
          <b>{team.name}</b>
          <small>
            {all ? "All updates" : `${sub.fields.length} field(s)`} · {count}{" "}
            notifications
          </small>
        </div>
        <button className="ghost" onClick={() => onUnfollow(team._id)}>
          Unfollow
        </button>
      </header>
      <div className="stats">
        <div>
          <small>TITLES</small>
          <b>{team.titles}</b>
        </div>
        <div>
          <small>RECORD</small>
          <b>
            {team.wins}–{team.losses}
          </b>
        </div>
        <div>
          <small>POINTS</small>
          <b>{team.points}</b>
        </div>
      </div>
      <ul className="facts">
        {["captain", "headCoach", "homeGround"].map((f) => (
          <li key={f}>
            <span>• {LABELS[f]}</span>
            <b>{team[f]}</b>
          </li>
        ))}
      </ul>
      <small>Notify me about</small>
      <div className="pills">
        <button
          className={all ? "on" : ""}
          onClick={() => onFields(team._id, [])}
        >
          Everything
        </button>
        {FOLLOWABLE.map((f) => (
          <button
            key={f}
            className={sub.fields.includes(f) ? "on" : ""}
            onClick={() => toggle(f)}
          >
            {LABELS[f]}
          </button>
        ))}
      </div>
    </article>
  );
}

export function DiscoverCard({ team, onFollow }) {
  return (
    <article className="disc">
      <span className="badge">{team.short}</span>
      <div>
        <b>{team.name}</b>
        <small>
          {team.titles} titles · {team.captain}
        </small>
      </div>
      <button className="ghost" onClick={() => onFollow(team._id)}>
        Follow
      </button>
    </article>
  );
}
