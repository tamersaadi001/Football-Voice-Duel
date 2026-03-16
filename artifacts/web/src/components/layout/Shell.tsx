import { Link, useLocation } from "wouter";
import { useAuth } from "@workspace/replit-auth-web";
import { Button } from "@/components/ui/button";
import { LogOut, User as UserIcon, Trophy, Swords } from "lucide-react";
import { cn } from "@/lib/utils";

export function Shell({ children, hideNav = false }: { children: React.ReactNode, hideNav?: boolean }) {
  const { user, isAuthenticated, login, logout } = useAuth();
  const [location] = useLocation();

  return (
    <div className="min-h-screen flex flex-col">
      {!hideNav && (
        <header className="sticky top-0 z-50 glass-panel border-b border-white/5 border-l-0 border-r-0 border-t-0">
          <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
            <Link className="flex items-center gap-3 group" href="/">
              <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-white shadow-lg shadow-primary/20 group-hover:scale-105 transition-transform">
                <Trophy className="w-5 h-5" />
              </div>
              <span className="font-display text-3xl tracking-wider text-white">FOOTBALL<span className="text-primary">IQ</span></span>
            </Link>

            <nav className="hidden md:flex items-center gap-6">
              {isAuthenticated && (
                <>
                  <Link href="/create-room" className={cn("text-sm font-bold uppercase tracking-wider transition-colors hover:text-white", location === '/create-room' ? "text-primary" : "text-muted-foreground")}>Create Room</Link>
                  <Link href="/join-room" className={cn("text-sm font-bold uppercase tracking-wider transition-colors hover:text-white", location === '/join-room' ? "text-primary" : "text-muted-foreground")}>Join Room</Link>
                </>
              )}
            </nav>

            <div className="flex items-center gap-4">
              {isAuthenticated ? (
                <div className="flex items-center gap-3">
                  <Link href="/profile" className="flex items-center gap-2 hover:bg-white/5 px-3 py-2 rounded-lg transition-colors">
                    <div className="w-8 h-8 rounded-full bg-secondary overflow-hidden">
                      {user?.avatarUrl ? <img src={user.avatarUrl} alt="Avatar" /> : <UserIcon className="w-full h-full p-1.5 text-muted-foreground" />}
                    </div>
                    <span className="font-bold text-sm hidden sm:block">{user?.displayName}</span>
                  </Link>
                  <Button variant="ghost" size="icon" onClick={logout} title="Log Out">
                    <LogOut className="w-5 h-5 text-muted-foreground" />
                  </Button>
                </div>
              ) : (
                <Button onClick={login}>Log In</Button>
              )}
            </div>
          </div>
        </header>
      )}

      <main className="flex-1 flex flex-col relative z-10">
        {children}
      </main>
    </div>
  );
}
