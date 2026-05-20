"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { 
  Cpu, 
  Play, 
  Pause, 
  Plus, 
  Sparkles, 
  Zap, 
  Filter, 
  GitBranch, 
  Mail, 
  Globe, 
  X, 
  Activity, 
  CheckCircle2, 
  AlertCircle, 
  Trash2,
  Settings,
  HelpCircle,
  Bell
} from "lucide-react";
import { getMockStore, saveMockStore } from "@/lib/mock-store";

// Inline Custom SVG for Slack to avoid Turbopack import resolution bugs
const SlackIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523 2.528 2.528 0 0 1-2.522-2.523 2.528 2.528 0 0 1 2.522-2.52h2.52v2.52zm1.261 0a2.528 2.528 0 0 1 2.52-2.52h5.043a2.528 2.528 0 0 1 2.522 2.52v5.043a2.528 2.528 0 0 1-2.522 2.52H8.823a2.528 2.528 0 0 1-2.52-2.52v-5.043zM8.823 5.043a2.528 2.528 0 0 1 2.52-2.52 2.528 2.528 0 0 1 2.522 2.52v2.52h-2.522a2.528 2.528 0 0 1-2.52-2.52zm0 1.261a2.528 2.528 0 0 1 2.52 2.52v5.043a2.528 2.528 0 0 1-2.52 2.52H3.8a2.528 2.528 0 0 1-2.522-2.52V8.824a2.528 2.528 0 0 1 2.522-2.52h5.043zm10.135 3.796a2.528 2.528 0 0 1 2.522-2.52 2.528 2.528 0 0 1 2.52 2.52 2.528 2.528 0 0 1-2.52 2.52h-2.522v-2.52zm-1.262 0a2.528 2.528 0 0 1-2.52 2.52h-5.043a2.528 2.528 0 0 1-2.522-2.52V3.8a2.528 2.528 0 0 1 2.522-2.52h5.043a2.528 2.528 0 0 1 2.52 2.52v5.043zm-3.78 10.118a2.528 2.528 0 0 1-2.522 2.52 2.528 2.528 0 0 1-2.52-2.52v-2.52h2.52a2.528 2.528 0 0 1 2.522 2.52zm0-1.262a2.528 2.528 0 0 1-2.522-2.52v-5.043a2.528 2.528 0 0 1 2.522-2.52H20.2a2.528 2.528 0 0 1 2.522 2.52v5.043a2.528 2.528 0 0 1-2.522 2.52h-5.043z" />
  </svg>
);

interface StepNode {
  id: string;
  type: "trigger" | "filter" | "ai" | "branch" | "action";
  title: string;
  subtitle: string;
  colorClass: string;
  number: string;
  icon: any;
  actionDetails?: {
    type: "slack" | "email" | "webhook";
    target: string;
  }[];
}

interface AutomationFlow {
  id: string;
  name: string;
  editedTime: string;
  editedBy: string;
  status: "active" | "paused" | "error";
  runs: string;
  failed: string;
  successRate: string;
  nodes: StepNode[];
}

export default function AutomationsPage() {
  const [automations, setAutomations] = useState<AutomationFlow[]>([
    {
      id: "aut_1",
      name: "New enterprise signup",
      editedTime: "2h ago",
      editedBy: "Maya Chen",
      status: "active",
      runs: "412",
      failed: "1",
      successRate: "99.7%",
      nodes: [
        { id: "n1", type: "trigger", title: "When row inserted", subtitle: "table: customers", colorClass: "border-primary/30 bg-primary/5 text-primary", number: "01", icon: Zap },
        { id: "n2", type: "filter", title: "Filter rows", subtitle: "plan = Enterprise · mrr > 1000", colorClass: "border-blue-500/30 bg-blue-500/5 text-blue-400", number: "02", icon: Filter },
        { id: "n3", type: "ai", title: "AI: Classify intent", subtitle: "model: gpt-mini · 4 categories", colorClass: "border-purple-500/30 bg-purple-500/5 text-purple-400", number: "03", icon: Sparkles },
        {
          id: "n4",
          type: "branch",
          title: "Branch by category",
          subtitle: "high / medium / low",
          colorClass: "border-amber-500/30 bg-amber-500/5 text-amber-400",
          number: "04",
          icon: GitBranch,
          actionDetails: [
            { type: "slack", target: "#sales-alerts" },
            { type: "email", target: "via Resend" },
            { type: "webhook", target: "api.acme.io/notify" }
          ]
        }
      ]
    },
    {
      id: "aut_2",
      name: "Daily MRR digest",
      editedTime: "8h ago",
      editedBy: "Maya Chen",
      status: "active",
      runs: "31",
      failed: "0",
      successRate: "100%",
      nodes: [
        { id: "n5", type: "trigger", title: "Schedule trigger", subtitle: "every day at 9:00 AM", colorClass: "border-primary/30 bg-primary/5 text-primary", number: "01", icon: Zap },
        { id: "n6", type: "ai", title: "AI: Summarize metrics", subtitle: "model: gpt-4o · 12 fields", colorClass: "border-purple-500/30 bg-purple-500/5 text-purple-400", number: "02", icon: Sparkles },
        {
          id: "n7",
          type: "branch",
          title: "Send digest report",
          subtitle: "marketing / management",
          colorClass: "border-amber-500/30 bg-amber-500/5 text-amber-400",
          number: "03",
          icon: GitBranch,
          actionDetails: [
            { type: "slack", target: "#finance-updates" }
          ]
        }
      ]
    },
    {
      id: "aut_3",
      name: "Churn risk → CRM",
      editedTime: "2d ago",
      editedBy: "Maya Chen",
      status: "paused",
      runs: "88",
      failed: "0",
      successRate: "100%",
      nodes: [
        { id: "n8", type: "trigger", title: "When row updated", subtitle: "table: subscriptions", colorClass: "border-primary/30 bg-primary/5 text-primary", number: "01", icon: Zap },
        { id: "n9", type: "filter", title: "Filter rows", subtitle: "status = active · score < 40", colorClass: "border-blue-500/30 bg-blue-500/5 text-blue-400", number: "02", icon: Filter },
        {
          id: "n10",
          type: "branch",
          title: "POST webhook",
          subtitle: "api.hubspot.com/deals",
          colorClass: "border-amber-500/30 bg-amber-500/5 text-amber-400",
          number: "03",
          icon: GitBranch,
          actionDetails: [
            { type: "webhook", target: "api.hubspot.com/deals" }
          ]
        }
      ]
    },
    {
      id: "aut_4",
      name: "Low inventory restock",
      editedTime: "12m ago",
      editedBy: "System",
      status: "active",
      runs: "1,248",
      failed: "4",
      successRate: "99.6%",
      nodes: [
        { id: "n11", type: "trigger", title: "When row updated", subtitle: "table: products", colorClass: "border-primary/30 bg-primary/5 text-primary", number: "01", icon: Zap },
        { id: "n12", type: "filter", title: "Filter rows", subtitle: "stock < 10", colorClass: "border-blue-500/30 bg-blue-500/5 text-blue-400", number: "02", icon: Filter },
        {
          id: "n13",
          type: "branch",
          title: "POST webhook",
          subtitle: "api.inventory.io/restock",
          colorClass: "border-amber-500/30 bg-amber-500/5 text-amber-400",
          number: "03",
          icon: GitBranch,
          actionDetails: [
            { type: "webhook", target: "api.inventory.io/restock" },
            { type: "slack", target: "#ops-alerts" }
          ]
        }
      ]
    },
    {
      id: "aut_5",
      name: "Stripe refund sync",
      editedTime: "1h ago",
      editedBy: "System",
      status: "error",
      runs: "24",
      failed: "2",
      successRate: "91.6%",
      nodes: [
        { id: "n14", type: "trigger", title: "Custom webhook", subtitle: "stripe.refund.created", colorClass: "border-primary/30 bg-primary/5 text-primary", number: "01", icon: Zap },
        { id: "n15", type: "filter", title: "Filter rows", subtitle: "amount > 500", colorClass: "border-blue-500/30 bg-blue-500/5 text-blue-400", number: "02", icon: Filter },
        {
          id: "n16",
          type: "branch",
          title: "Send refund alert",
          subtitle: "via Resend",
          colorClass: "border-amber-500/30 bg-amber-500/5 text-amber-400",
          number: "03",
          icon: GitBranch,
          actionDetails: [
            { type: "email", target: "via Resend" }
          ]
        }
      ]
    }
  ]);

  const [activeId, setActiveId] = useState<string>("aut_1");
  const [pulseNodeId, setPulseNodeId] = useState<string | null>(null);
  const [history, setHistory] = useState([
    { id: "h1", name: "New enterprise signup", time: "2m ago", latency: "412ms", success: true },
    { id: "h2", name: "Low inventory restock", time: "12m ago", latency: "1.2s", success: true },
    { id: "h3", name: "Stripe refund sync", time: "1h ago", latency: "8.4s", success: false },
    { id: "h4", name: "Daily MRR digest", time: "5h ago", latency: "2.1s", success: true },
    { id: "h5", name: "New enterprise signup", time: "9h ago", latency: "380ms", success: true },
    { id: "h6", name: "Low inventory restock", time: "11h ago", latency: "1.4s", success: true }
  ]);

  // Dialog forms
  const [showNewModal, setShowNewModal] = useState(false);
  const [newFlowName, setNewFlowName] = useState("");
  const [showAiModal, setShowAiModal] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiGenerating, setAiGenerating] = useState(false);

  // Active Flow Object
  const currentFlow = automations.find(a => a.id === activeId) || automations[0];

  // Pause / Resume flow
  const handleTogglePause = () => {
    setAutomations(prev => prev.map(a => {
      if (a.id === activeId) {
        const nextStatus = a.status === "active" ? "paused" : "active";
        return { ...a, status: nextStatus };
      }
      return a;
    }));
  };

  // Pulse simulation triggers
  const handleTestRun = () => {
    if (pulseNodeId) return; // already running

    const nodes = currentFlow.nodes;
    let i = 0;

    const runNext = () => {
      if (i < nodes.length) {
        setPulseNodeId(nodes[i].id);
        i++;
        setTimeout(runNext, 700);
      } else {
        // complete simulation & append run log
        setPulseNodeId(null);
        const newRun = {
          id: Math.random().toString(),
          name: currentFlow.name,
          time: "Just now",
          latency: `${Math.floor(Math.random() * 300) + 120}ms`,
          success: currentFlow.status !== "error"
        };
        setHistory([newRun, ...history]);

        // increment run counts in state
        setAutomations(prev => prev.map(a => {
          if (a.id === currentFlow.id) {
            return { ...a, runs: String(Number(a.runs.replace(/,/g, "")) + 1) };
          }
          return a;
        }));
      }
    };

    runNext();
  };

  // Create clean new automation
  const handleCreateAutomationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFlowName.trim()) return;

    const newFlow: AutomationFlow = {
      id: `aut_${Math.random().toString()}`,
      name: newFlowName,
      editedTime: "Just now",
      editedBy: "Maya Chen",
      status: "active",
      runs: "0",
      failed: "0",
      successRate: "100%",
      nodes: [
        { id: `n_${Math.random()}`, type: "trigger", title: "When row inserted", subtitle: "table: customers", colorClass: "border-primary/30 bg-primary/5 text-primary", number: "01", icon: Zap },
        {
          id: `n_${Math.random()}`,
          type: "branch",
          title: "Send notification",
          subtitle: "slack webhook",
          colorClass: "border-amber-500/30 bg-amber-500/5 text-amber-400",
          number: "02",
          icon: GitBranch,
          actionDetails: [
            { type: "slack", target: "#alerts" }
          ]
        }
      ]
    };

    setAutomations([newFlow, ...automations]);
    setActiveId(newFlow.id);
    setShowNewModal(false);
    setNewFlowName("");
  };

  // AI Generation simulation
  const handleAiGenerateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim()) return;

    setAiGenerating(true);

    setTimeout(() => {
      // Create new AI generated workflow based on input
      const p = aiPrompt.toLowerCase();
      let generatedName = "AI: Smart Auto-sync Flow";
      let steps: StepNode[] = [];

      if (p.includes("slack") || p.includes("alert")) {
        generatedName = "AI: Discord & Slack Alerter";
        steps = [
          { id: "ai_s1", type: "trigger", title: "When row inserted", subtitle: "table: orders", colorClass: "border-primary/30 bg-primary/5 text-primary", number: "01", icon: Zap },
          { id: "ai_s2", type: "filter", title: "Filter rows", subtitle: "amount > 100", colorClass: "border-blue-500/30 bg-blue-500/5 text-blue-400", number: "02", icon: Filter },
          {
            id: "ai_s3",
            type: "branch",
            title: "Notify Sales channels",
            subtitle: "multiple webhooks",
            colorClass: "border-amber-500/30 bg-amber-500/5 text-amber-400",
            number: "03",
            icon: GitBranch,
            actionDetails: [
              { type: "slack", target: "#sales-activity" },
              { type: "webhook", target: "api.discord.gg" }
            ]
          }
        ];
      } else {
        generatedName = "AI: Smart CRM Sync";
        steps = [
          { id: "ai_s1", type: "trigger", title: "When row updated", subtitle: "table: customers", colorClass: "border-primary/30 bg-primary/5 text-primary", number: "01", icon: Zap },
          { id: "ai_s2", type: "ai", title: "AI: Enrich details", subtitle: "model: gpt-mini · enrich schema", colorClass: "border-purple-500/30 bg-purple-500/5 text-purple-400", number: "02", icon: Sparkles },
          {
            id: "ai_s3",
            type: "branch",
            title: "POST CRM webhook",
            subtitle: "sync database",
            colorClass: "border-amber-500/30 bg-amber-500/5 text-amber-400",
            number: "03",
            icon: GitBranch,
            actionDetails: [
              { type: "webhook", target: "api.hubspot.com" }
            ]
          }
        ];
      }

      const newAiFlow: AutomationFlow = {
        id: `aut_${Math.random().toString()}`,
        name: generatedName,
        editedTime: "Just now",
        editedBy: "Sheetserver AI",
        status: "active",
        runs: "0",
        failed: "0",
        successRate: "100%",
        nodes: steps
      };

      setAutomations([newAiFlow, ...automations]);
      setActiveId(newAiFlow.id);
      setAiGenerating(false);
      setShowAiModal(false);
      setAiPrompt("");
    }, 1800);
  };

  // Editable Name change support
  const handleRenameFlow = (newName: string) => {
    setAutomations(prev => prev.map(a => {
      if (a.id === activeId) {
        return { ...a, name: newName };
      }
      return a;
    }));
  };

  return (
    <div className="flex-1 flex flex-col xl:flex-row bg-background min-h-[calc(100vh-4rem)] text-foreground">
      
      {/* Visual Canvas Block (Left / Center) */}
      <div className="flex-1 flex flex-col p-6 xl:p-8 space-y-6 border-b xl:border-b-0 xl:border-r border-border overflow-y-auto custom-scrollbar">
        
        {/* Page Title & Overview Stats */}
        <div className="border-b border-border/50 pb-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight">Automations</h2>
            <p className="text-xs text-muted-foreground mt-0.5">Build workflows triggered by sheet changes</p>
            
            {/* Horizontal Mini Badges */}
            <div className="flex items-center gap-2 mt-3">
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-primary/10 border border-primary/25 text-[10px] text-primary font-mono font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                {automations.filter(a => a.status === "active").length} running
              </span>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-black/5 dark:bg-white/5 border border-white/10 text-[10px] text-muted-foreground font-mono font-bold">
                {automations.length} total
              </span>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-primary/15 text-primary text-[10px] font-mono font-bold">
                99.6% success
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button 
              onClick={() => setShowAiModal(true)}
              variant="outline" 
              className="h-9 text-xs bg-secondary/50 border-border text-foreground hover:bg-black/5 dark:bg-white/5 font-semibold rounded-lg flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-primary" />
              Generate with AI
            </Button>
            
            <Button 
              onClick={() => setShowNewModal(true)}
              className="h-9 text-xs bg-primary hover:bg-[#0fa472] text-black font-extrabold px-3.5 rounded-lg border-none flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              New automation
            </Button>
          </div>
        </div>

        {/* Current Active Automation Details */}
        <div className="flex items-center justify-between bg-card border border-border/60 rounded-xl p-4">
          <div className="space-y-1">
            <input 
              value={currentFlow.name}
              onChange={(e) => handleRenameFlow(e.target.value)}
              className="bg-transparent hover:bg-black/5 dark:bg-white/5 focus:bg-black/5 dark:bg-white/5 border-none focus:outline-none rounded text-base font-extrabold text-foreground px-1.5 py-0.5 w-64 md:w-80 cursor-text"
              title="Click to rename"
            />
            <p className="text-[10px] text-muted-foreground pl-1.5">Last edited {currentFlow.editedTime} by {currentFlow.editedBy}</p>
          </div>

          <div className="flex items-center gap-2">
            {/* Pause / Resume Button */}
            <Button 
              onClick={handleTogglePause}
              variant="ghost" 
              className="h-8 text-xs border border-border hover:bg-black/5 dark:bg-white/5 text-foreground font-bold px-3 rounded-lg flex items-center gap-1.5"
            >
              {currentFlow.status === "active" ? (
                <>
                  <Pause className="w-3 h-3 text-amber-400" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="w-3 h-3 text-primary" />
                  Resume
                </>
              )}
            </Button>

            {/* Test Run Button */}
            <Button 
              onClick={handleTestRun}
              disabled={pulseNodeId !== null}
              className="h-8 text-xs bg-primary/10 hover:bg-primary/25 border border-primary/30 text-primary font-bold px-3.5 rounded-lg flex items-center gap-1.5 transition-all"
            >
              <Play className="w-3 h-3 fill-[#10b981]" />
              Test run
            </Button>
          </div>
        </div>

        {/* Visual Graph Diagram Flow Canvas */}
        <div className="relative rounded-xl border border-border/60 bg-background p-8 min-h-[500px] flex flex-col items-center justify-start overflow-hidden shadow-inner"
          style={{
            backgroundImage: "radial-gradient(circle, #13151c 1px, transparent 1px)",
            backgroundSize: "20px 20px"
          }}
        >
          {/* Node Grid Layout */}
          <div className="flex flex-col items-center w-full max-w-xl space-y-7 relative z-10">
            
            {currentFlow.nodes.map((node, index) => {
              const NodeIcon = node.icon;
              const isPulsing = pulseNodeId === node.id;
              
              return (
                <div key={node.id} className="flex flex-col items-center w-full relative">
                  
                  {/* Top connector line for all except first */}
                  {index > 0 && (
                    <div className="w-0.5 h-7 bg-border absolute -top-7 flex items-center justify-center">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary/40" />
                    </div>
                  )}

                  {/* Node Card */}
                  <div className={`w-full max-w-md p-3.5 rounded-xl border flex items-center justify-between transition-all duration-300 ${node.colorClass} ${
                    isPulsing 
                      ? "ring-2 ring-[#10b981] scale-105 shadow-[0_0_15px_rgba(16,185,129,0.2)] border-primary" 
                      : "shadow-lg"
                  }`}>
                    <div className="flex items-center gap-3.5">
                      <div className="p-2 rounded-lg bg-black/5 dark:bg-white/5 border border-white/10 flex items-center justify-center">
                        <NodeIcon className="w-4 h-4" />
                      </div>
                      
                      <div className="space-y-0.5">
                        <h4 className="text-xs font-extrabold text-foreground tracking-wide">{node.title}</h4>
                        <p className="text-[10px] text-muted-foreground font-mono">{node.subtitle}</p>
                      </div>
                    </div>

                    <span className="text-[10px] font-mono text-muted-foreground font-bold bg-black/5 dark:bg-white/5 px-2 py-0.5 rounded border border-white/5">
                      {node.number}
                    </span>
                  </div>

                  {/* Branch parallel flow section under Step 4 */}
                  {node.type === "branch" && node.actionDetails && (
                    <div className="w-full flex flex-col items-center mt-7 relative">
                      
                      {/* Stem from parent down */}
                      <div className="w-0.5 h-7 bg-border absolute -top-7 flex items-center justify-center">
                        <div className="w-1.5 h-1.5 rounded-full bg-primary/40" />
                      </div>

                      {/* Horizontal connecting bar over children */}
                      {node.actionDetails.length > 1 && (
                        <div className="absolute top-0 h-0.5 bg-border"
                          style={{
                            width: node.actionDetails.length === 3 ? "66%" : "50%"
                          }}
                        />
                      )}

                      {/* Parallel Cards Grid */}
                      <div className={`grid gap-4 w-full pt-4 relative ${
                        node.actionDetails.length === 3 
                          ? "grid-cols-1 sm:grid-cols-3" 
                          : node.actionDetails.length === 2 
                            ? "grid-cols-1 sm:grid-cols-2 max-w-lg" 
                            : "grid-cols-1 max-w-sm"
                      }`}>
                        {node.actionDetails.map((act, aIdx) => {
                          const isActPulsing = isPulsing;
                          let actBg = "border-teal-500/20 bg-teal-500/5 text-teal-400";
                          let ActIcon: any = SlackIcon;

                          if (act.type === "email") {
                            actBg = "border-blue-500/20 bg-blue-500/5 text-blue-400";
                            ActIcon = Mail;
                          } else if (act.type === "webhook") {
                            actBg = "border-rose-500/20 bg-rose-500/5 text-rose-400";
                            ActIcon = Globe;
                          }

                          return (
                            <div key={aIdx} className="flex flex-col items-center relative">
                              {/* Stem above child */}
                              <div className="w-0.5 h-4 bg-border absolute -top-4" />

                              <div className={`w-full p-3 rounded-xl border flex items-center gap-2.5 transition-all duration-300 ${actBg} ${
                                isActPulsing ? "ring-1 ring-[#10b981] scale-102" : ""
                              }`}>
                                <div className="p-1.5 rounded-lg bg-black/5 dark:bg-white/5 border border-white/5 flex items-center justify-center">
                                  <ActIcon className="w-3.5 h-3.5" />
                                </div>
                                <div className="space-y-0.5 text-left min-w-0">
                                  <h5 className="text-[10px] font-bold text-foreground truncate uppercase tracking-wider">
                                    {act.type === "slack" ? "Send Slack Message" : act.type === "email" ? "Send welcome email" : "POST Webhook"}
                                  </h5>
                                  <p className="text-[9px] text-muted-foreground font-mono truncate">{act.target}</p>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                </div>
              );
            })}

            {/* Dotted Connection to final add step button */}
            <div className="w-full flex flex-col items-center pt-2 relative">
              <div className="w-0.5 h-6 border-l border-dashed border-border absolute -top-1" />
              
              <button className="h-7 text-[10px] border border-dashed border-border hover:border-primary/50 bg-card/40 hover:bg-black/5 dark:bg-white/5 text-muted-foreground hover:text-foreground px-3 rounded-lg font-mono flex items-center gap-1.5 transition-all">
                <Plus className="w-3 h-3" />
                Add step
              </button>
            </div>

          </div>

        </div>

      </div>

      {/* Sidebar Panel (Right) - All Automations & Logs */}
      <div className="w-full xl:w-96 p-6 xl:p-8 space-y-6 flex flex-col overflow-y-auto custom-scrollbar">
        
        {/* All Automations */}
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-border/50 pb-2">
            <h3 className="text-xs font-extrabold text-muted-foreground uppercase tracking-wider font-mono">All automations</h3>
            <span className="text-[9px] text-primary font-mono font-bold bg-primary/15 px-1.5 py-0.5 rounded">Active cluster</span>
          </div>

          <div className="space-y-2">
            {automations.map((aut) => {
              const isActive = aut.id === activeId;
              let statusColor = "bg-primary/10 text-primary border-primary/25";
              if (aut.status === "paused") statusColor = "bg-black/5 dark:bg-white/5 text-muted-foreground border-white/10";
              if (aut.status === "error") statusColor = "bg-rose-500/10 text-rose-400 border-rose-500/25";

              return (
                <div 
                  key={aut.id}
                  onClick={() => setActiveId(aut.id)}
                  className={`p-3 rounded-xl border cursor-pointer transition-all ${
                    isActive 
                      ? "bg-primary/5 border-primary/30 shadow-inner" 
                      : "bg-card/60 border-border hover:bg-secondary"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <h4 className={`text-xs font-bold ${isActive ? "text-primary" : "text-foreground"}`}>{aut.name}</h4>
                    
                    <span className={`text-[8px] px-1.5 py-0.5 rounded border uppercase font-mono font-bold ${statusColor}`}>
                      {aut.status}
                    </span>
                  </div>

                  <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-border/40 text-[9px] font-mono text-muted-foreground">
                    <span>{aut.runs} runs · {aut.failed} failed</span>
                    <span className="font-bold">{aut.editedTime}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Execution History */}
        <div className="space-y-4 pt-2">
          <div className="flex items-center justify-between border-b border-border/50 pb-2">
            <h3 className="text-xs font-extrabold text-muted-foreground uppercase tracking-wider font-mono">Execution history</h3>
            <span className="text-[9px] text-muted-foreground font-mono">Real-time stream</span>
          </div>

          <div className="space-y-2 max-h-[300px] overflow-y-auto custom-scrollbar pr-1">
            {history.map((hLog) => (
              <div key={hLog.id} className="flex items-center justify-between p-2.5 rounded-lg bg-card/50 border border-border/50 font-mono text-[9px]">
                <div className="flex items-center gap-2 min-w-0">
                  {hLog.success ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                  ) : (
                    <AlertCircle className="w-3.5 h-3.5 text-rose-500 flex-shrink-0" />
                  )}
                  <span className="text-foreground font-bold truncate">{hLog.name}</span>
                </div>
                
                <div className="flex items-center gap-2 text-muted-foreground flex-shrink-0 ml-2">
                  <span>{hLog.latency}</span>
                  <span>·</span>
                  <span>{hLog.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Modal Dialog for New Automation */}
      <Dialog open={showNewModal} onOpenChange={setShowNewModal}>
        <DialogContent className="bg-card border border-border text-foreground rounded-xl max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-sm font-extrabold text-foreground">Create Automation Workflow</DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">Define trigger sheets and custom webhook mutations.</DialogDescription>
          </DialogHeader>
          
          <form onSubmit={handleCreateAutomationSubmit} className="space-y-4 mt-2">
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground font-bold">Automation Name</Label>
              <Input 
                value={newFlowName}
                onChange={(e) => setNewFlowName(e.target.value)}
                placeholder="e.g. Alert Slack on Churn"
                className="h-9 border-border bg-secondary focus:border-primary text-xs text-foreground rounded-lg placeholder:text-muted-foreground"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button 
                type="button" 
                onClick={() => setShowNewModal(false)}
                variant="ghost" 
                className="h-8 text-xs hover:bg-black/5 dark:bg-white/5 border border-border text-foreground px-3"
              >
                Cancel
              </Button>
              <Button 
                type="submit"
                className="h-8 text-xs bg-primary hover:bg-[#0fa472] text-black font-extrabold px-3.5 border-none"
              >
                Create Flow
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Modal Dialog for AI Automation Generation */}
      <Dialog open={showAiModal} onOpenChange={setShowAiModal}>
        <DialogContent className="bg-card border border-border text-foreground rounded-xl max-w-md">
          <DialogHeader>
            <DialogTitle className="text-sm font-extrabold text-foreground flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-primary" />
              Generate Automation with AI
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">Describe your sync workflow in plain English and our AI agent will compile it.</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleAiGenerateSubmit} className="space-y-4 mt-2">
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground font-bold">Describe your trigger, filter, and action requirements</Label>
              <textarea 
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="e.g. When a new row is added to products, if stock is less than 10, predict score with gpt-mini and send a Slack message to #sales-alerts and a webhook to Resend."
                className="w-full h-24 p-2.5 border border-border bg-secondary focus:border-primary text-xs text-foreground rounded-lg placeholder:text-muted-foreground resize-none focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-border/40">
              <span className="text-[10px] text-muted-foreground">Supported: Slack, Email, Webhooks, Filters</span>
              
              <div className="flex items-center gap-2">
                <Button 
                  type="button" 
                  onClick={() => setShowAiModal(false)}
                  variant="ghost" 
                  className="h-8 text-xs hover:bg-black/5 dark:bg-white/5 border border-border text-foreground px-3"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit"
                  disabled={aiGenerating}
                  className="h-8 text-xs bg-primary hover:bg-[#0fa472] text-black font-extrabold px-3.5 border-none flex items-center gap-1.5"
                >
                  {aiGenerating ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-black/35 border-t-black rounded-full animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 fill-black" />
                      Generate workflow
                    </>
                  )}
                </Button>
              </div>
            </div>
          </form>
        </DialogContent>
      </Dialog>

    </div>
  );
}
