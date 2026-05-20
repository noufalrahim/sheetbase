"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { 
  TrendingUp, 
  Activity, 
  Clock, 
  Zap,
  BarChart3,
  Globe,
  MoreVertical,
  ArrowUpRight,
  RefreshCw,
  Database
} from "lucide-react";

export default function AnalyticsPage() {
  const [stats, setStats] = useState<any>({
    totalLogs: 0,
    avgLatency: 0,
    successRate: 100,
    endpoints: [],
  });
  const [isLoading, setIsLoading] = useState(true);

  const fetchStats = async () => {
    try {
      const res = await fetch("/api/analytics");
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (err) {
      console.error("Error loading analytics:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return (
    <>
      <header className="h-28 flex items-end pb-6 px-10 sticky top-0 z-20 backdrop-blur-3xl border-b border-white/5 bg-background/50">
        <div className="flex-1">
          <h1 className="font-extrabold text-4xl tracking-tight text-foreground flex items-center gap-3">
            Pulse Analytics
            <BarChart3 className="w-8 h-8 text-cyan-400" />
          </h1>
          <p className="text-sm text-muted-foreground font-medium mt-1">Deep dive into your API performance and usage metrics</p>
        </div>
        <div className="flex items-center gap-4">
          <Button 
            onClick={() => {
              setIsLoading(true);
              fetchStats();
            }} 
            variant="outline" 
            size="sm" 
            className="rounded-2xl font-bold text-[10px] uppercase tracking-widest h-11 px-6 border-white/10 hover:bg-black/5 dark:bg-white/5 text-foreground flex items-center gap-2"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} /> Refresh
          </Button>
        </div>
      </header>

      <div className="p-10 space-y-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
        
        {/* Telemetry Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { title: "Network Requests", value: isLoading ? "..." : stats.totalLogs.toLocaleString(), change: "All time logs", icon: Globe, color: "text-cyan-400" },
            { title: "Average Latency", value: isLoading ? "..." : `${stats.avgLatency}ms`, change: "Google Sheets Roundtrip", icon: Zap, color: "text-purple-400" },
            { title: "Fault Rate", value: isLoading ? "..." : `${(100 - stats.successRate).toFixed(1)}%`, change: "Errors in logs", icon: Activity, color: "text-rose-400" },
            { title: "Connected Sheets", value: isLoading ? "..." : stats.totalSheets || "0", change: "Active API tables", icon: Database, color: "text-amber-400" },
          ].map((s, i) => (
            <div key={i} className="glass-card rounded-[2rem] p-6 relative group overflow-hidden transition-all duration-500 hover:-translate-y-1 glow-effect bg-card/40 border border-border">
              <div className="absolute top-0 right-0 w-24 h-24 bg-black/5 dark:bg-white/5 rounded-full blur-2xl -mr-12 -mt-12 group-hover:bg-white/10 transition-colors"></div>
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-3 relative z-10">{s.title}</p>
              <div className="flex items-end justify-between relative z-10">
                <h3 className="text-4xl font-extrabold tracking-tighter text-foreground">{s.value}</h3>
                <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full bg-black/5 dark:bg-white/5 border border-white/10 text-foreground backdrop-blur-md`}>
                  {s.change}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Resource Distribution */}
        <div className="glass-card rounded-[2.5rem] overflow-hidden border-border bg-card/40 border glow-effect">
          <div className="p-8 flex flex-row items-center justify-between border-b border-border bg-black/20">
             <div>
               <h3 className="text-xl font-extrabold text-foreground">Resource Distribution</h3>
               <p className="text-sm text-muted-foreground">Traffic patterns across your primary endpoints</p>
             </div>
             <Button variant="ghost" size="icon" className="text-foreground hover:bg-white/10 rounded-xl"><MoreVertical className="w-5 h-5" /></Button>
          </div>
          
          <div className="p-8 space-y-8 bg-black/10">
             {isLoading ? (
               <div className="flex justify-center py-8">
                 <RefreshCw className="w-6 h-6 animate-spin text-cyan-400" />
               </div>
             ) : stats.endpoints && stats.endpoints.length > 0 ? (
               stats.endpoints.map((p: any, i: number) => (
                 <div key={i} className="space-y-3">
                   <div className="flex items-center justify-between">
                     <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${p.color} shadow-[0_0_8px_rgba(255,255,255,0.3)]`} />
                        <span className="font-mono text-sm font-bold text-foreground/90">{p.path}</span>
                     </div>
                     <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{p.hits} HITS ({p.percentage}%)</span>
                   </div>
                   <div className="h-3 w-full bg-black/5 dark:bg-white/5 rounded-full overflow-hidden border border-white/5 p-[1px]">
                     <div className={`h-full ${p.color} rounded-full transition-all duration-1000 shadow-[0_0_15px_-3px_rgba(255,255,255,0.4)]`} style={{ width: `${p.percentage}%` }} />
                   </div>
                 </div>
               ))
             ) : (
               <div className="text-center py-8 text-muted-foreground text-sm font-mono">
                 No request logs recorded yet. Send queries using the API playground to populate live chart stats.
               </div>
             )}
          </div>
        </div>

      </div>
    </>
  );
}
