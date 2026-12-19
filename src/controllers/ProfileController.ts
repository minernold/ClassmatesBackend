import type { Collection, Document } from "mongodb";
import type { Request, Response } from "express";
import type User from "../types/User.ts";

export default class ProfileController {
  static async GetUserByName(
    req: Request,
    res: Response,
    users: Collection<User> | undefined,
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

  static async SearchProfiles(
    req: Request,
    res: Response,
    users: Collection<User> | undefined,
  ) {
    if (!users)
      return res
        .json(500)
        .json({ error: "Something failed on the server side." });

    const q = typeof req.query.q == "string" ? req.query.q.trim() : "";
    if (q.length < 3) return res.json([]);

    const safe = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    try {
      const results = await users
        .find(
          { username: { $regex: `^${safe}`, $options: "i" } },
          {
            projection: {
              username: 1,
            },
          },
        )
        .limit(10)
        .toArray();
      res.status(200).json(results);
    } catch (error) {
      console.error(
        error instanceof Error
          ? error.message
          : "Something went wrong at searching for a profile",
      );
      res
        .status(500)
        .json({ error: "Something went wrong on the server side." });
    }
  }
}
