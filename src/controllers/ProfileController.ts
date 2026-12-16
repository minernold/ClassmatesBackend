import type { Collection, Document } from "mongodb";
import type { Request, Response } from "express";

export default class Auth {
  static async GetUserByName(
    req: Request,
    res: Response,
    users: Collection<Document> | undefined,
  ) {
    if (!users)
      return res
        .status(500)
        .json({ error: "Something failed on the server side." });

    const username = req.query.username?.toString();

    try {
      const userData = await users.findOne({ username: username?.toString() });
      return res.status(200).json(userData);
    } catch (error) {
      console.error(
        error instanceof Error ? error.message : "Error in ProfileController",
      );
      res.status(500).json({ error: "Failed to fetch user data" });
    }
  }
}
