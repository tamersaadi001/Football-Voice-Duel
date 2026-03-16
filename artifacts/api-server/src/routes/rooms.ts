import { Router, type IRouter } from "express";
import { db, roomsTable, roomPlayersTable, usersTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import {
  CreateRoomBody,
  JoinRoomBody,
  GetRoomParams,
  CloseRoomParams,
  UpdateRoomSettingsParams,
  UpdateRoomSettingsBody,
  JoinRoomResponse,
  GetRoomResponse,
  CloseRoomResponse,
  UpdateRoomSettingsResponse,
} from "@workspace/api-zod";
import { randomBytes } from "crypto";

const router: IRouter = Router();

function generateRoomCode(): string {
  return randomBytes(3).toString("hex").toUpperCase();
}

async function getRoomWithPlayers(roomId: number) {
  const room = await db.select().from(roomsTable).where(eq(roomsTable.id, roomId)).limit(1);
  if (!room[0]) return null;

  const players = await db
    .select({
      userId: roomPlayersTable.userId,
      displayName: usersTable.firstName,
      avatarUrl: usersTable.profileImageUrl,
      isReady: roomPlayersTable.isReady,
      teamAssignment: roomPlayersTable.teamAssignment,
    })
    .from(roomPlayersTable)
    .leftJoin(usersTable, eq(roomPlayersTable.userId, usersTable.id))
    .where(eq(roomPlayersTable.roomId, roomId));

  return {
    ...room[0],
    players: players.map((p) => ({
      userId: p.userId,
      displayName: p.displayName || "Unknown",
      avatarUrl: p.avatarUrl,
      isReady: p.isReady,
      isHost: p.userId === room[0].hostUserId,
      teamAssignment: p.teamAssignment,
    })),
  };
}

router.post("/rooms", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const body = CreateRoomBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const code = generateRoomCode();
  const userId = req.user.id;

  const [room] = await db
    .insert(roomsTable)
    .values({
      code,
      hostUserId: userId,
      gameMode: body.data.gameMode,
      maxPlayers: body.data.maxPlayers,
      status: "waiting",
    })
    .returning();

  await db.insert(roomPlayersTable).values({
    roomId: room.id,
    userId,
    isReady: false,
  });

  const roomWithPlayers = await getRoomWithPlayers(room.id);
  res.status(201).json(JoinRoomResponse.parse(roomWithPlayers));
});

router.post("/rooms/join", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const body = JoinRoomBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const [room] = await db
    .select()
    .from(roomsTable)
    .where(eq(roomsTable.code, body.data.code.toUpperCase()));

  if (!room) {
    res.status(404).json({ error: "Room not found" });
    return;
  }

  if (room.status !== "waiting") {
    res.status(400).json({ error: "Room is not available to join" });
    return;
  }

  const existingPlayers = await db
    .select()
    .from(roomPlayersTable)
    .where(eq(roomPlayersTable.roomId, room.id));

  if (existingPlayers.length >= room.maxPlayers) {
    res.status(400).json({ error: "Room is full" });
    return;
  }

  const alreadyJoined = existingPlayers.find((p) => p.userId === req.user.id);
  if (!alreadyJoined) {
    await db.insert(roomPlayersTable).values({
      roomId: room.id,
      userId: req.user.id,
      isReady: false,
    });
  }

  const roomWithPlayers = await getRoomWithPlayers(room.id);
  res.json(JoinRoomResponse.parse(roomWithPlayers));
});

router.get("/rooms/:code", async (req, res): Promise<void> => {
  const params = GetRoomParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [room] = await db
    .select()
    .from(roomsTable)
    .where(eq(roomsTable.code, params.data.code.toUpperCase()));

  if (!room) {
    res.status(404).json({ error: "Room not found" });
    return;
  }

  const roomWithPlayers = await getRoomWithPlayers(room.id);
  res.json(GetRoomResponse.parse(roomWithPlayers));
});

router.patch("/rooms/:code/settings", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const params = UpdateRoomSettingsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const body = UpdateRoomSettingsBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const [room] = await db
    .select()
    .from(roomsTable)
    .where(eq(roomsTable.code, params.data.code.toUpperCase()));

  if (!room) {
    res.status(404).json({ error: "Room not found" });
    return;
  }

  if (room.hostUserId !== req.user.id) {
    res.status(403).json({ error: "Only the host can update settings" });
    return;
  }

  const updates: Partial<typeof room> = {};
  if (body.data.gameMode) updates.gameMode = body.data.gameMode;
  if (body.data.maxPlayers) updates.maxPlayers = body.data.maxPlayers;

  await db.update(roomsTable).set(updates).where(eq(roomsTable.id, room.id));

  const roomWithPlayers = await getRoomWithPlayers(room.id);
  res.json(UpdateRoomSettingsResponse.parse(roomWithPlayers));
});

router.delete("/rooms/:code", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const params = CloseRoomParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [room] = await db
    .select()
    .from(roomsTable)
    .where(eq(roomsTable.code, params.data.code.toUpperCase()));

  if (!room) {
    res.status(404).json({ error: "Room not found" });
    return;
  }

  if (room.hostUserId !== req.user.id) {
    res.status(403).json({ error: "Only the host can close the room" });
    return;
  }

  await db.update(roomsTable).set({ status: "finished" }).where(eq(roomsTable.id, room.id));

  res.json(CloseRoomResponse.parse({ success: true }));
});

export default router;
