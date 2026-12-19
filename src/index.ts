import express, { type Express, type Request, type Response } from "express";
import type User from "./types/User.ts";
import cookieParser from "cookie-parser";
import cors from "cors";
import { Collection, MongoClient } from "mongodb";
import { connectToMongoDB } from "./lib/Mongodb.ts";
import Auth from "./controllers/Auth.ts";
import ProfileController from "./controllers/ProfileController.ts";

const app: Express = express();
const port = Number(process.env.PORT) ?? 3000;
app.use(
  cors({
    origin: String(process.env.FRONTEND_URL) || "http://127.0.0.1:5500",
    credentials: true,
  }),
);
app.use(express.json());
app.use(cookieParser());

//database connection
const client: MongoClient | undefined = await connectToMongoDB();
const users: Collection<User> | undefined = client
  ? client.db("suli").collection<User>("users")
  : undefined;

//Register a new user
app.post("/register", async (req, res) => {
  Auth.Register(req, res, users);
});

//Login for existing users
app.post("/login", async (req, res) => {
  Auth.Login(req, res, users);
});

//Search for users
app.get("/users/search", Auth.Authorization, async (req, res) => {
  await ProfileController.SearchProfiles(req, res, users);
});

//Load one user's profile
app.get("/users/:username", Auth.Authorization, async (req, res) => {
  await ProfileController.GetUserByName(req, res, users);
});

//Start app
app.listen(port);
