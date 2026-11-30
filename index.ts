import express, { type Express, type Request, type Response } from "express";
import cors from "cors";

const app: Express = express();

app.use(cors());

const students = [{ name: "Kocsis", age: 18 }];

app.get("/", (response: Response) => {
  response.send("Hello");
});

app.get("/classmates", (request: Request, response: Response) => {
  response.send(JSON.stringify(students));
});

app.listen(3000, (req) => {
  console.log(req);
});
