import { useEffect, useState } from "react";
import { useRoute, useLocation } from "wouter";
import { Shell } from "@/components/layout/Shell";
import { useAuth } from "@workspace/replit-auth-web";
import { useGameSocket } from "@/hooks/use-game-socket";
import { useVoice } from "@/hooks/use-voice";
import { PlayerCard } from "@/components/game/PlayerCard";
import { VoicePanel } from "@/components/game/VoicePanel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Send, Check, X, HelpCircle, Trophy } from "lucide-react";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import { cn } from "@/lib/utils";

export function Game() {
  const [, params] = useRoute("/game/:code");
  const code = params?.code;
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  
  const { socket, gameState, actions } = useGameSocket();
  const { isMuted, toggleMute, speakingUsers } = useVoice(socket, code, user?.id);

  const [questionInput, setQuestionInput] = useState("");
  const [guessInput, setGuessInput] = useState("");

  // Redirect if lost connection or game ended
  useEffect(() => {
    if (gameState.status === "disconnected") {
      setLocation("/");
    } else if (gameState.status === "finished" && code) {
      setLocation(`/results/${code}`);
    }
  }, [gameState.status, code, setLocation]);

  if (!gameState.room) return null;

  const room = gameState.room;
  const me = room.players.find(p => p.userId === user?.id);
  const isMyTurn = gameState.currentTurnUserId === user?.id;

  const handleSubmitQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionInput.trim() || !isMyTurn) return;
    actions.submitQuestion(questionInput);
    setQuestionInput("");
  };

  const handleGuess = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guessInput.trim() || !isMyTurn) return;
    actions.submitGuess(guessInput);
    setGuessInput("");
  };

  return (
    <Shell hideNav>
      <div className="flex-1 flex flex-col md:flex-row h-screen bg-black overflow-hidden">
        
        {/* Sidebar Left: Players & Voice */}
        <aside className="w-full md:w-80 border-r border-white/10 bg-secondary/30 flex flex-col p-4 gap-4 overflow-y-auto shrink-0">
          <div className="flex items-center justify-between pb-4 border-b border-white/5">
            <div>
              <div className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Round {gameState.roundNumber}</div>
              <h2 className="font-display text-3xl text-white">{room.gameMode === 'guess_who' ? 'Guess Who' : 'Password'}</h2>
            </div>
            <div className="w-16 h-16">
              <CircularProgressbar 
                value={(gameState.timeLeft / 60) * 100} // assuming 60s max for circle
                text={`${gameState.timeLeft}s`}
                styles={buildStyles({
                  pathColor: gameState.timeLeft < 10 ? 'hsl(var(--destructive))' : 'hsl(var(--primary))',
                  textColor: '#fff',
                  trailColor: 'rgba(255,255,255,0.1)',
                  textSize: '28px',
                })}
              />
            </div>
          </div>

          <VoicePanel 
            players={room.players}
            speakingUsers={speakingUsers}
            isMuted={isMuted}
            onToggleMute={toggleMute}
          />

          <div className="flex-1 overflow-y-auto pr-2 space-y-2">
            <h3 className="text-sm font-bold uppercase text-muted-foreground sticky top-0 bg-black/80 py-2 backdrop-blur-sm z-10">Scoreboard</h3>
            {room.players.map(p => (
              <div key={p.userId} className={cn(
                "flex items-center justify-between p-3 rounded-xl border transition-colors",
                p.userId === gameState.currentTurnUserId ? "bg-primary/20 border-primary" : "bg-black border-white/5"
              )}>
                <div className="flex items-center gap-3 truncate">
                  <div className="w-8 h-8 rounded-full bg-secondary overflow-hidden shrink-0">
                    {p.avatarUrl ? <img src={p.avatarUrl} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center font-display">{p.displayName[0]}</div>}
                  </div>
                  <span className="font-bold text-sm text-white truncate">{p.displayName}</span>
                </div>
                <div className="font-display text-xl text-primary">{gameState.scores[p.userId] || 0}</div>
              </div>
            ))}
          </div>
        </aside>

        {/* Main Game Area */}
        <main className="flex-1 flex flex-col relative">
          {/* Subtle background overlay based on turn */}
          <div className={cn(
            "absolute inset-0 z-0 transition-opacity duration-1000",
            isMyTurn ? "bg-primary/5" : "bg-transparent"
          )} />

          <div className="flex-1 flex items-center justify-center p-8 z-10">
            {/* The active card being guessed/played */}
            <div className="flex flex-col items-center gap-8">
              {/* If it's my card in Guess Who, I shouldn't see it (isHidden=true) */}
              <PlayerCard 
                player={gameState.assignedPlayer} 
                isHidden={room.gameMode === 'guess_who' && gameState.assignedPlayer === null} 
                className="scale-110 md:scale-125"
              />
              
              <div className="text-center bg-black/60 backdrop-blur-md px-8 py-4 rounded-2xl border border-white/10">
                <p className="text-sm uppercase font-bold text-muted-foreground mb-1">Currently Playing</p>
                <h3 className="font-display text-4xl text-white">
                  {isMyTurn ? "YOUR TURN" : `${room.players.find(p => p.userId === gameState.currentTurnUserId)?.displayName}'s Turn`}
                </h3>
              </div>
            </div>
          </div>

          {/* Action / History Footer */}
          <div className="h-64 glass-panel border-t border-white/10 z-10 flex flex-col">
            {/* Question History */}
            <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
               {gameState.questions.map((q, i) => (
                 <div key={i} className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 p-3 rounded-lg bg-black/50 border border-white/5">
                    <span className="text-muted-foreground text-xs uppercase font-bold w-24 shrink-0 truncate">
                      {room.players.find(p => p.userId === q.askedBy)?.displayName}
                    </span>
                    <p className="text-white flex-1">{q.question}</p>
                    <div className="shrink-0 flex gap-2">
                       {q.answer === 'yes' && <span className="bg-accent/20 text-accent border border-accent/50 px-3 py-1 rounded font-bold text-sm flex items-center gap-1"><Check className="w-4 h-4"/> Yes</span>}
                       {q.answer === 'no' && <span className="bg-destructive/20 text-destructive border border-destructive/50 px-3 py-1 rounded font-bold text-sm flex items-center gap-1"><X className="w-4 h-4"/> No</span>}
                       {q.answer === 'maybe' && <span className="bg-yellow-500/20 text-yellow-500 border border-yellow-500/50 px-3 py-1 rounded font-bold text-sm flex items-center gap-1"><HelpCircle className="w-4 h-4"/> Maybe</span>}
                       {!q.answer && <span className="text-muted-foreground text-sm italic">Waiting for answer...</span>}
                    </div>
                 </div>
               ))}
               {/* Auto scroll anchor would go here */}
            </div>

            {/* Input Controls */}
            <div className="p-4 border-t border-white/5 bg-secondary/50">
              {isMyTurn ? (
                <div className="flex flex-col sm:flex-row gap-4">
                  <form onSubmit={handleSubmitQuestion} className="flex-1 flex gap-2">
                    <Input 
                      placeholder="Ask a Yes/No question..." 
                      value={questionInput}
                      onChange={(e) => setQuestionInput(e.target.value)}
                      className="h-14 bg-black border-white/20 text-lg"
                    />
                    <Button type="submit" size="lg" className="h-14 px-8 text-lg" disabled={!questionInput.trim()}>
                      Ask
                    </Button>
                  </form>
                  <form onSubmit={handleGuess} className="flex-1 flex gap-2">
                    <Input 
                      placeholder="Final Guess! Who are you?" 
                      value={guessInput}
                      onChange={(e) => setGuessInput(e.target.value)}
                      className="h-14 bg-black border-accent/30 focus-visible:border-accent text-lg"
                    />
                    <Button type="submit" variant="accent" size="lg" className="h-14 px-8 text-lg" disabled={!guessInput.trim()}>
                      <Trophy className="w-5 h-5 mr-2" />
                      Guess
                    </Button>
                  </form>
                </div>
              ) : (
                // NOT MY TURN - if I'm the one being asked, I answer. For simplicity, any non-active player can answer in this mock UI
                <div className="flex justify-center gap-4">
                  <Button variant="outline" size="lg" className="h-14 px-12 border-accent text-accent hover:bg-accent hover:text-black" onClick={() => actions.submitAnswer('yes')}>
                    <Check className="w-5 h-5 mr-2"/> YES
                  </Button>
                  <Button variant="outline" size="lg" className="h-14 px-12 border-destructive text-destructive hover:bg-destructive hover:text-white" onClick={() => actions.submitAnswer('no')}>
                    <X className="w-5 h-5 mr-2"/> NO
                  </Button>
                  <Button variant="outline" size="lg" className="h-14 px-12 border-yellow-500 text-yellow-500 hover:bg-yellow-500 hover:text-black" onClick={() => actions.submitAnswer('maybe')}>
                    <HelpCircle className="w-5 h-5 mr-2"/> MAYBE
                  </Button>
                </div>
              )}
            </div>
          </div>

        </main>
      </div>
    </Shell>
  );
}
