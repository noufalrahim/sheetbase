"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { 
  Shield, 
  Lock, 
  Unlock, 
  Plus, 
  Trash2, 
  Key, 
  Check, 
  Globe,
  Settings
} from "lucide-react";
function Switch({ checked, onCheckedChange, className = "" }: { checked: boolean, onCheckedChange: () => void, className?: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onCheckedChange}
      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${
        checked ? "bg-primary" : "bg-white/10"
      } ${className}`}
    >
      <span
        className={`pointer-events-none block h-4 w-4 rounded-full bg-white shadow-lg ring-0 transition-transform ${
          checked ? "translate-x-4" : "translate-x-0.5"
        }`}
      />
    </button>
  );
}

interface ScopeRule {
  id: string;
  name: string;
  tableScope: string;
  actions: string[];
  status: boolean;
  boundKey: string;
}

export default function PermissionsPage() {
  const [rules, setRules] = useState<ScopeRule[]>([
    { id: "p1", name: "Admin full read-write", tableScope: "*", actions: ["GET", "POST", "PATCH", "DELETE"], status: true, boundKey: "ss_live_fb75a02e..." },
    { id: "p2", name: "Customer Portal Public API", tableScope: "customers", actions: ["GET"], status: true, boundKey: "ss_pub_c902b11e..." },
    { id: "p3", name: "Inventory restocker daemon", tableScope: "products", actions: ["GET", "PATCH"], status: true, boundKey: "ss_live_bc1082df..." },
    { id: "p4", name: "Subscriptions sync webhook", tableScope: "subscriptions", actions: ["POST"], status: false, boundKey: "ss_live_fe40192e..." }
  ]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [newRuleName, setNewRuleName] = useState("");
  const [newRuleTable, setNewRuleTable] = useState("customers");
  const [selectedActions, setSelectedActions] = useState<string[]>(["GET"]);

  const handleToggleRule = (id: string) => {
    setRules(prev => prev.map(r => r.id === id ? { ...r, status: !r.status } : r));
  };

  const handleDeleteRule = (id: string) => {
    setRules(prev => prev.filter(r => r.id !== id));
  };

  const handleCreateRuleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRuleName.trim()) return;

    const newRule: ScopeRule = {
      id: `p_${Math.random()}`,
      name: newRuleName,
      tableScope: newRuleTable,
      actions: selectedActions,
      status: true,
      boundKey: `ss_live_${Math.random().toString(16).substr(2, 8)}...`
    };

    setRules([...rules, newRule]);
    setShowAddModal(false);
    setNewRuleName("");
    setSelectedActions(["GET"]);
  };

  const toggleActionSelection = (act: string) => {
    if (selectedActions.includes(act)) {
      setSelectedActions(prev => prev.filter(a => a !== act));
    } else {
      setSelectedActions(prev => [...prev, act]);
    }
  };

  return (
    <div className="flex-1 p-6 xl:p-8 space-y-6 bg-background text-foreground">
      
      {/* Title */}
      <div className="border-b border-border/50 pb-5 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold tracking-tight flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary" /> Permissions & API Scopes
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">Control row access, allowed REST methods, and granular security policies</p>
        </div>

        <Button 
          onClick={() => setShowAddModal(true)}
          className="h-9 text-xs bg-primary hover:bg-[#0fa472] text-black font-extrabold px-3.5 rounded-lg border-none flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Add scope rule
        </Button>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 font-mono text-xs">
        <div className="p-4 bg-card border border-border rounded-xl space-y-1">
          <p className="text-muted-foreground font-bold">Scope Mode</p>
          <p className="text-foreground text-sm font-extrabold flex items-center gap-1.5 pt-1">
            <Lock className="w-4 h-4 text-primary" /> Key-level strict authorization
          </p>
        </div>
        <div className="p-4 bg-card border border-border rounded-xl space-y-1">
          <p className="text-muted-foreground font-bold">Active Policies</p>
          <p className="text-foreground text-sm font-extrabold pt-1">
            {rules.filter(r => r.status).length} enabled / {rules.length} total
          </p>
        </div>
        <div className="p-4 bg-card border border-rose-500/10 rounded-xl space-y-1 bg-rose-500/5">
          <p className="text-rose-400 font-bold">Unauthenticated Gate</p>
          <p className="text-foreground text-sm font-extrabold flex items-center gap-1.5 pt-1">
            <Globe className="w-4 h-4 text-rose-500" /> Completely Locked (Safe)
          </p>
        </div>
      </div>

      {/* Rules Table */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="p-4 border-b border-border bg-card/60 flex items-center justify-between">
          <h3 className="text-xs font-bold text-foreground uppercase tracking-wider font-mono">Access Control Policies</h3>
          <span className="text-[10px] text-muted-foreground font-mono">Workspace: Acme Pro</span>
        </div>

        <div className="divide-y divide-[#1c1e27]">
          {rules.map(rule => (
            <div key={rule.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-secondary/40 transition-all">
              
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <h4 className={`text-xs font-bold ${rule.status ? 'text-primary' : 'text-muted-foreground line-through'}`}>{rule.name}</h4>
                  
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-black/5 dark:bg-white/5 border border-white/10 text-[9px] font-mono font-bold text-muted-foreground lowercase">
                    sheet: {rule.tableScope}
                  </span>
                </div>

                <div className="flex items-center gap-3 text-[10px] text-muted-foreground font-mono">
                  <span className="flex items-center gap-1"><Key className="w-3.5 h-3.5 text-muted-foreground" /> {rule.boundKey}</span>
                  <span>·</span>
                  <div className="flex items-center gap-1">
                    {rule.actions.map(act => (
                      <span key={act} className="px-1 py-0.2 rounded bg-black/5 dark:bg-white/5 border border-white/5 text-[8px] font-extrabold uppercase text-foreground">{act}</span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between md:justify-end gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-muted-foreground font-mono font-bold uppercase">{rule.status ? "Active" : "Disabled"}</span>
                  <Switch 
                    checked={rule.status} 
                    onCheckedChange={() => handleToggleRule(rule.id)}
                    className="data-[state=checked]:bg-primary"
                  />
                </div>

                <button 
                  onClick={() => handleDeleteRule(rule.id)}
                  className="p-1.5 rounded hover:bg-black/5 dark:bg-white/5 text-muted-foreground hover:text-rose-500 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

            </div>
          ))}
        </div>
      </div>

      {/* Add Policy Modal */}
      <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
        <DialogContent className="bg-card border border-border text-foreground rounded-xl max-w-md">
          <DialogHeader>
            <DialogTitle className="text-sm font-extrabold text-foreground flex items-center gap-1.5">
              <Shield className="w-4.5 h-4.5 text-primary" /> Add Security Policy Scope
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">Restrict REST client operations and scope accesses by tab.</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateRuleSubmit} className="space-y-4 mt-2">
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground font-bold">Policy Rule Name</Label>
              <Input 
                value={newRuleName}
                onChange={(e) => setNewRuleName(e.target.value)}
                placeholder="e.g. Read-only customers portal key"
                className="h-9 border-border bg-secondary focus:border-primary text-xs text-foreground rounded-lg placeholder:text-muted-foreground"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground font-bold">Target Sheet</Label>
                <select 
                  value={newRuleTable}
                  onChange={(e) => setNewRuleTable(e.target.value)}
                  className="w-full h-9 px-2 border border-border bg-secondary text-xs text-foreground rounded-lg focus:border-primary focus:outline-none"
                >
                  <option value="*">All Sheets (*)</option>
                  <option value="customers">Customers</option>
                  <option value="orders">Orders</option>
                  <option value="products">Products</option>
                  <option value="subscriptions">Subscriptions</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground font-bold">API Key Binding</Label>
                <div className="h-9 border border-border bg-secondary text-[10px] text-muted-foreground rounded-lg flex items-center justify-center font-mono font-bold uppercase">
                  Auto-bound Live Key
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-xs text-muted-foreground font-bold">Allowed API Methods</Label>
              <div className="flex gap-2">
                {["GET", "POST", "PATCH", "DELETE"].map(act => {
                  const isSel = selectedActions.includes(act);
                  return (
                    <button 
                      key={act}
                      type="button"
                      onClick={() => toggleActionSelection(act)}
                      className={`flex-1 py-1.5 rounded-lg border text-xs font-extrabold transition-all uppercase font-mono ${
                        isSel 
                          ? "bg-primary/15 text-primary border-primary/30" 
                          : "bg-secondary border-border text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {act}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-border/40">
              <Button 
                type="button" 
                onClick={() => setShowAddModal(false)}
                variant="ghost" 
                className="h-8 text-xs hover:bg-black/5 dark:bg-white/5 border border-border text-foreground px-3"
              >
                Cancel
              </Button>
              <Button 
                type="submit"
                className="h-8 text-xs bg-primary hover:bg-[#0fa472] text-black font-extrabold px-3.5 border-none"
              >
                Create Policy
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

    </div>
  );
}
