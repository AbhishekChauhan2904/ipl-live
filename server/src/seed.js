import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { Team, User, Match } from "./models.js";
import { INITIAL } from "./score.js";
const T = [
  [
    "Chennai Super Kings",
    "CSK",
    "Ruturaj Gaikwad",
    "Stephen Fleming",
    "M. A. Chidambaram Stadium",
    5,
    9,
    5,
    18,
  ],
  [
    "Mumbai Indians",
    "MI",
    "Hardik Pandya",
    "Mahela Jayawardene",
    "Wankhede Stadium",
    5,
    7,
    7,
    14,
  ],
  [
    "Royal Challengers Bengaluru",
    "RCB",
    "Rajat Patidar",
    "Andy Flower",
    "M. Chinnaswamy Stadium",
    1,
    9,
    4,
    19,
  ],
  [
    "Kolkata Knight Riders",
    "KKR",
    "Ajinkya Rahane",
    "Chandrakant Pandit",
    "Eden Gardens",
    3,
    6,
    7,
    13,
  ],
  [
    "Sunrisers Hyderabad",
    "SRH",
    "Pat Cummins",
    "Daniel Vettori",
    "Rajiv Gandhi Intl. Stadium",
    1,
    6,
    7,
    13,
  ],
  [
    "Rajasthan Royals",
    "RR",
    "Sanju Samson",
    "Rahul Dravid",
    "Sawai Mansingh Stadium",
    1,
    5,
    9,
    10,
  ],
  [
    "Delhi Capitals",
    "DC",
    "Axar Patel",
    "Hemang Badani",
    "Arun Jaitley Stadium",
    0,
    7,
    6,
    15,
  ],
  [
    "Punjab Kings",
    "PBKS",
    "Shreyas Iyer",
    "Ricky Ponting",
    "PCA Stadium, Mohali",
    0,
    8,
    5,
    17,
  ],
  [
    "Gujarat Titans",
    "GT",
    "Shubman Gill",
    "Ashish Nehra",
    "Narendra Modi Stadium",
    1,
    9,
    5,
    18,
  ],
  [
    "Lucknow Super Giants",
    "LSG",
    "Rishabh Pant",
    "Justin Langer",
    "BRSABV Ekana Stadium",
    0,
    6,
    8,
    12,
  ],
];
await mongoose.connect(
  process.env.MONGO_URI || "mongodb://localhost:27017/ipl?replicaSet=rs0",
);
await Team.deleteMany({});
await Team.insertMany(
  T.map(
    ([
      name,
      short,
      captain,
      headCoach,
      homeGround,
      titles,
      wins,
      losses,
      points,
    ]) => ({
      name,
      short,
      captain,
      headCoach,
      homeGround,
      titles,
      wins,
      losses,
      points,
    }),
  ),
);
await User.updateOne(
  { username: "admin" },
  {
    username: "admin",
    password: await bcrypt.hash("admin123", 10),
    role: "admin",
  },
  { upsert: true },
);
await Match.deleteMany({});
await Match.create(INITIAL);
console.log("Seeded 10 teams, admin/admin123, and a match");
process.exit(0);
