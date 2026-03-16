import { Mic, MicOff, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { RoomPlayer } from "@workspace/api-client-react";

interface VoicePanelProps {
  players: RoomPlayer[];
  speakingUsers: Set<string>;
  isMuted: boolean;
  onToggleMute: () => void;
}

export function VoicePanel({ players, speakingUsers, isMuted, onToggleMute }: VoicePanelProps) {
  return (
    <div className="glass-panel rounded-xl p-4 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-xl text-muted-foreground">Voice Comm</h3>
        <Button 
          variant={isMuted ? "destructive" : "secondary"} 
          size="icon" 
          onClick={onToggleMute}
          className="rounded-full w-10 h-10"
        >
          {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
        </Button>
      </div>
      
      <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
        {players.map(p => {
          const isSpeaking = speakingUsers.has(p.userId);
          return (
            <div key={p.userId} className="flex flex-col items-center gap-1 min-w-[60px]">
              <div className="relative">
                <div className={cn(
                  "w-12 h-12 rounded-full border-2 overflow-hidden transition-all duration-300",
                  isSpeaking ? "border-accent shadow-[0_0_15px_rgba(34,197,94,0.5)] scale-110" : "border-border"
                )}>
                  {p.avatarUrl ? (
                    <img src={p.avatarUrl} alt={p.displayName} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-secondary flex items-center justify-center font-display text-xl">
                      {p.displayName.charAt(0)}
                    </div>
                  )}
                </div>
                {isSpeaking && (
                  <div className="absolute -bottom-1 -right-1 bg-accent rounded-full p-0.5">
                    <Volume2 className="w-3 h-3 text-black" />
                  </div>
                )}
              </div>
              <span className="text-[10px] font-bold uppercase truncate w-full text-center text-muted-foreground">
                {p.displayName.split(' ')[0]}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
