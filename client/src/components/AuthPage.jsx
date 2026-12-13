import React, { useState } from "react";
import { api } from "../api.js";
const SHORTS = [
  "CSK",
  "MI",
  "RCB",
  "KKR",
  "SRH",
  "RR",
  "DC",
  "PBKS",
  "GT",
  "LSG",
];

export default function AuthPage({ onAuth }) {
  const [mode, setMode] = useState("login");
  const [f, setF] = useState({ username: "", password: "" });
  const [show, setShow] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const reg = mode === "register";
  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    setBusy(true);
    try {
      onAuth(await api(`/auth/${mode}`, { method: "POST", body: f }));
    } catch (x) {
      setErr(x.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="auth">
      <section className="hero">
        <div className="brand">
          <b>IPL</b> Live
        </div>
        <div>
          <h1>
            Your team changes.
            <br />
            You know first.
          </h1>
          <p>
            Follow the franchises you care about, choose exactly which details
            matter, and get every update the moment it happens — even the ones
            you missed while away.
          </p>
        </div>
        <div className="chips">
          {SHORTS.map((s) => (
            <span key={s}>{s}</span>
          ))}
        </div>
      </section>
      <section className="formside">
        <form
          onSubmit={submit}
          aria-label={reg ? "Register form" : "Login form"}
        >
          <h2>{reg ? "Create your account" : "Welcome back"}</h2>
          <p className="muted">
            {reg
              ? "Pick a username to start following teams."
              : "Log in to catch up on your teams."}
          </p>
          <div className="tabs">
            {["login", "register"].map((m) => (
              <button
                type="button"
                key={m}
                className={mode === m ? "on" : ""}
                onClick={() => {
                  setMode(m);
                  setErr("");
                }}
              >
                {m === "login" ? "Log in" : "Register"}
              </button>
            ))}
          </div>
          <label>
            Username
            <input
              value={f.username}
              onChange={(e) => setF({ ...f, username: e.target.value })}
              autoComplete="username"
              required
              minLength={3}
            />
          </label>
          <label>
            Password
            <span className="pw">
              <input
                type={show ? "text" : "password"}
                value={f.password}
                onChange={(e) => setF({ ...f, password: e.target.value })}
                autoComplete={reg ? "new-password" : "current-password"}
                required
                minLength={6}
              />
              <button
                type="button"
                className="eye"
                onClick={() => setShow(!show)}
                aria-label="Toggle password"
              >
                {show ? "🙈" : "👁"}
              </button>
            </span>
          </label>
          {err && (
            <p className="err" role="alert">
              {err}
            </p>
          )}
          <button className="primary" disabled={busy}>
            {reg ? "Create account" : "Log in"}
          </button>
        </form>
      </section>
    </div>
  );
}
