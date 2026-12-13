import "dotenv/config";
import http from "http";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import express from "express";
import cors from "cors";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { WebSocketServer } from "ws";
import { User, Team, Subscription, Notification, Match } from "./models.js";
import { applyBall, INITIAL } from "./score.js";
import { FIELDS, changesFromUpdate, filterForSub } from "./diff.js";

const SECRET = process.env.JWT_SECRET || "dev-secret";
const app = express();
app.use(cors(), express.json());
const wrap = (fn) => (req, res) =>
  fn(req, res).catch((e) => res.status(500).json({ error: e.message }));
const sign = (u) =>
  jwt.sign({ id: u._id, role: u.role }, SECRET, { expiresIn: "7d" });
const auth = (req, res, next) => {
  try {
    req.user = jwt.verify(
      (req.headers.authorization || "").replace("Bearer ", ""),
      SECRET,
    );
    next();
  } catch {
    res.status(401).json({ error: "Unauthorized" });
  }
};
const admin = (req, res, next) =>
  req.user.role === "admin"
    ? next()
    : res.status(403).json({ error: "Admins only" });

// ---- Auth ----
const creds = (b) => ({
  username: String(b.username || "")
    .trim()
    .toLowerCase(),
  password: String(b.password || ""),
});
app.post(
  "/api/auth/register",
  wrap(async (req, res) => {
    const { username, password } = creds(req.body);
    if (username.length < 3 || password.length < 6)
      return res
        .status(400)
        .json({ error: "Username ≥3 and password ≥6 characters" });
    if (await User.exists({ username }))
      return res.status(409).json({ error: "Username taken" });
    const u = await User.create({
      username,
      password: await bcrypt.hash(password, 10),
    });
    res
      .status(201)
      .json({ token: sign(u), user: { id: u._id, username, role: u.role } });
  }),
);
app.post(
  "/api/auth/login",
  wrap(async (req, res) => {
    const { username, password } = creds(req.body);
    const u = await User.findOne({ username });
    if (!u || !(await bcrypt.compare(password, u.password)))
      return res.status(401).json({ error: "Invalid credentials" });
    res.json({ token: sign(u), user: { id: u._id, username, role: u.role } });
  }),
);

// ---- Teams / subscriptions ----
app.get(
  "/api/teams",
  auth,
  wrap(async (_q, res) => res.json(await Team.find().sort("name"))),
);
app.get(
  "/api/subscriptions",
  auth,
  wrap(async (req, res) =>
    res.json(await Subscription.find({ user: req.user.id })),
  ),
);
// Subscribe (or change followed fields). fields: [] = everything
app.put(
  "/api/subscriptions/:teamId",
  auth,
  wrap(async (req, res) => {
    const fields = (req.body.fields || []).filter((f) => FIELDS.includes(f));
    res.json(
      await Subscription.findOneAndUpdate(
        { user: req.user.id, team: req.params.teamId },
        { fields },
        { upsert: true, new: true, setDefaultsOnInsert: true },
      ),
    );
  }),
);
app.delete(
  "/api/subscriptions/:teamId",
  auth,
  wrap(async (req, res) => {
    await Subscription.deleteOne({
      user: req.user.id,
      team: req.params.teamId,
    });
    res.status(204).end();
  }),
);

// ---- Notifications ----
app.get(
  "/api/notifications",
  auth,
  wrap(async (req, res) =>
    res.json(
      await Notification.find({ user: req.user.id })
        .sort("-createdAt")
        .limit(100),
    ),
  ),
);
app.post(
  "/api/notifications/read-all",
  auth,
  wrap(async (req, res) => {
    const r = await Notification.updateMany(
      { user: req.user.id, read: false },
      { read: true },
    );
    res.json({ modified: r.modifiedCount });
  }),
);

// ---- Admin: plain $set; the change stream does the notifying (so mongosh edits behave identically) ----
app.patch(
  "/api/admin/teams/:id",
  auth,
  admin,
  wrap(async (req, res) => {
    const $set = Object.fromEntries(
      Object.entries(req.body).filter(([k]) => FIELDS.includes(k)),
    );
    if (!Object.keys($set).length)
      return res.status(400).json({ error: "No valid fields" });
    const t = await Team.findByIdAndUpdate(
      req.params.id,
      { $set },
      { new: true },
    );
    t ? res.json(t) : res.status(404).json({ error: "Team not found" });
  }),
);
// Admin pushes one delivery; the Match change stream broadcasts it to every WebSocket client
app.post(
  "/api/admin/match/ball",
  auth,
  admin,
  wrap(async (req, res) => {
    const outcome = req.body.outcome === "0" ? "•" : req.body.outcome;
    const { _id, __v, ...cur } = (await Match.findOne().lean()) || INITIAL;
    let next;
    try {
      next = applyBall(cur, outcome);
    } catch (e) {
      return res.status(400).json({ error: e.message });
    }
    await Match.updateOne({}, { $set: next }, { upsert: true });
    res.json(next);
  }),
);
app.post(
  "/api/admin/match/reset",
  auth,
  admin,
  wrap(async (_q, res) => {
    await Match.updateOne({}, { $set: INITIAL }, { upsert: true });
    res.json(INITIAL);
  }),
);
app.get(
  "/api/match",
  auth,
  wrap(async (_q, res) => res.json(await Match.findOne().lean())),
);

// ---- Serve the built React app (production / Render) ----
const dist = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../client/dist",
);
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get("*", (req, res, next) =>
    req.path.startsWith("/api")
      ? next()
      : res.sendFile(path.join(dist, "index.html")),
  );
}

// ---- WebSocket ----
const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: "/ws" });
const clients = new Map(); // userId -> Set<ws>
wss.on("connection", async (ws, req) => {
  let user;
  try {
    user = jwt.verify(
      new URL(req.url, "http://x").searchParams.get("token"),
      SECRET,
    );
  } catch {
    return ws.close(4001, "Unauthorized");
  }
  if (!clients.has(user.id)) clients.set(user.id, new Set());
  clients.get(user.id).add(ws);
  ws.on("close", () => clients.get(user.id)?.delete(ws));
  const m = await Match.findOne().lean();
  if (m) ws.send(JSON.stringify({ type: "match", data: m }));
});
const sendTo = (uid, msg) =>
  clients
    .get(String(uid))
    ?.forEach((ws) => ws.readyState === 1 && ws.send(JSON.stringify(msg)));

// ---- Change streams ----
function watch() {
  Team.watch([{ $match: { operationType: "update" } }], {
    fullDocument: "updateLookup",
  })
    .on("change", async (ev) => {
      const changes = changesFromUpdate(ev.updateDescription.updatedFields);
      if (!changes.length) return;
      const team = ev.fullDocument;
      for (const sub of await Subscription.find({ team: team._id })) {
        const mine = filterForSub(changes, sub);
        if (!mine.length) continue; // field-level filter
        // ONE grouped notification per update event, per subscriber
        const n = await Notification.create({
          user: sub.user,
          team: team._id,
          teamShort: team.short,
          teamName: team.name,
          changes: mine,
        });
        sendTo(sub.user, { type: "notification", data: n });
      }
    })
    .on("error", (e) => console.error("Team stream", e.message));
  Match.watch([], { fullDocument: "updateLookup" })
    .on("change", (ev) => {
      if (!ev.fullDocument) return;
      wss.clients.forEach(
        (ws) =>
          ws.readyState === 1 &&
          ws.send(JSON.stringify({ type: "match", data: ev.fullDocument })),
      );
    })
    .on("error", (e) => console.error("Match stream", e.message));
}

await mongoose.connect(
  process.env.MONGO_URI || "mongodb://localhost:27017/ipl?replicaSet=rs0",
);
watch();
server.listen(process.env.PORT || 4000, () =>
  console.log("API + WS on :" + (process.env.PORT || 4000)),
);