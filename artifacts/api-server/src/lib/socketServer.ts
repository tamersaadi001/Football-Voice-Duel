import { Server as HttpServer } from "http";
import { Server as SocketServer } from "socket.io";
import { db, roomsTable, roomPlayersTable, usersTable, playersTable, matchesTable, scoresTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

interface GamePlayer {
  userId: string;
  displayName: string;
  avatarUrl?: string | null;
  isReady: boolean;
  isHost: boolean;
  teamAssignment?: string | null;
  score: number;
  socketId: string;
}

interface GameRoom {
  code: string;
  hostUserId: string;
  gameMode: string;
  status: string;
  maxPlayers: number;
  players: Map<string, GamePlayer>;
  currentRound: number;
  totalRounds: number;
  assignedPlayers: Map<string, number>;
  questionHistory: Array<{ from: string; question: string; answer: string }>;
  currentTurnUserId?: string;
  clueHistory: Array<{ from: string; clue: string }>;
  matchId?: number;
}

const rooms = new Map<string, GameRoom>();

function getPlayerCount(room: GameRoom): number {
  return room.players.size;
}

function getAllReady(room: GameRoom): boolean {
  for (const player of room.players.values()) {
    if (!player.isReady && player.userId !== room.hostUserId) return false;
  }
  return true;
}

function getRoomPublicState(room: GameRoom) {
  return {
    code: room.code,
    hostUserId: room.hostUserId,
    gameMode: room.gameMode,
    status: room.status,
    maxPlayers: room.maxPlayers,
    currentRound: room.currentRound,
    totalRounds: room.totalRounds,
    currentTurnUserId: room.currentTurnUserId,
    players: Array.from(room.players.values()).map((p) => ({
      userId: p.userId,
      displayName: p.displayName,
      avatarUrl: p.avatarUrl,
      isReady: p.isReady,
      isHost: p.isHost,
      teamAssignment: p.teamAssignment,
      score: p.score,
    })),
  };
}

async function getRandomPlayer() {
  const [player] = await db
    .select()
    .from(playersTable)
    .orderBy(sql`RANDOM()`)
    .limit(1);
  return player;
}

export function setupSocketServer(httpServer: HttpServer) {
  const io = new SocketServer(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
      credentials: true,
    },
    path: "/socket.io",
  });

  io.on("connection", (socket) => {
    let currentRoomCode: string | null = null;
    let currentUserId: string | null = null;

    socket.on("authenticate", async (data: { userId: string; displayName: string; avatarUrl?: string }) => {
      currentUserId = data.userId;
      socket.emit("authenticated", { success: true });
    });

    socket.on("joinRoom", async (data: { roomCode: string; userId: string; displayName: string; avatarUrl?: string }) => {
      const { roomCode, userId, displayName, avatarUrl } = data;
      currentUserId = userId;
      currentRoomCode = roomCode.toUpperCase();

      let room = rooms.get(currentRoomCode);

      if (!room) {
        const [dbRoom] = await db
          .select()
          .from(roomsTable)
          .where(eq(roomsTable.code, currentRoomCode));

        if (!dbRoom) {
          socket.emit("error", { message: "Room not found" });
          return;
        }

        const dbPlayers = await db
          .select({
            userId: roomPlayersTable.userId,
            displayName: usersTable.firstName,
            avatarUrl: usersTable.profileImageUrl,
            isReady: roomPlayersTable.isReady,
            teamAssignment: roomPlayersTable.teamAssignment,
          })
          .from(roomPlayersTable)
          .leftJoin(usersTable, eq(roomPlayersTable.userId, usersTable.id))
          .where(eq(roomPlayersTable.roomId, dbRoom.id));

        room = {
          code: currentRoomCode,
          hostUserId: dbRoom.hostUserId,
          gameMode: dbRoom.gameMode,
          status: dbRoom.status,
          maxPlayers: dbRoom.maxPlayers,
          players: new Map(),
          currentRound: 0,
          totalRounds: 5,
          assignedPlayers: new Map(),
          questionHistory: [],
          clueHistory: [],
        };

        for (const p of dbPlayers) {
          room.players.set(p.userId, {
            userId: p.userId,
            displayName: p.displayName || "Player",
            avatarUrl: p.avatarUrl,
            isReady: p.isReady,
            isHost: p.userId === dbRoom.hostUserId,
            teamAssignment: p.teamAssignment,
            score: 0,
            socketId: p.userId === userId ? socket.id : "",
          });
        }

        rooms.set(currentRoomCode, room);
      }

      if (!room.players.has(userId)) {
        if (room.players.size >= room.maxPlayers) {
          socket.emit("error", { message: "Room is full" });
          return;
        }
        room.players.set(userId, {
          userId,
          displayName,
          avatarUrl,
          isReady: false,
          isHost: userId === room.hostUserId,
          teamAssignment: null,
          score: 0,
          socketId: socket.id,
        });
      } else {
        const player = room.players.get(userId)!;
        player.socketId = socket.id;
        player.displayName = displayName;
        player.avatarUrl = avatarUrl;
      }

      socket.join(currentRoomCode);
      io.to(currentRoomCode).emit("roomUpdated", getRoomPublicState(room));
      io.to(currentRoomCode).emit("playerJoined", { userId, displayName });
    });

    socket.on("leaveRoom", () => {
      if (!currentRoomCode || !currentUserId) return;
      const room = rooms.get(currentRoomCode);
      if (!room) return;

      room.players.delete(currentUserId);
      socket.leave(currentRoomCode);

      if (room.players.size === 0) {
        rooms.delete(currentRoomCode);
      } else {
        if (room.hostUserId === currentUserId) {
          const nextPlayer = Array.from(room.players.values())[0];
          room.hostUserId = nextPlayer.userId;
          nextPlayer.isHost = true;
        }
        io.to(currentRoomCode).emit("playerLeft", { userId: currentUserId });
        io.to(currentRoomCode).emit("roomUpdated", getRoomPublicState(room));
      }
    });

    socket.on("playerReady", () => {
      if (!currentRoomCode || !currentUserId) return;
      const room = rooms.get(currentRoomCode);
      if (!room) return;

      const player = room.players.get(currentUserId);
      if (player) {
        player.isReady = true;
      }

      io.to(currentRoomCode).emit("roomUpdated", getRoomPublicState(room));

      if (getAllReady(room) && room.players.size >= 2) {
        io.to(currentRoomCode).emit("allPlayersReady", {});
      }
    });

    socket.on("playerUnready", () => {
      if (!currentRoomCode || !currentUserId) return;
      const room = rooms.get(currentRoomCode);
      if (!room) return;

      const player = room.players.get(currentUserId);
      if (player) {
        player.isReady = false;
      }

      io.to(currentRoomCode).emit("roomUpdated", getRoomPublicState(room));
    });

    socket.on("startGame", async () => {
      if (!currentRoomCode || !currentUserId) return;
      const room = rooms.get(currentRoomCode);
      if (!room || room.hostUserId !== currentUserId) return;

      if (room.players.size < 2) {
        socket.emit("error", { message: "Need at least 2 players" });
        return;
      }

      room.status = "playing";
      room.currentRound = 1;
      room.questionHistory = [];
      room.clueHistory = [];
      room.assignedPlayers = new Map();

      for (const player of room.players.values()) {
        player.score = 0;
      }

      const playerIds = Array.from(room.players.keys());

      if (room.gameMode === "guess_who") {
        for (const playerId of playerIds) {
          const randomPlayer = await getRandomPlayer();
          if (randomPlayer) {
            room.assignedPlayers.set(playerId, randomPlayer.id);
          }
        }

        const firstPlayer = playerIds[0];
        room.currentTurnUserId = firstPlayer;

        for (const [userId, player] of room.players.entries()) {
          const assignedPlayerId = room.assignedPlayers.get(userId);
          const assignedPlayer = assignedPlayerId
            ? await db.select().from(playersTable).where(eq(playersTable.id, assignedPlayerId)).limit(1).then(r => r[0])
            : null;

          const otherAssignments: Record<string, unknown> = {};
          for (const [otherUserId, otherPlayerId] of room.assignedPlayers.entries()) {
            if (otherUserId !== userId) {
              const p = await db.select().from(playersTable).where(eq(playersTable.id, otherPlayerId)).limit(1).then(r => r[0]);
              if (p) otherAssignments[otherUserId] = p;
            }
          }

          const targetSocket = io.sockets.sockets.get(player.socketId);
          if (targetSocket) {
            targetSocket.emit("gameStarted", {
              gameMode: room.gameMode,
              round: 1,
              totalRounds: room.totalRounds,
              yourAssignedPlayer: null,
              otherPlayersCards: otherAssignments,
              currentTurnUserId: room.currentTurnUserId,
            });
          }
        }
      } else if (room.gameMode === "password") {
        const teams = { A: [] as string[], B: [] as string[] };
        playerIds.forEach((pid, idx) => {
          if (idx % 2 === 0) teams.A.push(pid);
          else teams.B.push(pid);
        });

        for (const pid of teams.A) {
          room.players.get(pid)!.teamAssignment = "A";
        }
        for (const pid of teams.B) {
          room.players.get(pid)!.teamAssignment = "B";
        }

        const playerACard = await getRandomPlayer();
        const playerBCard = await getRandomPlayer();

        if (playerACard) room.assignedPlayers.set("A", playerACard.id);
        if (playerBCard) room.assignedPlayers.set("B", playerBCard.id);

        const clueGiverA = teams.A[0];
        const clueGiverB = teams.B[0];
        room.currentTurnUserId = clueGiverA;

        for (const [userId, player] of room.players.entries()) {
          const team = player.teamAssignment;
          const isClueGiver = userId === clueGiverA || userId === clueGiverB;
          const teamCard = team === "A" ? playerACard : playerBCard;

          const targetSocket = io.sockets.sockets.get(player.socketId);
          if (targetSocket) {
            targetSocket.emit("gameStarted", {
              gameMode: room.gameMode,
              round: 1,
              totalRounds: room.totalRounds,
              yourTeam: team,
              isClueGiver,
              yourCard: isClueGiver ? teamCard : null,
              currentTurnUserId: room.currentTurnUserId,
              clueGiverA,
              clueGiverB,
            });
          }
        }
      }

      io.to(currentRoomCode).emit("roomUpdated", getRoomPublicState(room));
    });

    socket.on("submitQuestion", (data: { question: string }) => {
      if (!currentRoomCode || !currentUserId) return;
      const room = rooms.get(currentRoomCode);
      if (!room || room.currentTurnUserId !== currentUserId) {
        socket.emit("error", { message: "Not your turn" });
        return;
      }

      io.to(currentRoomCode).emit("questionAsked", {
        fromUserId: currentUserId,
        question: data.question,
      });
    });

    socket.on("submitAnswer", (data: { question: string; answer: string }) => {
      if (!currentRoomCode || !currentUserId) return;
      const room = rooms.get(currentRoomCode);
      if (!room) return;

      const validAnswers = ["yes", "no", "maybe"];
      if (!validAnswers.includes(data.answer.toLowerCase())) {
        socket.emit("error", { message: "Answer must be yes, no, or maybe" });
        return;
      }

      room.questionHistory.push({
        from: currentUserId,
        question: data.question,
        answer: data.answer,
      });

      const playerIds = Array.from(room.players.keys());
      const currentIdx = playerIds.indexOf(room.currentTurnUserId!);
      const nextIdx = (currentIdx + 1) % playerIds.length;
      room.currentTurnUserId = playerIds[nextIdx];

      io.to(currentRoomCode).emit("answerGiven", {
        fromUserId: currentUserId,
        question: data.question,
        answer: data.answer,
        nextTurnUserId: room.currentTurnUserId,
        questionHistory: room.questionHistory,
      });
    });

    socket.on("submitGuess", async (data: { guessedPlayerName: string }) => {
      if (!currentRoomCode || !currentUserId) return;
      const room = rooms.get(currentRoomCode);
      if (!room) return;

      const assignedPlayerId = room.assignedPlayers.get(currentUserId);
      if (!assignedPlayerId) return;

      const [assignedPlayer] = await db
        .select()
        .from(playersTable)
        .where(eq(playersTable.id, assignedPlayerId));

      const isCorrect =
        assignedPlayer &&
        assignedPlayer.name.toLowerCase() === data.guessedPlayerName.toLowerCase();

      const player = room.players.get(currentUserId);
      if (player && isCorrect) {
        const questionsAsked = room.questionHistory.filter((q) => q.from !== currentUserId).length;
        const points = Math.max(10, 100 - questionsAsked * 5);
        player.score += points;
      }

      io.to(currentRoomCode).emit("guessResult", {
        fromUserId: currentUserId,
        guessedName: data.guessedPlayerName,
        isCorrect,
        correctAnswer: isCorrect ? assignedPlayer.name : null,
        revealedPlayer: isCorrect ? assignedPlayer : null,
        scores: Array.from(room.players.values()).map((p) => ({
          userId: p.userId,
          score: p.score,
        })),
      });

      const allGuessed = Array.from(room.assignedPlayers.keys()).every((uid) => {
        const p = room.players.get(uid);
        return p && p.score > 0;
      });

      if (allGuessed || room.currentRound >= room.totalRounds) {
        const finalScores = Array.from(room.players.values())
          .sort((a, b) => b.score - a.score)
          .map((p) => ({
            userId: p.userId,
            displayName: p.displayName,
            score: p.score,
          }));

        io.to(currentRoomCode).emit("gameEnded", {
          finalScores,
          winner: finalScores[0],
        });

        room.status = "finished";
      }
    });

    socket.on("sendClue", (data: { clue: string }) => {
      if (!currentRoomCode || !currentUserId) return;
      const room = rooms.get(currentRoomCode);
      if (!room || room.currentTurnUserId !== currentUserId) {
        socket.emit("error", { message: "Not your turn to give a clue" });
        return;
      }

      if (data.clue.trim().includes(" ")) {
        socket.emit("error", { message: "Clue must be a single word" });
        return;
      }

      room.clueHistory.push({ from: currentUserId, clue: data.clue.trim() });

      const player = room.players.get(currentUserId);
      const team = player?.teamAssignment;

      io.to(currentRoomCode).emit("clueGiven", {
        fromUserId: currentUserId,
        team,
        clue: data.clue.trim(),
        clueHistory: room.clueHistory,
      });
    });

    socket.on("sendGuessPassword", async (data: { guessedPlayerName: string }) => {
      if (!currentRoomCode || !currentUserId) return;
      const room = rooms.get(currentRoomCode);
      if (!room) return;

      const player = room.players.get(currentUserId);
      const team = player?.teamAssignment;
      const assignedPlayerId = room.assignedPlayers.get(team || "A");

      if (!assignedPlayerId) return;

      const [assignedPlayer] = await db
        .select()
        .from(playersTable)
        .where(eq(playersTable.id, assignedPlayerId));

      const isCorrect =
        assignedPlayer &&
        assignedPlayer.name.toLowerCase() === data.guessedPlayerName.toLowerCase();

      if (isCorrect && player) {
        player.score += 50;
        for (const p of room.players.values()) {
          if (p.teamAssignment === team && p.userId !== currentUserId) {
            p.score += 50;
          }
        }
      }

      io.to(currentRoomCode).emit("guessResult", {
        fromUserId: currentUserId,
        team,
        guessedName: data.guessedPlayerName,
        isCorrect,
        correctAnswer: isCorrect ? assignedPlayer.name : null,
        scores: Array.from(room.players.values()).map((p) => ({
          userId: p.userId,
          score: p.score,
        })),
      });

      if (isCorrect) {
        io.to(currentRoomCode).emit("roundEnded", {
          winner: team,
          assignedPlayer,
          scores: Array.from(room.players.values())
            .sort((a, b) => b.score - a.score)
            .map((p) => ({ userId: p.userId, displayName: p.displayName, score: p.score })),
        });

        if (room.currentRound >= room.totalRounds) {
          const finalScores = Array.from(room.players.values())
            .sort((a, b) => b.score - a.score)
            .map((p) => ({
              userId: p.userId,
              displayName: p.displayName,
              score: p.score,
            }));

          io.to(currentRoomCode).emit("gameEnded", {
            finalScores,
            winner: finalScores[0],
          });
          room.status = "finished";
        }
      }
    });

    socket.on("webrtc-offer", (data: { targetUserId: string; offer: RTCSessionDescriptionInit }) => {
      if (!currentRoomCode || !currentUserId) return;
      const room = rooms.get(currentRoomCode);
      if (!room) return;

      const targetPlayer = room.players.get(data.targetUserId);
      if (targetPlayer) {
        io.to(targetPlayer.socketId).emit("webrtc-offer", {
          fromUserId: currentUserId,
          offer: data.offer,
        });
      }
    });

    socket.on("webrtc-answer", (data: { targetUserId: string; answer: RTCSessionDescriptionInit }) => {
      if (!currentRoomCode || !currentUserId) return;
      const room = rooms.get(currentRoomCode);
      if (!room) return;

      const targetPlayer = room.players.get(data.targetUserId);
      if (targetPlayer) {
        io.to(targetPlayer.socketId).emit("webrtc-answer", {
          fromUserId: currentUserId,
          answer: data.answer,
        });
      }
    });

    socket.on("webrtc-ice-candidate", (data: { targetUserId: string; candidate: RTCIceCandidateInit }) => {
      if (!currentRoomCode || !currentUserId) return;
      const room = rooms.get(currentRoomCode);
      if (!room) return;

      const targetPlayer = room.players.get(data.targetUserId);
      if (targetPlayer) {
        io.to(targetPlayer.socketId).emit("webrtc-ice-candidate", {
          fromUserId: currentUserId,
          candidate: data.candidate,
        });
      }
    });

    socket.on("disconnect", () => {
      if (!currentRoomCode || !currentUserId) return;
      const room = rooms.get(currentRoomCode);
      if (!room) return;

      const player = room.players.get(currentUserId);
      if (player) {
        io.to(currentRoomCode).emit("playerLeft", { userId: currentUserId });
      }

      room.players.delete(currentUserId);

      if (room.players.size === 0) {
        rooms.delete(currentRoomCode);
      } else if (room.hostUserId === currentUserId) {
        const nextPlayer = Array.from(room.players.values())[0];
        room.hostUserId = nextPlayer.userId;
        nextPlayer.isHost = true;
        io.to(currentRoomCode).emit("roomUpdated", getRoomPublicState(room));
      } else {
        io.to(currentRoomCode).emit("roomUpdated", getRoomPublicState(room));
      }
    });
  });

  return io;
}
