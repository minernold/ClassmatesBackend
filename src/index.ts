import express, { type Express, type Request, type Response } from "express";
import type Student from "./types/Student.ts";
import { MongoClient } from "mongodb";
import cors from "cors";
import { connectToMongoDB } from "./lib/Mongodb.ts";

const app: Express = express();
const port = 3000;
app.use(cors());
app.use(express.json());

const client: MongoClient | undefined = await connectToMongoDB();
const classmates = client && (await client.db("suli").collection("classmates"));

app.get("/classmates", async (request, response) => {
  const data = await classmates?.find().toArray();
  response.send(data);
});

app.post("/addstudent", async (req: Request, res: Response) => {
  let data;
  try {
    data = req.body;
    const result = await classmates?.insertOne(data);
    res.status(201).json({ _id: result?.insertedId, ...data });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error:
        error instanceof Error ? error.message : "Failed to upload student",
    });
  }
});

app.listen(port);
