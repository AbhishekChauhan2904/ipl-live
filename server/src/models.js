import mongoose from "mongoose";
const { Schema, model } = mongoose;
const ref = (m) => ({ type: Schema.Types.ObjectId, ref: m, required: true });
export const User = model(
  "User",
  new Schema({
    username: {
      type: String,
      unique: true,
      required: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true },
    role: { type: String, enum: ["user", "admin"], default: "user" },
  }),
);
export const Team = model(
  "Team",
  new Schema({
    name: String,
    short: { type: String, unique: true },
    captain: String,
    headCoach: String,
    homeGround: String,
    titles: Number,
    wins: Number,
    losses: Number,
    points: Number,
  }),
);
const sub = new Schema({
  user: ref("User"),
  team: ref("Team"),
  fields: { type: [String], default: [] },
});
sub.index({ user: 1, team: 1 }, { unique: true });
export const Subscription = model("Subscription", sub);
const notif = new Schema({
  user: ref("User"),
  team: ref("Team"),
  teamShort: String,
  teamName: String,
  changes: [{ _id: false, field: String, value: Schema.Types.Mixed }],
  read: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});
notif.index({ user: 1, createdAt: -1 });
export const Notification = model("Notification", notif);
export const Match = model(
  "Match",
  new Schema(
    {
      battingTeam: String,
      bowlingTeam: String,
      runs: Number,
      wickets: Number,
      overs: String,
      totalOvers: Number,
      status: String,
      batters: [
        {
          _id: false,
          name: String,
          runs: Number,
          balls: Number,
          onStrike: Boolean,
        },
      ],
      bowler: { name: String, overs: String, runs: Number, wickets: Number },
      thisOver: [String],
    },
    { strict: false },
  ),
);
