# IPL Live – Real-time Team Notification Service (MERN)
# IPL Live

A real-time notification service for IPL fans. Register, follow your favourite
teams (or only specific fields like "captain"), and get notified the moment a
team's data changes, plus a live match scorecard.

**Live demo:** https://ipl-live-shxe.onrender.com/
**Admin login:** `admin` / `admin123`

## Features
- Token-based (JWT) registration and login
- Follow and unfollow teams, with subscriptions saved in MongoDB
- Real-time push notifications over WebSocket, no page refresh
- Notifications are stored, so ones missed while logged out appear on next login
- Unread state with a "Mark all read" endpoint
- Grouped notifications: one multi-field update gives one notification
- Field-level subscriptions (for example, follow only "captain")
- Admin panel to update team fields and push live scores ball by ball
- Edits made directly in MongoDB (Atlas or mongosh) notify subscribers too
- Live match scorecard: score, overs, batters, bowler and the current over
- Responsive layout with a mobile notifications drawer

## Tech stack
React (Vite) · Node.js · Express · MongoDB Atlas (change streams) · ws · JWT · Vitest · node:test

## How it works
The admin API only updates a team document. A MongoDB change stream watches
the teams collection, finds each subscriber, applies their field filter, saves
one grouped notification, and pushes it to their open WebSocket. Because
notifications come from the change stream and not the API, direct database
edits behave the same way. The live score uses a second change stream on the
match document.

## Run

```bash
docker compose up -d                 # Mongo as single-node replica set (change streams need it)
cd server && npm i && npm run seed   # 10 teams + admin/admin123 + a match
npm start                            # API + WebSocket on :4000
npm run simulate                     # (new terminal) ball-by-ball live score into MongoDB
cd ../client && npm i && npm run dev # http://localhost:5173
```

Using Atlas or your own replica set? Just set `MONGO_URI` in `server/.env`.

## Test

`cd server && npm test` · `cd client && npm test`

## Requirement map

| #   | Requirement                                           | Where                                                                                                                           |
| --- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Register/login, JWT                                   | `server/src/index.js` `/api/auth/*`, `AuthPage.jsx`                                                                             |
| 2   | 10 teams in Mongo                                     | `models.js`, `seed.js`                                                                                                          |
| 3   | Subscribe/unsubscribe (persisted)                     | `PUT/DELETE /api/subscriptions/:teamId`                                                                                         |
| 4   | Real-time push                                        | WebSocket `/ws?token=` + Team change stream                                                                                     |
| 5   | Saved notifications (offline users get them on login) | `Notification` collection, `GET /api/notifications`                                                                             |
| 6   | Read state                                            | `POST /api/notifications/read-all`                                                                                              |
| 7   | Admin + mongosh edits notify                          | `PATCH /api/admin/teams/:id` only does `$set`; the **change stream** creates notifications, so mongosh edits behave identically |
| 8   | Grouped multi-field notification                      | one change event → one `Notification` with `changes[]`                                                                          |
| 9   | Live scorecard WebSocket                              | `Match` change stream → `{type:'match'}` messages; `simulate.js`                                                                |
| 10  | Field-level subscriptions                             | `Subscription.fields[]`, `filterForSub()`                                                                                       |

## Try it

1. Register a user, follow a team (e.g. CSK), pick "Captain" under _Notify me about_.
2. As admin: `POST /api/auth/login {admin/admin123}` then
   `PATCH /api/admin/teams/<id>` with `{"wins":10,"losses":5,"points":20}` → one grouped notification.
3. Or in mongosh: `db.teams.updateOne({short:"CSK"},{$set:{captain:"MS Dhoni"}})`.
4. Log out, change something, log back in → the notification is waiting.

Responsive breakpoints: ≤960px (stacked, notifications below), ≤640px (single-column mobile layout).

## Architecture

The React client uses the Express API for persisted data and an authenticated WebSocket for live updates. MongoDB change streams turn team edits into filtered, saved notifications and broadcast match changes to connected dashboards.

```mermaid
flowchart LR
  Browser[Browser]
  Client[React dashboard]
  Auth[JWT authentication]
  API[Express REST API]
  Mongo[(MongoDB replica set)]
  TeamStream[Team change stream]
  MatchStream[Match change stream]
  Filter[Subscription field filter]
  Saved[(Saved notifications)]
  WS[Authenticated WebSocket]
  Admin[Admin controls]
  Simulator[Score simulator]

  Browser --> Client
  Client -->|JSON requests with bearer token| API
  API --> Auth
  API <-->|Mongoose reads and writes| Mongo
  Admin -->|Team edits and ball outcomes| API
  Simulator -->|Updates match| Mongo
  Mongo --> TeamStream
  Mongo --> MatchStream
  TeamStream --> Filter
  Filter -->|One grouped notification per subscriber| Saved
  Saved -->|Push when online; fetch when reconnecting| WS
  MatchStream -->|Broadcast current score| WS
  WS --> Client
```

### Event flows

- **Team update:** An admin changes one or more team fields through the API (or directly in MongoDB). The team change stream identifies the changed fields, applies each subscriber's field filter, saves one grouped notification per matching subscriber, and pushes it over WebSocket when that user is online. Saved notifications remain available through the REST API when the user returns.
- **Live score:** Admin score controls or `server/src/simulate.js` update the match document. The match change stream broadcasts the latest score to connected dashboards; a newly connected dashboard also receives the current match snapshot.
- **Authentication:** Register and login endpoints issue JWTs. The API checks bearer tokens and enforces the admin role for admin endpoints; the WebSocket validates the same token during connection.

### Project layout

```text
client/src/
  App.jsx                    Session state and login/dashboard switch
  api.js                     REST client and JWT storage
  useLive.js                 Authenticated WebSocket and reconnect handling
  components/
    AuthPage.jsx             Login and registration
    Dashboard.jsx            Team subscriptions and dashboard composition
    AdminPanel.jsx           Team update controls
    ScoreControls.jsx        Ball-by-ball admin controls
    LiveScore.jsx            Live scorecard
    Notifications.jsx        Saved and live notification list
    TeamCard.jsx             Followed-team preferences and discovery
    Charts.jsx               Titles and season-record charts
server/src/
  index.js                   REST API, authentication, WebSocket, change streams
  models.js                  MongoDB schemas and indexes
  diff.js                    Tracked team fields and subscription filtering
  score.js                   Ball-by-ball scoring rules
  seed.js                    Demo data
  simulate.js                Local sample match feed
docs/images/                 Supplied desktop, mobile, and test screenshots
```

MongoDB must run as a replica set because team and match updates use change streams. The included Docker Compose configuration starts a single-node replica set for local development.

## Screenshots

The supplied screenshots are kept in [`docs/images/`](docs/images/) and shown below.

<details>
<summary>Desktop screens</summary>

| Screen | Preview |
| --- | --- |
| Login | <img src="./docs/images/login-desktop.png" alt="IPL Live login screen" width="520"> |
| Registration | <img src="./docs/images/register-desktop.png" alt="IPL Live registration screen" width="520"> |
| Dashboard | <img src="./docs/images/dashboard-initial-desktop.png" alt="IPL Live dashboard with scorecard, title chart, and season record" width="520"> |
| Admin dashboard | <img src="./docs/images/admin-dashboard-desktop.png" alt="Admin dashboard with team and score controls" width="520"> |
| Admin team picker | <img src="./docs/images/admin-team-picker-desktop.png" alt="Admin team selector" width="520"> |
| Admin score controls | <img src="./docs/images/admin-score-controls-desktop.png" alt="Admin ball-by-ball score controls" width="520"> |
| Live scorecard | <img src="./docs/images/live-scorecard-desktop.png" alt="IPL live scorecard" width="520"> |
| Discover teams | <img src="./docs/images/discover-teams-desktop.png" alt="Team discovery cards" width="520"> |

</details>

<details>
<summary>Mobile screens</summary>

| Screen | Preview |
| --- | --- |
| Dashboard | <img src="./docs/images/dashboard-mobile.png" alt="Mobile dashboard and live scorecard" width="280"> |
| My teams | <img src="./docs/images/my-teams-mobile.png" alt="Mobile followed teams list" width="280"> |
| Team notification preferences | <img src="./docs/images/team-preferences-mobile.png" alt="Mobile team preferences and title chart" width="280"> |
| Season record and discovery | <img src="./docs/images/season-record-mobile.png" alt="Mobile season record and team discovery" width="280"> |
| Notifications | <img src="./docs/images/notifications-mobile.png" alt="Mobile notifications drawer" width="280"> |

</details>

<details>
<summary>Test results</summary>

| Suite | Result |
| --- | --- |
| Server | <img src="./docs/images/server-tests.png" alt="Server tests passing" width="720"> |
| Client | <img src="./docs/images/client-tests.png" alt="Client tests passing" width="720"> |

</details>
