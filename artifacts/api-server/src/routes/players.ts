import { Router, type IRouter } from "express";
import { db, playersTable, teamsTable, leaguesTable } from "@workspace/db";
import { eq, ilike, and, sql } from "drizzle-orm";
import {
  ListPlayersQueryParams,
  GetPlayerParams,
  ListPlayersResponse,
  GetPlayerResponse,
  GetRandomPlayerResponse,
  ListTeamsResponse,
  ListLeaguesResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/players", async (req, res): Promise<void> => {
  const query = ListPlayersQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const { page, limit, search, teamId, leagueId, position } = query.data;
  const offset = ((page ?? 1) - 1) * (limit ?? 20);

  const conditions = [];
  if (search) conditions.push(ilike(playersTable.name, `%${search}%`));
  if (teamId) conditions.push(eq(playersTable.teamId, teamId));
  if (leagueId) conditions.push(eq(playersTable.leagueId, leagueId));
  if (position) conditions.push(eq(playersTable.position, position));

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const [players, countResult] = await Promise.all([
    db
      .select({
        id: playersTable.id,
        name: playersTable.name,
        teamId: playersTable.teamId,
        teamName: teamsTable.name,
        leagueId: playersTable.leagueId,
        leagueName: leaguesTable.name,
        nationality: playersTable.nationality,
        position: playersTable.position,
        rating: playersTable.rating,
        playerNumber: playersTable.playerNumber,
        imageUrl: playersTable.imageUrl,
        age: playersTable.age,
      })
      .from(playersTable)
      .leftJoin(teamsTable, eq(playersTable.teamId, teamsTable.id))
      .leftJoin(leaguesTable, eq(playersTable.leagueId, leaguesTable.id))
      .where(whereClause)
      .limit(limit ?? 20)
      .offset(offset),
    db
      .select({ count: sql<number>`count(*)` })
      .from(playersTable)
      .where(whereClause),
  ]);

  res.json(
    ListPlayersResponse.parse({
      players,
      total: Number(countResult[0]?.count ?? 0),
      page: page ?? 1,
      limit: limit ?? 20,
    })
  );
});

router.get("/players/random", async (_req, res): Promise<void> => {
  const [player] = await db
    .select({
      id: playersTable.id,
      name: playersTable.name,
      teamId: playersTable.teamId,
      teamName: teamsTable.name,
      leagueId: playersTable.leagueId,
      leagueName: leaguesTable.name,
      nationality: playersTable.nationality,
      position: playersTable.position,
      rating: playersTable.rating,
      playerNumber: playersTable.playerNumber,
      imageUrl: playersTable.imageUrl,
      age: playersTable.age,
    })
    .from(playersTable)
    .leftJoin(teamsTable, eq(playersTable.teamId, teamsTable.id))
    .leftJoin(leaguesTable, eq(playersTable.leagueId, leaguesTable.id))
    .orderBy(sql`RANDOM()`)
    .limit(1);

  if (!player) {
    res.status(404).json({ error: "No players found" });
    return;
  }

  res.json(GetRandomPlayerResponse.parse(player));
});

router.get("/players/:id", async (req, res): Promise<void> => {
  const params = GetPlayerParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [player] = await db
    .select({
      id: playersTable.id,
      name: playersTable.name,
      teamId: playersTable.teamId,
      teamName: teamsTable.name,
      leagueId: playersTable.leagueId,
      leagueName: leaguesTable.name,
      nationality: playersTable.nationality,
      position: playersTable.position,
      rating: playersTable.rating,
      playerNumber: playersTable.playerNumber,
      imageUrl: playersTable.imageUrl,
      age: playersTable.age,
    })
    .from(playersTable)
    .leftJoin(teamsTable, eq(playersTable.teamId, teamsTable.id))
    .leftJoin(leaguesTable, eq(playersTable.leagueId, leaguesTable.id))
    .where(eq(playersTable.id, params.data.id));

  if (!player) {
    res.status(404).json({ error: "Player not found" });
    return;
  }

  res.json(GetPlayerResponse.parse(player));
});

router.get("/teams", async (_req, res): Promise<void> => {
  const teams = await db.select().from(teamsTable).orderBy(teamsTable.name);
  res.json(ListTeamsResponse.parse({ teams }));
});

router.get("/leagues", async (_req, res): Promise<void> => {
  const leagues = await db.select().from(leaguesTable).orderBy(leaguesTable.name);
  res.json(ListLeaguesResponse.parse({ leagues }));
});

export default router;
