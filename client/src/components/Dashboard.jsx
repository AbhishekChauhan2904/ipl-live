import React, { useCallback, useEffect, useState } from "react";
import { api } from "../api.js";
import useLive from "../useLive.js";
import { greeting } from "../utils.js";
import LiveScore from "./LiveScore.jsx";
import Notifications from "./Notifications.jsx";
import { MyTeam, DiscoverCard } from "./TeamCard.jsx";
import AdminPanel from "./AdminPanel.jsx";
import ScoreControls from "./ScoreControls.jsx";
import { TitlesChart, SeasonChart } from "./Charts.jsx";
import { getToken } from "../api.js";

export default function Dashboard({ user, onLogout }) {
  const [teams, setTeams] = useState([]);
  const [subs, setSubs] = useState([]);
  const [notifs, setNotifs] = useState([]);
  const [open, setOpen] = useState(false); // mobile notifications drawer
  const refreshTeams = () => api("/teams").then(setTeams);

  useEffect(() => {
    Promise.all([api("/teams"), api("/subscriptions"), api("/notifications")])
      .then(([t, s, n]) => {
        setTeams(t);
        setSubs(s);
        setNotifs(n);
      })
      .catch((e) => e.status === 401 && onLogout());
  }, []);

  // Live push: prepend notification & refresh team stats
  const onNotification = useCallback((n) => {
    setNotifs((p) => [n, ...p]);
    api("/teams").then(setTeams);
  }, []);
  const { match, live } = useLive(getToken(), onNotification);

  const subOf = (id) => subs.find((s) => s.team === id);
  const follow = async (id) => {
    const s = await api(`/subscriptions/${id}`, {
      method: "PUT",
      body: { fields: [] },
    });
    setSubs((p) => [...p.filter((x) => x.team !== id), s]);
  };
  const unfollow = async (id) => {
    await api(`/subscriptions/${id}`, { method: "DELETE" });
    setSubs((p) => p.filter((x) => x.team !== id));
  };
  const setFields = async (id, fields) => {
    const s = await api(`/subscriptions/${id}`, {
      method: "PUT",
      body: { fields },
    });
    setSubs((p) => p.map((x) => (x.team === id ? s : x)));
  };
  const markAll = async () => {
    await api("/notifications/read-all", { method: "POST" });
    setNotifs((p) => p.map((n) => ({ ...n, read: true })));
  };

  const mine = teams.filter((t) => subOf(t._id));
  const others = teams.filter((t) => !subOf(t._id));
  const unread = notifs.filter((n) => !n.read).length;
  const followed = new Set(mine.map((t) => t._id));

  return (
    <div className="dash">
      <header className="top">
        <div className="brand dark">
          <b>IPL</b> Live{" "}
          <span className={"stream" + (live ? " ok" : "")}>
            {live ? "Stream live" : "Offline"}
          </span>
        </div>
        <div className="me">
          <button
            className="bell"
            onClick={() => setOpen(true)}
            aria-label="Open notifications"
          >
            🔔{unread > 0 && <span className="bell-n">{unread}</span>}
          </button>
          <span className="avatar">{user.username[0].toUpperCase()}</span>
          <span className="uname">{user.username}</span>
          <button className="ghost" onClick={onLogout}>
            Log out
          </button>
        </div>
      </header>
      <main>
        <div className="left">
          <h2>
            {greeting()}, {user.username}
          </h2>
          <p className="muted">
            Following {mine.length} team{mine.length !== 1 && "s"} ·{" "}
            {unread ? `${unread} unread` : "all caught up"}
          </p>
          {user.role === "admin" && (
            <>
              <AdminPanel teams={teams} onDone={refreshTeams} />
              <ScoreControls />
            </>
          )}
          <LiveScore match={match} live={live} />
          <div className="sec">
            <h3>My teams</h3>
            <small>
              {mine.length} of {teams.length} subscribed
            </small>
          </div>
          <div className="grid2">
            {mine.map((t) => (
              <MyTeam
                key={t._id}
                team={t}
                sub={subOf(t._id)}
                count={notifs.filter((n) => n.team === t._id).length}
                onUnfollow={unfollow}
                onFields={setFields}
              />
            ))}
            {!mine.length && (
              <p className="muted">
                You aren't following any team yet — pick one below.
              </p>
            )}
          </div>
          <div className="grid2">
            <TitlesChart teams={teams} followed={followed} />
            <SeasonChart teams={mine} />
          </div>
          <div className="sec">
            <h3>Discover teams</h3>
          </div>
          <div className="grid2 disc-grid">
            {others.map((t) => (
              <DiscoverCard key={t._id} team={t} onFollow={follow} />
            ))}
          </div>
        </div>
        <Notifications
          items={notifs}
          onMarkAll={markAll}
          open={open}
          onClose={() => setOpen(false)}
        />
      </main>
    </div>
  );
}