"use client";

import { Button } from "@/components/ui/button";
import { 
  Database, 
  Plus, 
  Search,
  ExternalLink,
  Clock,
  MoreVertical,
  Cpu,
  Layers
} from "lucide-react";
import { useState } from "react";

export default function ProjectsPage() {
  const [projects] = useState([
    { id: "1", name: "E-Shop Inventory", sheets: 3, keys: 2, status: "Active", lastSync: "5m ago" },
    { id: "2", name: "Portfolio CMS", sheets: 1, keys: 1, status: "Active", lastSync: "12m ago" },
    { id: "3", name: "Internal HR Tool", sheets: 2, keys: 1, status: "Paused", lastSync: "1h ago" },
  ]);

  return (
    <>
      <header className="h-28 flex items-end pb-6 px-10 sticky top-0 z-20 backdrop-blur-3xl border-b border-white/5 bg-background/50">
        <div className="flex-1">
          <h1 className="font-extrabold text-4xl tracking-tight text-foreground flex items-center gap-3">
            Databases
            <Layers className="w-8 h-8 text-purple-400" />
          </h1>
          <p className="text-sm text-muted-foreground font-medium mt-1">Manage your connected sheet engines and deployment clusters</p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="relative hidden xl:block group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-cyan-400 transition-colors" />
            <input 
              placeholder="Filter databases..." 
              className="pl-11 pr-4 py-3 bg-black/20 border border-white/10 rounded-2xl text-sm w-80 focus:ring-2 focus:ring-cyan-500/50 outline-none transition-all text-foreground placeholder:text-muted-foreground shadow-inner backdrop-blur-md"
            />
          </div>
          <Button size="lg" className="h-12 rounded-2xl bg-gradient-to-r from-primary to-cyan-500 px-6 font-bold text-foreground shadow-lg shadow-primary/20 glow-effect border-none">
            <Plus className="w-5 h-5" /> New Instance
          </Button>
        </div>
      </header>

      <div className="p-10 space-y-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.map((proj) => (
            <div key={proj.id} className="glass-card rounded-[2.5rem] overflow-hidden group hover:border-cyan-500/30 transition-all duration-300 relative">
              <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full blur-2xl -mr-12 -mt-12 group-hover:bg-primary/10 transition-colors"></div>
              
              <div className="p-8 relative z-10">
                <div className="flex items-center justify-between mb-8">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/20 to-cyan-500/20 flex items-center justify-center border border-white/10 transition-all group-hover:scale-110 duration-500">
                    <Database className="w-8 h-8 text-cyan-400" />
                  </div>
                  <div className="flex items-center gap-2">
                     <span className={`text-[10px] px-3 py-1.5 rounded-full font-bold uppercase tracking-widest border ${
                       proj.status === 'Active' 
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                        : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                     }`}>
                       {proj.status}
                     </span>
                     <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-white/10 text-foreground border-none">
                       <MoreVertical className="w-5 h-5" />
                     </Button>
                  </div>
                </div>
                
                <h3 className="font-extrabold text-2xl mb-2 tracking-tight text-foreground">{proj.name}</h3>
                <p className="text-[10px] font-bold text-cyan-400/60 uppercase tracking-widest mb-8 flex items-center gap-2">
                  <Cpu className="w-3 h-3" /> Virtual Instance
                </p>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-black/20 p-5 rounded-2xl border border-white/5 backdrop-blur-sm">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Endpoints</p>
                    <p className="text-2xl font-extrabold text-foreground">{proj.sheets}</p>
                  </div>
                  <div className="bg-black/20 p-5 rounded-2xl border border-white/5 backdrop-blur-sm">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">Auth Keys</p>
                    <p className="text-2xl font-extrabold text-foreground">{proj.keys}</p>
                  </div>
                </div>
              </div>
              
              <div className="px-8 py-5 bg-black/40 flex justify-between items-center border-t border-white/5 group-hover:bg-primary/10 transition-colors duration-500">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Clock className="w-3.5 h-3.5" />
                  <span className="text-[10px] font-bold uppercase tracking-widest">Last Sync: {proj.lastSync}</span>
                </div>
                <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-cyan-400 transition-all transform group-hover:translate-x-1 group-hover:-translate-y-1" />
              </div>
            </div>
          ))}

          <button className="flex flex-col items-center justify-center border-2 border-dashed border-white/10 rounded-[2.5rem] bg-black/5 dark:bg-white/5 hover:bg-white/10 hover:border-cyan-500/50 transition-all p-12 group">
            <div className="w-20 h-20 rounded-full bg-black/5 dark:bg-white/5 flex items-center justify-center mb-6 group-hover:bg-gradient-to-r group-hover:from-primary group-hover:to-cyan-500 transition-all duration-500 border border-white/10 shadow-xl">
              <Plus className="w-10 h-10 text-foreground" />
            </div>
            <h3 className="text-2xl font-extrabold tracking-tight mb-2 text-foreground">Create Instance</h3>
            <p className="text-sm text-muted-foreground font-medium text-center">Provision a new cluster node</p>
          </button>
        </div>
      </div>
    </>
  );
}
