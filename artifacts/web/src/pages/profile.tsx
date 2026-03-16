import { Shell } from "@/components/layout/Shell";
import { useGetProfile, useGetMatchHistory } from "@workspace/api-client-react";
import { format } from "date-fns";
import { Trophy, Target, History, Hash, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function Profile() {
  const { data: profile, isLoading: isProfileLoading } = useGetProfile();
  const { data: history, isLoading: isHistoryLoading } = useGetMatchHistory({ limit: 10 });

  if (isProfileLoading || isHistoryLoading) {
    return (
      <Shell>
        <div className="flex-1 flex items-center justify-center">
           <Loader2 className="w-12 h-12 text-primary animate-spin" />
        </div>
      </Shell>
    );
  }

  if (!profile) return null;

  return (
    <Shell>
      <div className="max-w-6xl mx-auto w-full p-4 py-12 flex flex-col lg:flex-row gap-8">
        
        {/* Left Column: User Card & Edit */}
        <div className="w-full lg:w-1/3 flex flex-col gap-6">
          <div className="glass-panel p-8 rounded-3xl text-center relative overflow-hidden">
             <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-b from-primary/20 to-transparent -z-10" />
             
             <div className="w-32 h-32 mx-auto rounded-full bg-black border-4 border-primary/50 overflow-hidden mb-6 shadow-xl shadow-primary/20">
               {profile.avatarUrl ? (
                 <img src={profile.avatarUrl} alt="avatar" className="w-full h-full object-cover" />
               ) : (
                 <div className="flex h-full items-center justify-center font-display text-5xl text-muted-foreground">{profile.displayName[0]}</div>
               )}
             </div>
             
             <h2 className="font-display text-4xl text-white mb-1">{profile.displayName}</h2>
             <p className="text-muted-foreground text-sm">Joined {format(new Date(profile.createdAt), 'MMM yyyy')}</p>
          </div>

          <div className="glass-panel p-6 rounded-3xl">
             <h3 className="font-bold uppercase text-muted-foreground text-sm mb-4">Edit Profile</h3>
             <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs text-muted-foreground">Display Name</label>
                  <Input defaultValue={profile.displayName} className="bg-black/50" />
                </div>
                <Button className="w-full">Save Changes</Button>
             </div>
          </div>
        </div>

        {/* Right Column: Stats & History */}
        <div className="w-full lg:w-2/3 flex flex-col gap-8">
          
          {/* Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <StatCard icon={<Hash className="w-6 h-6 text-blue-500" />} label="Games Played" value={profile.totalGames} />
            <StatCard icon={<Trophy className="w-6 h-6 text-yellow-500" />} label="Total Wins" value={profile.totalWins} />
            <StatCard icon={<Target className="w-6 h-6 text-accent" />} label="Win Rate" value={`${Math.round(profile.winRate * 100)}%`} />
            <StatCard icon={<History className="w-6 h-6 text-primary" />} label="Avg Score" value={Math.round(profile.averageScore)} />
          </div>

          {/* Match History */}
          <div className="glass-panel rounded-3xl overflow-hidden flex-1">
             <div className="p-6 border-b border-white/10 flex items-center justify-between">
                <h3 className="font-display text-3xl text-white">Recent Matches</h3>
             </div>
             
             {history?.matches && history.matches.length > 0 ? (
               <div className="overflow-x-auto">
                 <table className="w-full text-left border-collapse">
                   <thead>
                     <tr className="bg-black/40 text-xs uppercase tracking-wider text-muted-foreground">
                       <th className="p-4 font-bold">Date</th>
                       <th className="p-4 font-bold">Mode</th>
                       <th className="p-4 font-bold text-right">Score</th>
                       <th className="p-4 font-bold text-center">Result</th>
                     </tr>
                   </thead>
                   <tbody>
                     {history.matches.map((match) => (
                       <tr key={match.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                         <td className="p-4 text-sm text-white">{format(new Date(match.startedAt), 'MMM dd, yyyy')}</td>
                         <td className="p-4 text-sm text-white capitalize">{match.gameMode.replace('_', ' ')}</td>
                         <td className="p-4 text-right font-display text-xl text-primary">{match.myScore}</td>
                         <td className="p-4 text-center">
                           {match.winnerTeam === 'me' ? ( // simplified for UI demo
                             <span className="inline-flex px-2 py-1 bg-accent/20 text-accent text-xs font-bold rounded">WIN</span>
                           ) : (
                             <span className="inline-flex px-2 py-1 bg-secondary text-muted-foreground text-xs font-bold rounded">LOSS</span>
                           )}
                         </td>
                       </tr>
                     ))}
                   </tbody>
                 </table>
               </div>
             ) : (
               <div className="p-12 text-center text-muted-foreground">
                 <p>No matches played yet. Time to get on the pitch!</p>
               </div>
             )}
          </div>
          
        </div>

      </div>
    </Shell>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode, label: string, value: string | number }) {
  return (
    <div className="glass-panel p-6 rounded-2xl flex flex-col items-center text-center gap-2 hover-elevate transition-all">
      <div className="p-3 rounded-full bg-secondary/80 mb-2">
        {icon}
      </div>
      <div className="font-display text-4xl text-white">{value}</div>
      <div className="text-xs font-bold uppercase text-muted-foreground">{label}</div>
    </div>
  );
}
