import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Shell } from "@/components/layout/Shell";
import { Trophy, Users, ShieldQuestion } from "lucide-react";
import { motion } from "framer-motion";

export function Home() {
  return (
    <Shell>
      <div className="relative min-h-[calc(100vh-80px)] flex items-center justify-center overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          {/* landing page hero dark cinematic football stadium pitch */}
          <img 
            src={`${import.meta.env.BASE_URL}images/hero-stadium.png`} 
            alt="Stadium Background" 
            className="w-full h-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/50 via-background/80 to-background" />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-4 py-20 text-center flex flex-col items-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="font-display text-7xl md:text-9xl text-white tracking-wider mb-6 text-glow">
              PROVE YOUR <br/><span className="text-primary">FOOTBALL KNOWLEDGE</span>
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto mb-12 font-sans">
              Real-time multiplayer trivia. Guess the player, give clues, and communicate with built-in voice chat.
            </p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-6 w-full max-w-md justify-center mb-24"
          >
            <Link href="/create-room" className="w-full sm:w-auto">
              <Button size="lg" className="w-full text-xl h-16">Create Room</Button>
            </Link>
            <Link href="/join-room" className="w-full sm:w-auto">
              <Button size="lg" variant="outline" className="w-full text-xl h-16 bg-black/40 backdrop-blur-md text-white border-white/20 hover:bg-white/10 hover:text-white">
                Join Room
              </Button>
            </Link>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl text-left">
            <div className="glass-panel p-8 rounded-2xl hover-elevate transition-all">
              <ShieldQuestion className="w-12 h-12 text-primary mb-6" />
              <h3 className="font-display text-3xl mb-3 text-white">Guess Who I Am</h3>
              <p className="text-muted-foreground leading-relaxed">
                You get assigned a hidden player. Ask yes/no questions to the room to deduce who you are before time runs out. The fewer questions, the more points.
              </p>
            </div>
            
            <div className="glass-panel p-8 rounded-2xl hover-elevate transition-all">
              <Users className="w-12 h-12 text-accent mb-6" />
              <h3 className="font-display text-3xl mb-3 text-white">The Password</h3>
              <p className="text-muted-foreground leading-relaxed">
                Team vs Team. Two clue-givers see the same player and alternate giving single-word clues. Buzz in first to guess the player and steal the points!
              </p>
            </div>
          </div>
        </div>
      </div>
    </Shell>
  );
}
