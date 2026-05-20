"use client";

import { Button } from "@/components/ui/button";
import { 
  Key, 
  Plus, 
  Copy, 
  Trash2, 
  ShieldCheck,
  Zap,
  Lock,
  MoreVertical
} from "lucide-react";
import { useState } from "react";

export default function ApiKeysPage() {
  const [keys] = useState([
    { id: "1", name: "Production Gateway", key: "sk_live_6782...1290", lastUsed: "2h ago", created: "Oct 12, 2026", status: "Active" },
    { id: "2", name: "Staging Cluster", key: "sk_test_9012...5543", lastUsed: "Never", created: "Oct 10, 2026", status: "Active" },
  ]);

  return (
    <>
      <header className="h-28 flex items-end pb-6 px-10 sticky top-0 z-20 backdrop-blur-3xl border-b border-white/5 bg-background/50">
        <div className="flex-1">
          <h1 className="font-extrabold text-4xl tracking-tight text-foreground flex items-center gap-3">
            Access Control
            <Lock className="w-8 h-8 text-cyan-400" />
          </h1>
          <p className="text-sm text-muted-foreground font-medium mt-1">Generate and manage secure authentication tokens for your clusters</p>
        </div>
        <Button size="lg" className="h-11 rounded-2xl bg-gradient-to-r from-primary to-cyan-500 px-6 font-bold text-foreground shadow-lg shadow-primary/20 glow-effect border-none">
          <Plus className="w-5 h-5" /> Generate Token
        </Button>
      </header>

      <div className="p-10 space-y-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
        <div className="glass-card rounded-[2.5rem] overflow-hidden border-white/10 glow-effect">
          <div className="p-8 border-b border-white/5 bg-black/20 flex items-center justify-between">
            <div>
              <h3 className="text-xl font-extrabold text-foreground flex items-center gap-2">
                <ShieldCheck className="w-6 h-6 text-cyan-400" />
                Active Security Tokens
              </h3>
              <p className="text-xs text-muted-foreground mt-1">Authorized keys currently linked to your infrastructure</p>
            </div>
            <Button variant="ghost" size="icon" className="text-foreground hover:bg-white/10 rounded-xl"><MoreVertical className="w-5 h-5" /></Button>
          </div>
          
          <div className="p-8 space-y-4 bg-black/10">
            {keys.map((k) => (
              <div key={k.id} className="bg-black/5 dark:bg-white/5 p-6 rounded-3xl border border-white/5 flex flex-col lg:flex-row lg:items-center justify-between gap-6 hover:bg-white/[0.08] transition-colors group">
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <p className="font-extrabold text-xl tracking-tight text-foreground">{k.name}</p>
                    <div className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
                  </div>
                  <div className="flex items-center gap-3 font-mono text-xs text-cyan-400 bg-black/40 px-4 py-2.5 rounded-xl border border-white/5 w-fit shadow-inner">
                    {k.key}
                    <button className="text-foreground/40 hover:text-cyan-400 transition-colors ml-2">
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                
                <div className="flex flex-col lg:items-end">
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Usage Activity</p>
                  <p className="text-xs font-bold text-foreground mt-1">Pulse: {k.lastUsed}</p>
                  <p className="text-[10px] text-muted-foreground font-medium mt-1">Created: {k.created}</p>
                </div>

                <div className="flex items-center gap-3">
                  <Button variant="outline" size="sm" className="rounded-xl font-bold text-[10px] uppercase tracking-widest h-10 px-6 border-white/10 text-foreground hover:bg-black/5 dark:bg-white/5">Manage</Button>
                  <Button variant="ghost" size="sm" className="rounded-xl font-bold text-[10px] uppercase tracking-widest h-10 px-6 text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-colors">Revoke</Button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="glass-card rounded-[2.5rem] p-8 border border-white/5 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-primary/20 transition-colors"></div>
            <h3 className="text-xl font-extrabold mb-3 text-foreground flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-400" /> Security Protocol
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed mb-6">
              Injected authentication headers must follow the Bearer token standard. Never expose these identifiers in public repositories or client-side assets.
            </p>
            <Button variant="outline" size="sm" className="rounded-xl font-bold text-[10px] uppercase tracking-widest bg-black/5 dark:bg-white/5 border-white/10 text-foreground hover:bg-white/10">Documentation</Button>
          </div>
          
          <div className="glass-card bg-black/40 rounded-[2.5rem] p-8 border border-white/5 flex flex-col justify-between relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-400/5 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-cyan-400/10 transition-colors"></div>
            <div>
              <h3 className="text-xl font-extrabold mb-3 text-foreground">Capacity Allocation</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Your <span className="text-cyan-400 font-bold">Architect tier</span> allows for high-density token management.
              </p>
            </div>
            <div className="mt-10 pt-8 border-t border-white/5 flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-3xl font-extrabold text-foreground tracking-tighter">02 / 50</span>
                <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mt-1">Slots Allocated</span>
              </div>
              <div className="h-2 w-32 bg-black/5 dark:bg-white/5 rounded-full overflow-hidden border border-white/5 p-[1px]">
                 <div className="h-full bg-gradient-to-r from-primary to-cyan-500 rounded-full" style={{ width: '4%' }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
