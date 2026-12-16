import express, { type Express, type Request, type Response } from "express";
import type Student from "./types/Student.ts";
import { MongoClient } from "mongodb";
import cors from "cors";
import { connectToMongoDB } from "./lib/Mongodb.ts";
import Auth from "./lib/Auth.ts";
import ProfileController from "./controllers/ProfileController.ts";

const app: Express = express();
const port = 3000;
app.use(cors());
app.use(express.json());

//database connection
const client: MongoClient | undefined = await connectToMongoDB();
const classmates = client && (await client.db("suli").collection("classmates"));
const users = client && (await client.db("suli").collection("users"));

//Register a new user
app.post("/register", async (req, res) => {
  Auth.Register(req, res, users);
});

//Login for existing users
app.post("/login", async (req, res) => {
  Auth.Login(req, res, users);
});

app.get("/user/:username", Auth.Authorization, async (req, res) => {
  ProfileController.GetUserByName(req, res, users);
});

//Start app
app.listen(port);
