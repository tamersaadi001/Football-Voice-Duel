import { useState } from "react";
import { useLocation } from "wouter";
import { Shell } from "@/components/layout/Shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useJoinRoom } from "@workspace/api-client-react";
import { ArrowRight, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export function JoinRoom() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const joinMut = useJoinRoom();
  const [code, setCode] = useState("");

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length < 3) return;
    
    joinMut.mutate(
      { data: { code: code.toUpperCase() } },
      {
        onSuccess: (room) => {
          setLocation(`/lobby/${room.code}`);
        },
        onError: (err) => {
          toast({ title: "Failed to join", description: err.message, variant: "destructive" });
        }
      }
    );
  };

  return (
    <Shell>
      <div className="flex-1 flex items-center justify-center p-4">
        <form onSubmit={handleJoin} className="w-full max-w-md glass-panel p-10 rounded-3xl relative overflow-hidden">
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-accent/10 rounded-full blur-3xl -z-10 -translate-x-1/2 translate-y-1/2" />
          
          <h2 className="font-display text-5xl mb-2 text-center text-white text-glow">Join Match</h2>
          <p className="text-center text-muted-foreground mb-8">Enter the room code from the host</p>
          
          <div className="space-y-6">
            <div>
              <Input
                placeholder="ROOM CODE"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                maxLength={6}
                className="h-20 text-center font-display text-4xl tracking-[0.5em] bg-black/50 border-white/20 focus-visible:border-accent focus-visible:ring-accent/20 uppercase"
              />
            </div>

            <Button 
              type="submit"
              size="lg" 
              variant="accent"
              className="w-full h-16 text-2xl group" 
              disabled={joinMut.isPending || code.length < 3}
            >
              {joinMut.isPending ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                <>
                  Enter Stadium
                  <ArrowRight className="ml-2 w-6 h-6 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </Shell>
  );
}
