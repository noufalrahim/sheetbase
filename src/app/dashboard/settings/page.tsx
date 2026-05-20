"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  User, 
  Bell, 
  Shield, 
  CreditCard,
  Settings as SettingsIcon,
  Trash2,
  ChevronRight,
  Fingerprint
} from "lucide-react";

export default function SettingsPage() {
  return (
    <div className="p-8 space-y-8 bg-background text-foreground">
      
      {/* Title */}
      <div className="border-b border-border/50 pb-5">
        <h2 className="text-xl font-bold tracking-tight flex items-center gap-2">
          <SettingsIcon className="w-5 h-5 text-primary" /> Configuration
        </h2>
        <p className="text-xs text-muted-foreground mt-0.5">Manage your account preferences and global system variables</p>
      </div>

      <div className="space-y-8 max-w-5xl">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
           
           {/* Sidebar tabs */}
           <div className="lg:col-span-1 space-y-1">
             {[
               { label: "Identity", icon: User, active: true },
               { label: "Alerts", icon: Bell },
               { label: "Subscription", icon: CreditCard },
               { label: "Security", icon: Shield }
             ].map((item, i) => (
               <button key={i} className={`w-full flex items-center justify-between gap-3 px-4 py-3 text-xs font-semibold rounded-xl transition-all group ${item.active ? 'bg-black/5 dark:bg-white/5 text-foreground border border-border' : 'text-muted-foreground hover:bg-black/5 dark:bg-white/5 hover:text-foreground border border-transparent'}`}>
                 <div className="flex items-center gap-3">
                   <item.icon className={`w-4 h-4 ${item.active ? 'text-primary' : 'group-hover:text-primary'}`} />
                   {item.label}
                 </div>
                 {item.active && <ChevronRight className="w-4 h-4 text-primary" />}
               </button>
             ))}
           </div>

           {/* Settings form container */}
           <div className="lg:col-span-3 space-y-6">
             <div className="bg-card border border-border rounded-xl overflow-hidden">
               <div className="p-5 border-b border-border bg-card/60">
                 <h3 className="text-sm font-bold text-foreground flex items-center gap-2.5">
                   <Fingerprint className="w-5 h-5 text-primary" />
                   Identity Metadata
                 </h3>
                 <p className="text-[11px] text-muted-foreground mt-0.5">Configure your administrative credentials and public profile</p>
               </div>
               <div className="p-5 space-y-6 bg-black/10">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                   <div className="space-y-1.5">
                     <Label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground font-mono ml-0.5">Administrative Name</Label>
                     <Input defaultValue="Maya Chen" className="h-10 rounded-lg border-border bg-secondary text-xs font-semibold text-foreground focus:border-primary focus:ring-1 focus:ring-[#10b981]" />
                   </div>
                   <div className="space-y-1.5">
                     <Label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground font-mono ml-0.5">System Email</Label>
                     <Input defaultValue="maya@acme.io" className="h-10 rounded-lg border-border bg-secondary text-xs font-semibold text-foreground focus:border-primary focus:ring-1 focus:ring-[#10b981]" />
                   </div>
                 </div>
                 
                 <div className="pt-2 flex justify-end">
                   <Button className="rounded-lg h-9 px-6 bg-primary hover:bg-[#0fa472] text-black font-bold text-xs border-none">Commit Changes</Button>
                 </div>
               </div>
             </div>

             <div className="bg-card border border-rose-500/20 rounded-xl overflow-hidden">
               <div className="p-5 border-b border-rose-500/10 bg-rose-500/5">
                 <h3 className="text-sm font-bold text-foreground">Advanced Operations</h3>
                 <p className="text-[11px] text-muted-foreground mt-0.5">Critical system actions that impact your infrastructure</p>
               </div>
               <div className="p-5 bg-black/10">
                  <div className="bg-rose-500/5 border border-rose-500/10 p-5 rounded-lg flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="text-left">
                      <p className="font-bold text-sm text-foreground">Purge System Cluster</p>
                      <p className="text-xs text-rose-400/80 mt-0.5">Terminate all instances and deallocate cloud resources permanently.</p>
                    </div>
                    <Button variant="ghost" className="text-rose-400 font-bold uppercase text-[10px] tracking-wider hover:bg-rose-500/15 px-5 h-9 rounded-lg border border-rose-500/20 flex items-center gap-1.5 transition-all">
                      <Trash2 className="w-4 h-4" />
                      Terminate
                    </Button>
                  </div>
               </div>
             </div>
           </div>

        </div>
      </div>

    </div>
  );
}
