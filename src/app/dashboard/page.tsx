"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { 
  Plus, 
  Database, 
  Activity,
  ArrowUpRight,
  TrendingUp,
  Clock,
  Zap,
  Cpu,
  Star,
  CheckCircle,
  AlertTriangle,
  RefreshCw,
  MoreHorizontal
} from "lucide-react";
import Link from "next/link";
import { getMockStore, CustomerRow } from "@/lib/mock-store";

export default function DashboardPage() {
  const [sheetsList, setSheetsList] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalSheets: 0,
    totalRows: 0,
    totalLogs: 0
  });

  const fetchSheets = async () => {
    try {
      const res = await fetch("/api/sheets");
      if (res.ok) {
        const data = await res.json();
        setSheetsList(data.sheets || []);
      }
    } catch (err) {
      console.error("Error loading sheets:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const res = await fetch("/api/analytics");
      if (res.ok) {
        const data = await res.json();
        setStats({
          totalSheets: data.totalSheets,
          totalRows: data.totalRows,
          totalLogs: data.totalLogs
        });
        if (data.logs && data.logs.length > 0) {
          setAuditLogs(data.logs);
        }
      }
    } catch (err) {
      console.error("Error loading analytics:", err);
    }
  };

  useEffect(() => {
    const store = getMockStore();
    setCustomers(store.customers);
    setAuditLogs(store.auditLogs);
    
    fetchSheets();
    fetchAnalytics();
    
    const handleUpdate = () => {
      fetchSheets();
      fetchAnalytics();
    };

    window.addEventListener("connected-sheets-updated", handleUpdate);
    return () => window.removeEventListener("connected-sheets-updated", handleUpdate);
  }, []);

  const triggerConnectModal = () => {
    window.dispatchEvent(new Event("open-connect-sheet-modal"));
  };

  return (
    <div className="p-8 space-y-8 bg-background text-foreground">
      
      {/* Page Title & Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground font-sans">Dashboard</h1>
          <p className="text-xs text-muted-foreground mt-1">Overview of your connected sheets and API activity</p>
        </div>
        
        <Button 
          onClick={triggerConnectModal} 
          className="h-10 rounded-lg bg-primary hover:bg-[#0fa472] text-black font-bold text-xs flex items-center gap-2 border-none transition-all shadow-[0_0_20px_rgba(16,185,129,0.2)]"
        >
          <Plus className="w-4 h-4" /> Connect sheet
        </Button>
      </div>

      {/* Row of 4 Telemetry Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        
        {/* Connected Sheets count */}
        <div className="p-5 bg-card border border-border rounded-xl relative overflow-hidden group">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-[10px] font-bold uppercase tracking-wider font-mono">Connected Sheets</span>
            <Database className="w-4 h-4 text-muted-foreground" />
          </div>
          <div className="mt-3">
            <span className="text-3xl font-bold font-sans tracking-tight">
              {isLoading ? "..." : sheetsList.length}
            </span>
            <p className="text-[10px] text-muted-foreground mt-1 font-medium">real-time sync nodes</p>
          </div>
        </div>

        {/* Total Rows */}
        <div className="p-5 bg-card border border-border rounded-xl relative overflow-hidden group">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-[10px] font-bold uppercase tracking-wider font-mono">Total Rows</span>
            <TrendingUp className="w-4 h-4 text-muted-foreground" />
          </div>
          <div className="mt-3">
            <span className="text-3xl font-bold font-sans tracking-tight">{isLoading ? "..." : stats.totalRows.toLocaleString()}</span>
            <p className="text-[10px] text-primary mt-1 font-semibold">real-time row count</p>
          </div>
        </div>

        {/* API Requests */}
        <div className="p-5 bg-card border border-border rounded-xl relative overflow-hidden group">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-[10px] font-bold uppercase tracking-wider font-mono">Total API Requests</span>
            <Zap className="w-4 h-4 text-muted-foreground" />
          </div>
          <div className="mt-3">
            <span className="text-3xl font-bold font-sans tracking-tight">{isLoading ? "..." : stats.totalLogs.toLocaleString()}</span>
            <p className="text-[10px] text-primary mt-1 font-semibold">all-time requests log</p>
          </div>
        </div>

        {/* Active Automations */}
        <div className="p-5 bg-card border border-border rounded-xl relative overflow-hidden group">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-[10px] font-bold uppercase tracking-wider font-mono">Active Automations</span>
            <Cpu className="w-4 h-4 text-muted-foreground" />
          </div>
          <div className="mt-3">
            <span className="text-3xl font-bold font-sans tracking-tight">38</span>
            <p className="text-[10px] text-muted-foreground mt-1 font-medium">of 42 healthy</p>
          </div>
        </div>

      </div>

      {/* Main Charts & Analytics Visual Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        
        {/* API Requests spline area chart */}
        <div className="xl:col-span-2 p-6 bg-card border border-border rounded-xl flex flex-col justify-between">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h3 className="text-sm font-bold text-foreground">API requests</h3>
              <p className="text-[10px] text-muted-foreground mt-0.5">Last 24 hours · all endpoints</p>
            </div>
            
            <div className="flex gap-2">
              <span className="text-[10px] font-mono font-bold bg-secondary border border-border px-2 py-0.5 rounded text-muted-foreground">
                REST · <span className="text-foreground">142k</span>
              </span>
              <span className="text-[10px] font-mono font-bold bg-secondary border border-border px-2 py-0.5 rounded text-muted-foreground">
                GraphQL · <span className="text-foreground">42k</span>
              </span>
            </div>
          </div>

          <div className="relative h-44 w-full mt-2">
            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
              <div className="w-full border-t border-border/40 text-[9px] text-muted-foreground/45 pl-1 pt-1 font-mono">3800</div>
              <div className="w-full border-t border-border/40 text-[9px] text-muted-foreground/45 pl-1 pt-1 font-mono">2850</div>
              <div className="w-full border-t border-border/40 text-[9px] text-muted-foreground/45 pl-1 pt-1 font-mono">1900</div>
              <div className="w-full border-t border-border/40 text-[9px] text-muted-foreground/45 pl-1 pt-1 font-mono">950</div>
              <div className="w-full border-t border-border/40 text-[9px] text-muted-foreground/45 pl-1 pt-1 font-mono">0</div>
            </div>

            <svg viewBox="0 0 100 35" className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0.00" />
                </linearGradient>
              </defs>
              
              <line x1="0" y1="0" x2="0" y2="35" stroke="#1c1e27" strokeWidth="0.1" />
              <line x1="20" y1="0" x2="20" y2="35" stroke="#1c1e27" strokeWidth="0.1" />
              <line x1="40" y1="0" x2="40" y2="35" stroke="#1c1e27" strokeWidth="0.1" />
              <line x1="60" y1="0" x2="60" y2="35" stroke="#1c1e27" strokeWidth="0.1" />
              <line x1="80" y1="0" x2="80" y2="35" stroke="#1c1e27" strokeWidth="0.1" />
              <line x1="100" y1="0" x2="100" y2="35" stroke="#1c1e27" strokeWidth="0.1" />

              <path 
                d="M 0,22 Q 10,14 20,18 Q 30,22 40,28 Q 50,30 60,18 Q 70,10 80,24 Q 90,26 100,20 L 100,35 L 0,35 Z" 
                fill="url(#areaGrad)" 
              />
              <path 
                d="M 0,22 Q 10,14 20,18 Q 30,22 40,28 Q 50,30 60,18 Q 70,10 80,24 Q 90,26 100,20" 
                fill="none" 
                stroke="#10b981" 
                strokeWidth="0.8" 
                strokeLinecap="round"
              />
            </svg>
          </div>
          
          <div className="flex justify-between items-center text-[10px] text-muted-foreground mt-4 font-mono px-1">
            <span>0:00</span>
            <span>4:00</span>
            <span>8:00</span>
            <span>12:00</span>
            <span>16:00</span>
            <span>20:00</span>
          </div>

        </div>

        {/* Automation Runs bar chart */}
        <div className="p-6 bg-card border border-border rounded-xl flex flex-col justify-between">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-foreground">Automation runs</h3>
              <p className="text-[10px] text-muted-foreground mt-0.5">7 day execution history</p>
            </div>
            <span className="text-[9px] font-mono font-bold bg-primary/10 text-primary border border-primary/25 px-1.5 py-0.5 rounded">
              99.8% success
            </span>
          </div>

          <div className="relative h-44 w-full flex items-end justify-between px-3 mt-3">
            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none z-0">
              <div className="w-full border-t border-border/40 text-[8px] text-muted-foreground/30 text-right pr-1 pt-0.5">800</div>
              <div className="w-full border-t border-border/40 text-[8px] text-muted-foreground/30 text-right pr-1 pt-0.5">600</div>
              <div className="w-full border-t border-border/40 text-[8px] text-muted-foreground/30 text-right pr-1 pt-0.5">400</div>
              <div className="w-full border-t border-border/40 text-[8px] text-muted-foreground/30 text-right pr-1 pt-0.5">200</div>
              <div className="w-full border-t border-border/40 text-[8px] text-muted-foreground/30 text-right pr-1 pt-0.5">0</div>
            </div>

            {[
              { day: "M", height: "h-[50%]" },
              { day: "T", height: "h-[62%]" },
              { day: "W", height: "h-[70%]" },
              { day: "T", height: "h-[65%]" },
              { day: "F", height: "h-[85%]" },
              { day: "S", height: "h-[45%]" },
              { day: "S", height: "h-[60%]" },
            ].map((bar, idx) => (
              <div key={idx} className="flex flex-col items-center gap-2 w-7 z-10">
                <div className={`w-3.5 ${bar.height} bg-primary rounded-sm shadow-[0_0_12px_rgba(16,185,129,0.35)] hover:bg-[#0fa472] transition-colors`} />
                <span className="text-[10px] text-muted-foreground font-semibold font-mono">{bar.day}</span>
              </div>
            ))}
          </div>

          <div className="h-4" />
        </div>

      </div>

      {/* Lower Dashboard Section Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        
        {/* Connected Sheets & Recent Activity */}
        <div className="xl:col-span-2 space-y-5">
          
          {/* Connected Sheets Table */}
          <div className="p-6 bg-card border border-border rounded-xl">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-sm font-bold text-foreground">Connected sheets</h3>
                <p className="text-[10px] text-muted-foreground mt-0.5">Sheets currently linked to this database workspace</p>
              </div>
              <Button onClick={triggerConnectModal} className="h-8 rounded-lg bg-primary hover:bg-[#0fa472] text-black font-bold text-[10px] px-3.5 border-none">
                + Connect sheet
              </Button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border text-[10px] font-bold text-muted-foreground uppercase tracking-wider font-mono">
                    <th className="py-2.5">Sheet / Database Name</th>
                    <th className="py-2.5 text-right">Spreadsheet ID</th>
                    <th className="py-2.5 text-right">Google Sheet Tab</th>
                    <th className="py-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1c1e27]/50 font-mono text-xs">
                  
                  {isLoading ? (
                    <tr>
                      <td colSpan={4} className="py-6 text-center text-muted-foreground">
                        Loading connected sheets...
                      </td>
                    </tr>
                  ) : sheetsList.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-6 text-center text-muted-foreground">
                        No custom sheets connected yet. Click &quot;Connect Sheet&quot; to link your Google Spreadsheet.
                      </td>
                    </tr>
                  ) : (
                    sheetsList.map((sheet: any) => (
                      <tr key={sheet.id} className="hover:bg-black/5 dark:bg-white/5 transition-colors group">
                        <td className="py-3">
                          <Link href={`/dashboard/explorer?sheet=${sheet.name}`} className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded bg-secondary border border-border flex items-center justify-center text-primary group-hover:border-primary/40">
                              <Database className="w-3.5 h-3.5" />
                            </div>
                            <div>
                              <p className="text-foreground lowercase font-semibold group-hover:text-primary">{sheet.name}</p>
                              <p className="text-[9px] text-muted-foreground">realtime node</p>
                            </div>
                          </Link>
                        </td>
                        <td className="py-3 text-right text-muted-foreground truncate max-w-[120px] font-mono">
                          {sheet.spreadsheetId}
                        </td>
                        <td className="py-3 text-right text-foreground font-semibold">{sheet.sheetName}</td>
                        <td className="py-3 text-right">
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-semibold">
                            <span className="w-1 h-1 rounded-full bg-primary shadow-[0_0_6px_#10b981]" /> synced
                          </span>
                        </td>
                      </tr>
                    ))
                  )}

                </tbody>
              </table>
            </div>

          </div>

          {/* Recent Activity Audit Log */}
          <div className="p-6 bg-card border border-border rounded-xl">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-sm font-bold text-foreground">Recent activity</h3>
                <p className="text-[10px] text-muted-foreground mt-0.5">Live audit log of database changes</p>
              </div>
              <button className="text-[10px] font-bold text-muted-foreground hover:text-foreground transition-colors">View all</button>
            </div>

            <div className="space-y-3">
              {auditLogs.map((log) => {
                let badgeBg = "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20";
                let badgeChar = "+";
                if (log.type === "update") {
                  badgeBg = "bg-blue-500/10 text-blue-400 border border-blue-500/20";
                  badgeChar = "~";
                } else if (log.type === "delete") {
                  badgeBg = "bg-rose-500/10 text-rose-400 border border-rose-500/20";
                  badgeChar = "-";
                } else if (log.type === "webhook") {
                  badgeBg = "bg-amber-500/10 text-amber-400 border border-amber-500/20";
                  badgeChar = "⚡";
                } else if (log.type === "query") {
                  badgeBg = "bg-purple-500/10 text-purple-400 border border-purple-500/20";
                  badgeChar = "Q";
                }

                return (
                  <div key={log.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary/40 border border-border/50 hover:bg-secondary/80 transition-all">
                    <div className="flex items-center gap-3">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-extrabold ${badgeBg}`}>
                        {badgeChar}
                      </div>
                      <div className="text-xs">
                        <span className="font-semibold text-foreground">{log.user}</span>{" "}
                        <span className="text-muted-foreground font-medium">{log.action}</span>{" "}
                        <span className="font-mono text-primary bg-primary/5 px-1.5 py-0.5 rounded border border-primary/15 lowercase">{log.target}</span>
                      </div>
                    </div>
                    <span className="text-[10px] text-muted-foreground font-mono">{log.time}</span>
                  </div>
                );
              })}
            </div>

          </div>

        </div>

        {/* Right Columns: Pinned databases, Top queries, Customers growth */}
        <div className="space-y-5">
          
          {/* Pinned databases */}
          <div className="p-5 bg-card border border-border rounded-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground font-mono">Pinned databases</h3>
              <Star className="w-4 h-4 text-primary fill-none" />
            </div>

            <div className="space-y-2">
              {sheetsList.slice(0, 3).map((sheet) => (
                <Link 
                  key={sheet.id} 
                  href={`/dashboard/explorer?sheet=${sheet.name}`}
                  className="flex items-center justify-between p-3 rounded-lg bg-secondary border border-border hover:border-primary/30 transition-all group"
                >
                  <span className="text-xs font-mono text-foreground lowercase group-hover:text-primary">{sheet.name}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary transition-colors" />
                </Link>
              ))}
              {sheetsList.length === 0 && (
                ["customers", "orders", "events_log"].map((dbName) => (
                  <Link 
                    key={dbName} 
                    href={`/dashboard/explorer?sheet=${dbName}`}
                    className="flex items-center justify-between p-3 rounded-lg bg-secondary border border-border hover:border-primary/30 transition-all group"
                  >
                    <span className="text-xs font-mono text-foreground lowercase group-hover:text-primary">{dbName}</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary transition-colors" />
                  </Link>
                ))
              )}
            </div>
          </div>

          {/* Top saved queries */}
          <div className="p-5 bg-card border border-border rounded-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground font-mono">Top saved queries</h3>
              <ArrowUpRight className="w-4 h-4 text-muted-foreground" />
            </div>

            <div className="space-y-3 font-mono text-xs">
              {[
                { name: "top_customers_q3", rows: "412", lat: "84ms" },
                { name: "active_subs_by_plan", rows: "1,840", lat: "32ms" },
                { name: "orders_last_24h", rows: "8,204", lat: "12ms" },
              ].map((query) => (
                <div key={query.name} className="flex items-center justify-between border-b border-border/50 pb-2 last:border-0 last:pb-0">
                  <span className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer">{query.name}</span>
                  <div className="text-[10px] text-muted-foreground flex gap-1.5">
                    <span className="text-foreground font-bold">{query.rows}</span>
                    <span>·</span>
                    <span className="text-primary font-semibold">{query.lat}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Customers growth widget */}
          <div className="p-5 bg-card border border-border rounded-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground font-mono">Customers growth</span>
                <span className="text-[9px] font-bold bg-primary/10 text-primary px-1.5 py-0.5 rounded font-mono">+12.4%</span>
              </div>
              
              <h2 className="text-2xl font-bold font-mono tracking-tight">{customers.length.toLocaleString()}</h2>
              <p className="text-[9px] text-muted-foreground mt-0.5 uppercase tracking-wide">rows · last 7 days</p>
            </div>

            <div className="h-16 w-full mt-4">
              <svg viewBox="0 0 100 20" className="w-full h-full" preserveAspectRatio="none">
                <path 
                  d="M 0,18 L 15,16 L 30,12 L 45,14 L 60,8 L 75,7 L 90,4 L 100,2" 
                  fill="none" 
                  stroke="#10b981" 
                  strokeWidth="1.2" 
                  strokeLinecap="round" 
                  className="drop-shadow-[0_0_8px_rgba(16,185,129,0.5)]"
                />
              </svg>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-4 pt-3 border-t border-border">
              
              <div className="p-2.5 bg-secondary border border-border rounded-lg">
                <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider">Errors (24h)</p>
                <div className="flex items-center gap-1.5 mt-1 text-xs font-mono font-bold text-foreground">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                  <span>12</span>
                </div>
              </div>

              <div className="p-2.5 bg-secondary border border-border rounded-lg">
                <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider font-mono">Healthy</p>
                <div className="flex items-center gap-1.5 mt-1 text-xs font-mono font-bold text-foreground">
                  <CheckCircle className="w-3.5 h-3.5 text-primary" />
                  <span>99.94%</span>
                </div>
              </div>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
