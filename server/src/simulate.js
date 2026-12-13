// Ball-by-ball auto simulator → MongoDB → change stream → WebSocket
import "dotenv/config";
import mongoose from "mongoose";
import { Match } from "./models.js";
import { applyBall, isFinished, INITIAL } from "./score.js";
await mongoose.connect(
  process.env.MONGO_URI || "mongodb://localhost:27017/ipl?replicaSet=rs0",
);
const weights = ["•", "•", "1", "1", "1", "2", "3", "4", "4", "6", "W", "Wd"];
const save = (m) => Match.updateOne({}, { $set: m }, { upsert: true });
if (isFinished((await Match.findOne().lean()) || INITIAL)) await save(INITIAL);
setInterval(async () => {
  const { _id, __v, ...cur } = (await Match.findOne().lean()) || INITIAL;
  if (isFinished(cur)) {
    console.log("Innings over");
    process.exit(0);
  }
  await save(
    applyBall(cur, weights[Math.floor(Math.random() * weights.length)]),
  );
}, 2000);
