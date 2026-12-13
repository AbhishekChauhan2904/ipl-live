import React, { useEffect, useState } from "react";
import { api } from "../api.js";
import { LABELS } from "../utils.js";

const EDIT = [
  "captain",
  "headCoach",
  "homeGround",
  "titles",
  "wins",
  "losses",
  "points",
];
const NUM = ["titles", "wins", "losses", "points"];

// Admin screen: pick a team, edit any fields, push. Only CHANGED fields are sent, so a
// multi-field edit becomes ONE grouped notification for subscribers.
export default function AdminPanel({ teams, onDone }) {
  const [id, setId] = useState("");
  const [form, setForm] = useState({});
  const [msg, setMsg] = useState(null);
  const team = teams.find((t) => t._id === id);
  useEffect(() => {
    setForm(team ? Object.fromEntries(EDIT.map((f) => [f, team[f]])) : {});
    setMsg(null);
  }, [id]);

  const submit = async (e) => {
    e.preventDefault();
    const body = {};
    EDIT.forEach((f) => {
      if (String(form[f]) !== String(team[f]))
        body[f] = NUM.includes(f) ? Number(form[f]) : form[f];
    });
    if (!Object.keys(body).length)
      return setMsg({ err: true, text: "Nothing changed." });
    try {
      await api(`/admin/teams/${id}`, { method: "PATCH", body });
      setMsg({
        text: `Pushed ${Object.keys(body).length} field(s) to subscribers.`,
      });
      onDone?.();
    } catch (x) {
      setMsg({ err: true, text: x.message });
    }
  };

  return (
    <section className="admin" aria-label="Admin panel">
      <div className="sec">
        <h3>Admin panel · push team update</h3>
        <small>Subscribers are notified instantly</small>
      </div>
      <form onSubmit={submit}>
        <label>
          Team
          <select
            value={id}
            onChange={(e) => setId(e.target.value)}
            aria-label="Team"
          >
            <option value="">Select a team…</option>
            {teams.map((t) => (
              <option key={t._id} value={t._id}>
                {t.short} — {t.name}
              </option>
            ))}
          </select>
        </label>
        {team && (
          <>
            <div className="afields">
              {EDIT.map((f) => (
                <label key={f}>
                  {LABELS[f]}
                  <input
                    type={NUM.includes(f) ? "number" : "text"}
                    value={form[f] ?? ""}
                    onChange={(e) => setForm({ ...form, [f]: e.target.value })}
                  />
                </label>
              ))}
            </div>
            <button className="primary">Push update</button>
          </>
        )}
        {msg && (
          <p className={msg.err ? "err" : "ok"} role="status">
            {msg.text}
          </p>
        )}
      </form>
    </section>
  );
}
