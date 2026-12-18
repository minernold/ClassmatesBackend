import { type Request, type Response, type NextFunction, json } from "express";
import type { Collection, Document } from "mongodb";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

export default class Auth {
  private static SaltRounds: number = 12;
  private static readonly secretKey = process.env.SECRET_KEY;

  //Verify JWT token provided
  static Authorization(req: Request, res: Response, next: NextFunction) {
    if (!Auth.secretKey)
      return res.status(500).json({ error: "Incorrect server configuration" });

    try {
      const token = req.cookies.token;
      console.log(token);
      if (!token) return res.status(401).json({ error: "Unauthorized" });
      res.locals.user = jwt.verify(token, Auth.secretKey, {
        algorithms: ["HS256"],
        ignoreExpiration: false,
      });
    } catch {
      return res.status(401).json({ error: "Unauthorized" });
    }

    next();
  }

  static async Login(
    req: Request,
    res: Response,
    users: Collection<Document> | undefined,
  ) {
    if (!Auth.secretKey || !users)
      return res.status(500).json({ error: "Incorrect server configuration" });

    try {
      const { email, password } = req.body ?? {};
      if (typeof email != "string" || typeof password != "string") {
        return res
          .status(400)
          .json({ error: "Email and password are required" });
      }

      const user = await users?.findOne({ email });
      if (!user || !(await bcrypt.compare(password, user.password)))
        return res
          .status(401)
          .json({ error: "Unauthorized, email or password doesn't exist!" });

      const token: string | Error = Auth.CreateJWTToken(
        user._id.toString() ?? "",
      );
      if (!token || token instanceof Error)
        return res
          .status(401)
          .json({ error: "Server failed to create token, try to login again" });

      res
        .cookie("token", token, { httpOnly: true, sameSite: "lax" })
        .status(200)
        .json({ ok: true });
      return;
    } catch (error) {
      //Error handling
      console.error(
        error instanceof Error ? error.message : "Something went wrong!",
      );
      return res
        .status(500)
        .json({ error: "Something went wrong please try again!" });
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

  static CreateJWTToken(userId: string) {
    if (typeof userId != "string" || !Auth.secretKey)
      return new Error("UserId is not a string");
    const token: string = jwt.sign({ userId: userId }, Auth.secretKey, {
      expiresIn: "1d",
      algorithm: "HS256",
    });
    return token;
  }
}
