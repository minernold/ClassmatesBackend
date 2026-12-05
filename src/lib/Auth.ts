import type { Request, Response, NextFunction } from "express";

export default class Auth {
  static Authorization(req: Request, res: Response, next: NextFunction) {
    const secret = process.env.SECRET_KEY;
    if (!secret || req.headers["password"] == secret) {
      next();
    } else {
      res.status(401).json({ error: "Incorrect password!" });
    }
  }
}
