import type { Request, Response, NextFunction } from "express";
import type { Collection, Document } from "mongodb";
import bcrypt from "bcrypt";

export default class Auth {
  private static SaltRounds: number = 12;

  static Authorization(req: Request, res: Response, next: NextFunction) {
    const secret = process.env.SECRET_KEY;
    if (!secret || req.headers["password"] == secret) {
      next();
    } else {
      res.status(401).json({ error: "Incorrect password!" });
    }
  }

  static async Register(
    req: Request,
    res: Response,
    users: Collection<Document> | undefined,
  ) {
    try {
      const email: string = req.body.email;
      if (!email.includes("@") || !email.includes("."))
        throw new Error("Incorrect email!");
      if ((await users?.findOne({ email: email })) != undefined)
        throw new Error("This email is already registered!");

      const password = await Auth.PasswordHashing(req.body.password);
      await users?.insertOne({ email: email, password: password });
      res.json(201);
    } catch (error) {
      console.error(error);
      res.status(500).json({
        error:
          error instanceof Error ? error.message : "Something broke try again!",
      });
    }
  }

  static async PasswordHashing(password: string): Promise<string> {
    const hashed = await bcrypt.hash(password, Auth.SaltRounds);
    return hashed;
  }
}
