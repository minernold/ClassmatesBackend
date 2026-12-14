import express, { type Express, type Request, type Response } from "express";
import type Student from "./types/Student.ts";
import { MongoClient } from "mongodb";
import cors from "cors";
import { connectToMongoDB } from "./lib/Mongodb.ts";
import Auth from "./lib/Auth.ts";

const app: Express = express();
const port = 3000;
app.use(cors());
app.use(express.json());

//database connection
const client: MongoClient | undefined = await connectToMongoDB();
const classmates = client && (await client.db("suli").collection("classmates"));
const users = client && (await client.db("suli").collection("users"));

//Send classmates from database on /classmates request with auth
app.get("/classmates", Auth.Authorization, async (request, response) => {
  const data = await classmates?.find().toArray();
  response.send(data);
});

//Set new record for database (if it didnt exist before) with auth
app.post(
  "/addstudent",
  Auth.Authorization,
  async (req: Request, res: Response) => {
    let data;

    try {
      data = req.body;
      if ((await classmates?.findOne(data)) != undefined) return;
      const result = await classmates?.insertOne(data);
      res.status(201).json({ _id: result?.insertedId, ...data });
    } catch (error) {
      console.error(error);
      res.status(500).json({
        error:
          error instanceof Error ? error.message : "Failed to upload student",
      });
    }
  },
);

//Register a new user
app.post("/register", async (req, res) => {
  Auth.Register(req, res, users);
});

//Login for existing users
app.post("/login", async (req, res) => {
  Auth.Login(req, res, users);
});

//Start app
app.listen(port);
