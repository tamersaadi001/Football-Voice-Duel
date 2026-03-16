import { useEffect } from "react";
import { Link, useRoute } from "wouter";
import { Shell } from "@/components/layout/Shell";
import { Button } from "@/components/ui/button";
import { useGameSocket } from "@/hooks/use-game-socket";
import { Trophy, Medal, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

export function Results() {
  const [, params] = useRoute("/results/:code");
  const code = params?.code;
  const { socket, gameState, actions } = useGameSocket();

  useEffect(() => {
    // Rejoin room purely to get final state if refreshed
    if (code && socket && !gameState.room) {
      actions.joinRoom(code);
    }
  }, [code, socket, actions, gameState.room]);

  if (!gameState.room) return null;

  const room = gameState.room;
  // Sort players by score
  const sortedPlayers = [...room.players].sort((a, b) => 
    (gameState.scores[b.userId] || 0) - (gameState.scores[a.userId] || 0)
  );

  return (
    <Shell>
      <div className="flex-1 flex flex-col items-center py-12 px-4 max-w-4xl mx-auto w-full">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center mb-16"
        >
          <Trophy className="w-24 h-24 text-accent mx-auto mb-6 drop-shadow-[0_0_30px_rgba(34,197,94,0.5)]" />
          <h1 className="font-display text-6xl text-white text-glow">Match Complete</h1>
          <p className="text-xl text-muted-foreground mt-2">Room: {room.code}</p>
        </motion.div>

        {/* Podium for top 3 */}
        <div className="flex items-end justify-center gap-4 sm:gap-8 mb-16 h-64 w-full">
          {/* 2nd Place */}
          {sortedPlayers[1] && (
            <motion.div 
              initial={{ y: 100, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }}
              className="flex flex-col items-center"
            >
              <div className="w-16 h-16 rounded-full bg-secondary border-4 border-slate-300 overflow-hidden mb-4 z-10 shadow-lg shadow-black">
                {sortedPlayers[1].avatarUrl ? <img src={sortedPlayers[1].avatarUrl!} /> : <div className="flex h-full items-center justify-center font-display text-xl">{sortedPlayers[1].displayName[0]}</div>}
              </div>
              <div className="w-24 sm:w-32 h-32 bg-gradient-to-t from-black to-slate-800/50 border border-slate-500/20 rounded-t-xl flex flex-col items-center pt-4">
                <span className="font-display text-3xl text-slate-300">2ND</span>
                <span className="font-bold text-sm truncate w-full text-center px-2">{sortedPlayers[1].displayName}</span>
                <span className="font-display text-2xl text-primary mt-auto pb-4">{gameState.scores[sortedPlayers[1].userId] || 0} pts</span>
              </div>
            </motion.div>
          )}

          {/* 1st Place */}
          {sortedPlayers[0] && (
            <motion.div 
              initial={{ y: 150, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.6 }}
              className="flex flex-col items-center"
            >
              <Medal className="w-10 h-10 text-yellow-400 mb-2 drop-shadow-[0_0_10px_rgba(250,204,21,0.8)] z-20 absolute -mt-12" />
              <div className="w-20 h-20 rounded-full bg-secondary border-4 border-yellow-400 overflow-hidden mb-4 z-10 shadow-xl shadow-yellow-400/20">
                {sortedPlayers[0].avatarUrl ? <img src={sortedPlayers[0].avatarUrl!} /> : <div className="flex h-full items-center justify-center font-display text-2xl">{sortedPlayers[0].displayName[0]}</div>}
              </div>
              <div className="w-28 sm:w-40 h-40 bg-gradient-to-t from-black to-yellow-900/30 border border-yellow-500/30 rounded-t-xl flex flex-col items-center pt-4">
                <span className="font-display text-4xl text-yellow-400">1ST</span>
                <span className="font-bold text-base truncate w-full text-center px-2 text-white">{sortedPlayers[0].displayName}</span>
                <span className="font-display text-3xl text-primary mt-auto pb-4">{gameState.scores[sortedPlayers[0].userId] || 0} pts</span>
              </div>
            </motion.div>
          )}

          {/* 3rd Place */}
          {sortedPlayers[2] && (
            <motion.div 
              initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }}
              className="flex flex-col items-center"
            >
              <div className="w-16 h-16 rounded-full bg-secondary border-4 border-amber-700 overflow-hidden mb-4 z-10 shadow-lg shadow-black">
                {sortedPlayers[2].avatarUrl ? <img src={sortedPlayers[2].avatarUrl!} /> : <div className="flex h-full items-center justify-center font-display text-xl">{sortedPlayers[2].displayName[0]}</div>}
              </div>
              <div className="w-24 sm:w-32 h-24 bg-gradient-to-t from-black to-amber-900/20 border border-amber-700/20 rounded-t-xl flex flex-col items-center pt-4">
                <span className="font-display text-3xl text-amber-600">3RD</span>
                <span className="font-bold text-sm truncate w-full text-center px-2">{sortedPlayers[2].displayName}</span>
                <span className="font-display text-2xl text-primary mt-auto pb-4">{gameState.scores[sortedPlayers[2].userId] || 0} pts</span>
              </div>
            </motion.div>
          )}
        </div>

        {/* Full Leaderboard */}
        <div className="w-full glass-panel rounded-2xl overflow-hidden mb-8">
          <div className="grid grid-cols-12 gap-4 p-4 border-b border-white/10 bg-black/40 text-xs font-bold uppercase text-muted-foreground">
            <div className="col-span-2 text-center">Rank</div>
            <div className="col-span-7">Player</div>
            <div className="col-span-3 text-right">Score</div>
          </div>
          {sortedPlayers.map((p, idx) => (
            <div key={p.userId} className="grid grid-cols-12 gap-4 p-4 border-b border-white/5 items-center hover:bg-white/5 transition-colors">
              <div className="col-span-2 text-center font-display text-2xl text-muted-foreground">{idx + 1}</div>
              <div className="col-span-7 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-secondary overflow-hidden shrink-0">
                  {p.avatarUrl && <img src={p.avatarUrl} className="w-full h-full object-cover" />}
                </div>
                <span className="font-bold text-white truncate">{p.displayName}</span>
              </div>
              <div className="col-span-3 text-right font-display text-2xl text-primary">{gameState.scores[p.userId] || 0}</div>
            </div>
          ))}
        </div>

        <Link href="/">
          <Button size="lg" className="h-16 px-12 text-xl group">
            Back to Home
            <ArrowRight className="ml-2 w-6 h-6 group-hover:translate-x-1 transition-transform" />
          </Button>
        </Link>

      </div>
    </Shell>
  );
}
