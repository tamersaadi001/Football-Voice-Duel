import { useEffect, useRef, useState, useCallback } from "react";
import { io, Socket } from "socket.io-client";
import { RoomResponse, Player } from "@workspace/api-client-react";

export type GameState = {
  room: RoomResponse | null;
  status: "disconnected" | "connected" | "lobby" | "playing" | "finished";
  currentTurnUserId: string | null;
  assignedPlayer: Player | null;
  questions: { question: string; answer: string | null; askedBy: string }[];
  clues: { clue: string; team: string }[];
  scores: Record<string, number>;
  timeLeft: number;
  roundNumber: number;
};

const initialState: GameState = {
  room: null,
  status: "disconnected",
  currentTurnUserId: null,
  assignedPlayer: null,
  questions: [],
  clues: [],
  scores: {},
  timeLeft: 0,
  roundNumber: 1,
};

export function useGameSocket() {
  const socketRef = useRef<Socket | null>(null);
  const [gameState, setGameState] = useState<GameState>(initialState);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // In production, this proxies through the same domain
    const socket = io(window.location.origin, {
      path: "/socket.io",
      withCredentials: true,
      transports: ["websocket", "polling"],
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      setGameState((prev) => ({ ...prev, status: "connected" }));
      setError(null);
    });

    socket.on("disconnect", () => {
      setGameState((prev) => ({ ...prev, status: "disconnected" }));
    });

    socket.on("error", (msg: string) => {
      setError(msg);
    });

    socket.on("roomUpdated", (room: RoomResponse) => {
      setGameState((prev) => ({
        ...prev,
        room,
        status: room.status === "waiting" ? "lobby" : room.status === "playing" ? "playing" : "finished",
      }));
    });

    socket.on("gameStarted", (data: { round: number; activeUserId: string; timer: number }) => {
      setGameState((prev) => ({
        ...prev,
        status: "playing",
        roundNumber: data.round,
        currentTurnUserId: data.activeUserId,
        timeLeft: data.timer,
        questions: [],
        clues: [],
      }));
    });

    socket.on("cardAssigned", (player: Player | null) => {
      setGameState((prev) => ({ ...prev, assignedPlayer: player }));
    });

    socket.on("timerTick", (timeLeft: number) => {
      setGameState((prev) => ({ ...prev, timeLeft }));
    });

    socket.on("questionAsked", (data: { question: string; askedBy: string }) => {
      setGameState((prev) => ({
        ...prev,
        questions: [...prev.questions, { question: data.question, answer: null, askedBy: data.askedBy }],
        currentTurnUserId: prev.room?.players.find(p => p.userId !== data.askedBy)?.userId || null // shift turn
      }));
    });

    socket.on("answerGiven", (data: { questionIndex: number; answer: string }) => {
      setGameState((prev) => {
        const q = [...prev.questions];
        if (q[data.questionIndex]) {
          q[data.questionIndex].answer = data.answer;
        }
        return { ...prev, questions: q };
      });
    });

    socket.on("clueGiven", (data: { clue: string; team: string; nextUserId: string }) => {
      setGameState((prev) => ({
        ...prev,
        clues: [...prev.clues, { clue: data.clue, team: data.team }],
        currentTurnUserId: data.nextUserId
      }));
    });

    socket.on("scoreUpdated", (scores: Record<string, number>) => {
      setGameState((prev) => ({ ...prev, scores }));
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const joinRoom = useCallback((code: string) => {
    socketRef.current?.emit("joinRoom", { code });
  }, []);

  const leaveRoom = useCallback(() => {
    socketRef.current?.emit("leaveRoom");
    setGameState(initialState);
  }, []);

  const setReady = useCallback((isReady: boolean) => {
    socketRef.current?.emit(isReady ? "playerReady" : "playerUnready");
  }, []);

  const startGame = useCallback(() => {
    socketRef.current?.emit("startGame");
  }, []);

  const submitQuestion = useCallback((question: string) => {
    socketRef.current?.emit("submitQuestion", { question });
  }, []);

  const submitAnswer = useCallback((answer: string) => {
    socketRef.current?.emit("submitAnswer", { answer });
  }, []);

  const submitGuess = useCallback((guess: string) => {
    socketRef.current?.emit("submitGuess", { guess });
  }, []);

  const sendClue = useCallback((clue: string) => {
    socketRef.current?.emit("sendClue", { clue });
  }, []);

  return {
    socket: socketRef.current,
    gameState,
    error,
    actions: {
      joinRoom,
      leaveRoom,
      setReady,
      startGame,
      submitQuestion,
      submitAnswer,
      submitGuess,
      sendClue,
    },
  };
}
