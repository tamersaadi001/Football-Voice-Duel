import { motion } from "framer-motion";
import { Player } from "@workspace/api-client-react";
import { HelpCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface PlayerCardProps {
  player: Player | null;
  isHidden?: boolean;
  className?: string;
}

export function PlayerCard({ player, isHidden = false, className }: PlayerCardProps) {
  return (
    <div className={cn("relative w-64 h-96 perspective-1000", className)}>
      <motion.div
        className="w-full h-full relative transform-style-3d transition-all duration-700"
        initial={false}
        animate={{ rotateY: isHidden ? 180 : 0 }}
      >
        {/* FRONT (Visible Player) */}
        <div className="absolute inset-0 backface-hidden rounded-2xl bg-gradient-to-br from-secondary to-black border border-border shadow-2xl overflow-hidden flex flex-col">
          {player ? (
            <>
              {/* Photo Area */}
              <div className="h-3/5 w-full bg-muted relative overflow-hidden flex items-end justify-center">
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent z-10" />
                {player.imageUrl ? (
                  <img src={player.imageUrl} alt={player.name} className="object-cover w-full h-full" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-secondary">
                    <span className="font-display text-6xl text-muted-foreground">{player.playerNumber || "⚽"}</span>
                  </div>
                )}
                
                {/* Rating Badge */}
                {player.rating && (
                  <div className="absolute top-4 left-4 z-20 bg-black/80 backdrop-blur-md border border-white/20 text-white font-display text-2xl px-3 py-1 rounded-lg">
                    {player.rating}
                  </div>
                )}
              </div>

              {/* Stats Area */}
              <div className="p-4 flex-1 flex flex-col relative z-20 bg-gradient-to-t from-black to-transparent">
                <h3 className="font-display text-3xl text-white truncate leading-none mb-1">{player.name}</h3>
                <div className="flex items-center gap-2 text-sm text-muted-foreground font-sans">
                  <span>{player.position || 'Unknown Pos'}</span>
                  <span>•</span>
                  <span className="truncate">{player.teamName || 'Unknown Team'}</span>
                </div>
                
                <div className="mt-auto grid grid-cols-2 gap-2 pt-4 border-t border-white/10">
                  <div className="text-xs uppercase text-muted-foreground font-bold">Nationality</div>
                  <div className="text-sm text-right truncate text-white">{player.nationality || '-'}</div>
                  <div className="text-xs uppercase text-muted-foreground font-bold">League</div>
                  <div className="text-sm text-right truncate text-white">{player.leagueName || '-'}</div>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <span className="text-muted-foreground font-display text-xl">Loading Player...</span>
            </div>
          )}
        </div>

        {/* BACK (Hidden) */}
        <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-2xl border-2 border-primary/50 shadow-[0_0_30px_rgba(211,16,39,0.3)] overflow-hidden flex flex-col items-center justify-center relative">
          <div className="absolute inset-0 opacity-40">
             <img src={`${import.meta.env.BASE_URL}images/card-back.png`} alt="Card Back" className="w-full h-full object-cover" />
          </div>
          <div className="relative z-10 text-center">
            <HelpCircle className="w-24 h-24 text-primary mx-auto mb-4 drop-shadow-[0_0_15px_rgba(211,16,39,0.8)]" />
            <h3 className="font-display text-4xl text-white text-glow">WHO AM I?</h3>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
