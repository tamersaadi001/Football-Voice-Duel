import { Router, type IRouter } from "express";
import { db, matchesTable, roomsTable, roomPlayersTable, scoresTable } from "@workspace/db";
import { eq, desc, sql } from "drizzle-orm";
import {
  StartMatchBody,
  GetMatchHistoryQueryParams,
  GetMatchHistoryResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/matches", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const body = StartMatchBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const [room] = await db
    .select()
    .from(roomsTable)
    .where(eq(roomsTable.code, body.data.roomCode.toUpperCase()));

  if (!room) {
    res.status(404).json({ error: "Room not found" });
    return;
  }

  if (room.hostUserId !== req.user.id) {
    res.status(403).json({ error: "Only the host can start the match" });
    return;
  }

  const players = await db
    .select()
    .from(roomPlayersTable)
    .where(eq(roomPlayersTable.roomId, room.id));

  const notReady = players.filter((p) => !p.isReady && p.userId !== room.hostUserId);
  if (notReady.length > 0) {
    res.status(400).json({ error: "Not all players are ready" });
    return;
  }

  const [match] = await db
    .insert(matchesTable)
    .values({
      roomId: room.id,
      gameMode: room.gameMode,
      startedAt: new Date(),
    })
    .returning();

  await db.update(roomsTable).set({ status: "playing" }).where(eq(roomsTable.id, room.id));

  for (const player of players) {
    await db.insert(scoresTable).values({
      matchId: match.id,
      userId: player.userId,
      points: 0,
      correctGuesses: 0,
    });
  }

  res.status(201).json({
    id: match.id,
    roomId: room.id,
    roomCode: room.code,
    startedAt: match.startedAt.toISOString(),
    status: "playing",
  });
});

router.get("/matches/history", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const query = GetMatchHistoryQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const { page, limit } = query.data;
  const offset = ((page ?? 1) - 1) * (limit ?? 10);
  const userId = req.user.id;

  const [matches, countResult] = await Promise.all([
    db
      .select({
        id: matchesTable.id,
        roomCode: roomsTable.code,
        gameMode: matchesTable.gameMode,
        startedAt: matchesTable.startedAt,
        endedAt: matchesTable.endedAt,
        winnerTeam: matchesTable.winnerTeam,
        myScore: scoresTable.points,
      })
      .from(matchesTable)
      .leftJoin(roomsTable, eq(matchesTable.roomId, roomsTable.id))
      .leftJoin(
        scoresTable,
        eq(scoresTable.matchId, matchesTable.id)
      )
      .where(eq(scoresTable.userId, userId))
      .orderBy(desc(matchesTable.startedAt))
      .limit(limit ?? 10)
      .offset(offset),
    db
      .select({ count: sql<number>`count(*)` })
      .from(matchesTable)
      .leftJoin(scoresTable, eq(scoresTable.matchId, matchesTable.id))
      .where(eq(scoresTable.userId, userId)),
  ]);

  res.json(
    GetMatchHistoryResponse.parse({
      matches: matches.map((m) => ({
        id: m.id,
        roomCode: m.roomCode ?? "",
        gameMode: m.gameMode,
        startedAt: m.startedAt.toISOString(),
        endedAt: m.endedAt?.toISOString() ?? null,
        winnerTeam: m.winnerTeam,
        myScore: m.myScore ?? 0,
        totalRounds: 0,
      })),
      total: Number(countResult[0]?.count ?? 0),
      page: page ?? 1,
      limit: limit ?? 10,
    })
  );
});

export default router;
