import { useState } from "react";
import { useLocation } from "wouter";
import { Shell } from "@/components/layout/Shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCreateRoom, CreateRoomBodyGameMode } from "@workspace/api-client-react";
import { ShieldQuestion, Users, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

export function CreateRoom() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const createRoomMut = useCreateRoom();
  
  const [gameMode, setGameMode] = useState<CreateRoomBodyGameMode>("guess_who");
  const [maxPlayers, setMaxPlayers] = useState(8);

  const handleCreate = () => {
    createRoomMut.mutate(
      { data: { gameMode, maxPlayers } },
      {
        onSuccess: (room) => {
          setLocation(`/lobby/${room.code}`);
        },
        onError: (err) => {
          toast({ title: "Error creating room", description: err.message, variant: "destructive" });
        }
      }
    );
  };

  return (
    <Shell>
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md glass-panel p-8 rounded-3xl relative overflow-hidden">
           <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl -z-10 translate-x-1/2 -translate-y-1/2" />
           
          <h2 className="font-display text-4xl mb-8 text-center">Configure Match</h2>
          
          <div className="space-y-8">
            <div className="space-y-4">
              <label className="text-sm font-bold uppercase text-muted-foreground">Select Mode</label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => setGameMode("guess_who")}
                  className={cn(
                    "flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all h-32",
                    gameMode === "guess_who" ? "border-primary bg-primary/10 text-white" : "border-border bg-secondary/50 text-muted-foreground hover:bg-secondary"
                  )}
                >
                  <ShieldQuestion className="w-8 h-8 mb-2" />
                  <span className="font-display text-xl tracking-wide">Guess Who</span>
                </button>
                <button
                  onClick={() => setGameMode("password")}
                  className={cn(
                    "flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all h-32",
                    gameMode === "password" ? "border-primary bg-primary/10 text-white" : "border-border bg-secondary/50 text-muted-foreground hover:bg-secondary"
                  )}
                >
                  <Users className="w-8 h-8 mb-2" />
                  <span className="font-display text-xl tracking-wide">Password</span>
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <label className="text-sm font-bold uppercase text-muted-foreground">Max Players</label>
                <span className="font-display text-2xl text-primary">{maxPlayers}</span>
              </div>
              <input 
                type="range" 
                min="2" max="8" 
                value={maxPlayers} 
                onChange={(e) => setMaxPlayers(parseInt(e.target.value))}
                className="w-full accent-primary"
              />
              <div className="flex justify-between text-xs text-muted-foreground font-bold">
                <span>2</span>
                <span>8</span>
              </div>
            </div>

            <Button 
              size="lg" 
              className="w-full h-14 text-xl" 
              onClick={handleCreate}
              disabled={createRoomMut.isPending}
            >
              {createRoomMut.isPending ? <Loader2 className="w-6 h-6 animate-spin" /> : "Start Lobby"}
            </Button>
          </div>
        </div>
      </div>
    </Shell>
  );
}
