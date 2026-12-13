import React, { useState } from "react";
import { describe, timeAgo } from "../utils.js";

export function NotificationItem({ n }) {
  const d = describe(n);
  return (
    <li className={"notif" + (n.read ? "" : " unread")} data-testid="notif">
      <span className="badge">{n.teamShort}</span>
      <div className="nbody">
        <b>{d.title}</b>
        {d.single && <div>{d.single}</div>}
        {d.rows.length > 0 && (
          <dl>
            {d.rows.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        )}
        <small>
          {n.teamName} · {timeAgo(n.createdAt)}
        </small>
      </div>
      {!n.read && <i className="dot" aria-label="unread" />}
    </li>
  );
}

export default function Notifications({ items, onMarkAll, open, onClose }) {
  const [tab, setTab] = useState("all");
  const unread = items.filter((n) => !n.read).length;
  const shown = tab === "all" ? items : items.filter((n) => !n.read);
  return (
    <>
      {open && <div className="backdrop" onClick={onClose} />}
      <aside className={"notifs" + (open ? " open" : "")}>
        <div className="nh">
          <h3>Notifications</h3>
          <div className="nact">
            <button className="link" onClick={onMarkAll} disabled={!unread}>
              Mark all read
            </button>
            <button
              className="close"
              onClick={onClose}
              aria-label="Close notifications"
            >
              ✕
            </button>
          </div>
        </div>
        <div className="tabs">
          <button
            className={tab === "all" ? "on" : ""}
            onClick={() => setTab("all")}
          >
            All <span>{items.length}</span>
          </button>
          <button
            className={tab === "unread" ? "on" : ""}
            onClick={() => setTab("unread")}
          >
            Unread <span>{unread}</span>
          </button>
        </div>
        <ul>
          {shown.length ? (
            shown.map((n) => <NotificationItem key={n._id} n={n} />)
          ) : (
            <li className="muted pad">Nothing here yet.</li>
          )}
        </ul>
      </aside>
    </>
  );
}