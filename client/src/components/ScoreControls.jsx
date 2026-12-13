import React, { useState } from "react";
import { api } from "../api.js";

const BTNS = [
  ["•", "Dot"],
  ["1", "1"],
  ["2", "2"],
  ["3", "3"],
  ["4", "4"],
  ["6", "6"],
  ["W", "Wicket"],
  ["Wd", "Wide"],
];

// Admin pushes one delivery at a time → saved in MongoDB → streamed to every viewer's scorecard
export default function ScoreControls() {
  const [msg, setMsg] = useState(null);
  const push = async (outcome) => {
    try {
      const m = await api("/admin/match/ball", {
        method: "POST",
        body: { outcome },
      });
      setMsg({
        text: `Pushed ${outcome} → ${m.runs}/${m.wickets} (${m.overs})`,
      });
    } catch (e) {
      setMsg({ err: true, text: e.message });
    }
  };
  const reset = async () => {
    await api("/admin/match/reset", { method: "POST" });
    setMsg({ text: "Match reset to 0/0" });
  };
  return (
    <section className="admin" aria-label="Score controls">
      <div className="sec">
        <h3>Admin · push live score</h3>
        <small>Each click = one ball</small>
      </div>
      <div className="pills big-pills">
        {BTNS.map(([v, l]) => (
          <button key={v} onClick={() => push(v)} aria-label={`Ball ${l}`}>
            {l}
          </button>
        ))}
        <button className="ghost" onClick={reset}>
          Reset match
        </button>
      </div>
      {msg && (
        <p className={msg.err ? "err" : "ok"} role="status">
          {msg.text}
        </p>
      )}
    </section>
  );
}
