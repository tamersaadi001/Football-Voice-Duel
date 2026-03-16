import { Router, type IRouter } from "express";
import { db, usersTable, matchesTable, scoresTable, roomsTable } from "@workspace/db";
import { eq, count, avg, sum, sql } from "drizzle-orm";
import {
  UpdateProfileBody,
  GetProfileResponse,
  UpdateProfileResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/profile", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const userId = req.user.id;

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  const [stats] = await db
    .select({
      totalGames: count(scoresTable.id),
      totalScore: sum(scoresTable.points),
      totalCorrectGuesses: sum(scoresTable.correctGuesses),
    })
    .from(scoresTable)
    .where(eq(scoresTable.userId, userId));

  const totalGames = Number(stats?.totalGames ?? 0);
  const totalScore = Number(stats?.totalScore ?? 0);
  const totalCorrectGuesses = Number(stats?.totalCorrectGuesses ?? 0);
  const averageScore = totalGames > 0 ? totalScore / totalGames : 0;

  res.json(
    GetProfileResponse.parse({
      id: user.id,
      displayName: user.firstName || "Player",
      email: user.email,
      avatarUrl: user.profileImageUrl,
      totalGames,
      totalWins: 0,
      winRate: 0,
      averageScore,
      totalCorrectGuesses,
      createdAt: user.createdAt.toISOString(),
    })
  );
});

router.patch("/profile", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const body = UpdateProfileBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const userId = req.user.id;

  if (body.data.displayName) {
    await db
      .update(usersTable)
      .set({ firstName: body.data.displayName })
      .where(eq(usersTable.id, userId));
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));

  res.json(
    UpdateProfileResponse.parse({
      id: user.id,
      displayName: user.firstName || "Player",
      email: user.email,
      avatarUrl: user.profileImageUrl,
      totalGames: 0,
      totalWins: 0,
      winRate: 0,
      averageScore: 0,
      totalCorrectGuesses: 0,
      createdAt: user.createdAt.toISOString(),
    })
  );
});

export default router;
