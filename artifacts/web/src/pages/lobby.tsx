import { useEffect } from "react";
import { useRoute, useLocation } from "wouter";
import { Shell } from "@/components/layout/Shell";
import { Button } from "@/components/ui/button";
import { useAuth } from "@workspace/replit-auth-web";
import { useGameSocket } from "@/hooks/use-game-socket";
import { Crown, CheckCircle2, Circle, Copy, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

export function Lobby() {
  const [, params] = useRoute("/lobby/:code");
  const code = params?.code;
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  
  const { socket, gameState, actions, error } = useGameSocket();

  useEffect(() => {
    if (code && socket) {
      actions.joinRoom(code);
    }
  }, [code, socket, actions]);

  useEffect(() => {
    if (error) {
      toast({ title: "Connection Error", description: error, variant: "destructive" });
      setLocation("/");
    }
  }, [error, setLocation, toast]);

  useEffect(() => {
    if (gameState.status === "playing" && code) {
      setLocation(`/game/${code}`);
    }
  }, [gameState.status, code, setLocation]);

  if (!gameState.room) {
    return (
      <Shell>
        <div className="flex-1 flex items-center justify-center font-display text-3xl animate-pulse text-muted-foreground">
          Connecting to locker room...
        </div>
      </Shell>
    );
  }

  const room = gameState.room;
  const me = room.players.find(p => p.userId === user?.id);
  const isHost = me?.isHost;
  const allReady = room.players.length > 1 && room.players.every(p => p.isReady);

  const copyCode = () => {
    navigator.clipboard.writeText(room.code);
    toast({ title: "Copied!", description: "Room code copied to clipboard" });
  };

  return (
    <Shell>
      <div className="max-w-5xl mx-auto w-full p-4 py-8 flex flex-col gap-8 flex-1">
        
        {/* Header */}
        <div className="glass-panel p-8 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-6 border-primary/20 bg-gradient-to-r from-black via-secondary/20 to-black">
          <div>
            <h1 className="font-display text-5xl text-white mb-2">{room.gameMode === 'guess_who' ? 'Guess Who I Am' : 'The Password'}</h1>
            <div className="flex items-center gap-3 text-muted-foreground">
              <span className="bg-secondary px-3 py-1 rounded-md text-sm font-bold">{room.players.length} / {room.maxPlayers} Players</span>
              <span>Waiting for players...</span>
            </div>
          </div>
          
          <div className="flex flex-col items-end gap-2">
            <span className="text-sm font-bold uppercase text-muted-foreground tracking-widest">Room Code</span>
            <button onClick={copyCode} className="group relative font-display text-6xl tracking-[0.2em] text-primary hover:text-white transition-colors flex items-center gap-4">
              {room.code}
              <Copy className="w-8 h-8 opacity-0 group-hover:opacity-100 transition-opacity absolute -right-12" />
            </button>
          </div>
        </div>

        {/* Player Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 flex-1 content-start">
          {room.players.map((p) => (
            <div key={p.userId} className={cn(
              "relative glass-panel rounded-2xl p-6 flex flex-col items-center justify-center text-center gap-4 transition-all",
              p.isReady ? "border-accent/50 bg-accent/5" : "border-border"
            )}>
              {p.isHost && (
                <div className="absolute top-3 left-3 text-primary" title="Host">
                  <Crown className="w-6 h-6" />
                </div>
              )}
              
              <div className="absolute top-3 right-3">
                {p.isReady ? (
                  <CheckCircle2 className="w-6 h-6 text-accent drop-shadow-[0_0_8px_rgba(34,197,94,0.8)]" />
                ) : (
                  <Circle className="w-6 h-6 text-muted-foreground" />
                )}
              </div>

              <div className="w-20 h-20 rounded-full bg-secondary border-2 border-border overflow-hidden mt-4">
                {p.avatarUrl ? (
                  <img src={p.avatarUrl} alt={p.displayName} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center font-display text-3xl text-muted-foreground">
                    {p.displayName.charAt(0)}
                  </div>
                )}
              </div>
              
              <span className="font-bold text-lg text-white truncate w-full">{p.displayName}</span>
            </div>
          ))}
          
          {/* Empty slots placeholders */}
          {Array.from({ length: room.maxPlayers - room.players.length }).map((_, i) => (
            <div key={`empty-${i}`} className="glass-panel rounded-2xl p-6 flex flex-col items-center justify-center border-dashed border-2 border-white/5 opacity-50">
              <div className="w-20 h-20 rounded-full border-2 border-dashed border-white/10 flex items-center justify-center mb-4">
                <span className="font-display text-4xl text-white/20">?</span>
              </div>
              <span className="text-muted-foreground font-bold">Waiting...</span>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="glass-panel p-4 rounded-2xl flex flex-col sm:flex-row gap-4 justify-between items-center mt-auto">
          <Button variant="outline" size="lg" onClick={() => actions.leaveRoom()} className="w-full sm:w-auto h-14">
            <LogOut className="w-5 h-5 mr-2" />
            Leave
          </Button>
          
          <div className="flex gap-4 w-full sm:w-auto">
            {me && (
              <Button 
                variant={me.isReady ? "secondary" : "accent"} 
                size="lg" 
                onClick={() => actions.setReady(!me.isReady)}
                className="w-full sm:w-auto h-14 text-lg"
              >
                {me.isReady ? "Unready" : "I'm Ready"}
              </Button>
            )}
            
            {isHost && (
              <Button 
                variant="default" 
                size="lg" 
                onClick={() => actions.startGame()}
                disabled={!allReady}
                className="w-full sm:w-auto h-14 text-lg"
              >
                Start Match
              </Button>
            )}
          </div>
        </div>

      </div>
    </Shell>
  );
}
