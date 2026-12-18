import type { Collection, Document } from "mongodb";
import type { Request, Response } from "express";

export default class ProfileController {
  static async GetUserByName(
    req: Request,
    res: Response,
    users: Collection<Document> | undefined,
  ): Promise<void> {
    if (!users) {
      res.status(500).json({ error: "Something failed on the server side." });
      return;
    }

    const { username } = req.params;
    if (!username) {
      res.status(400).json({ error: "Bad request" });
      return;
    }

    try {
      const userData = await users.findOne({ username });

      if (!userData) {
        res.status(404).json({ error: "User doesn't exist" });
        return;
      }

      res.status(200).json(userData.username);
    } catch (error) {
      console.error(
        error instanceof Error ? error.message : "Error in ProfileController",
      );
      res.status(500).json({ error: "Failed to fetch user data" });
    }
  }
}
