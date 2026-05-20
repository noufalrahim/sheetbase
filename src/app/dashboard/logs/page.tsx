"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Activity, 
  Search, 
  ChevronDown, 
  ChevronUp, 
  Terminal, 
  Globe, 
  Cpu, 
  Clock,
  Filter
} from "lucide-react";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";

interface LogEntry {
  id: string;
  timestamp: string;
  method: string;
  path: string;
  status: number;
  duration: string;
  apiKey: string;
  type: "REST" | "Webhook" | "Automation";
  payload: string;
}

export default function LogsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const logs: LogEntry[] = [
    {
      id: "log_1",
      timestamp: "2026-05-18 19:42:01",
      method: "POST",
      path: "/v1/customers",
      status: 201,
      duration: "142ms",
      apiKey: "ss_live_fb75a02e8...",
      type: "REST",
      payload: JSON.stringify({
        name: "Sarah Connor",
        email: "sarah@skynet.com",
        plan: "Enterprise",
        mrr: 8200,
        active: true,
        country: "US"
      }, null, 2)
    },
    {
      id: "log_2",
      timestamp: "2026-05-18 19:40:15",
      method: "POST",
      path: "low_stock_alert",
      status: 200,
      duration: "412ms",
      apiKey: "Automation Flow #1",
      type: "Automation",
      payload: JSON.stringify({
        automationId: "aut_4",
        trigger: "row.updated",
        sheet: "products",
        filterMatched: true,
        actionExecuted: "slack_message_sent",
        channel: "#ops-alerts"
      }, null, 2)
    },
    {
      id: "log_3",
      timestamp: "2026-05-18 19:35:12",
      method: "GET",
      path: "/v1/orders?limit=25",
      status: 200,
      duration: "18ms",
      apiKey: "ss_live_fb75a02e8...",
      type: "REST",
      payload: JSON.stringify({
        limit: 25,
        returnedRows: 4,
        queryTime: "12ms"
      }, null, 2)
    },
    {
      id: "log_4",
      timestamp: "2026-05-18 19:28:44",
      method: "PATCH",
      path: "/v1/customers/4826",
      status: 200,
      duration: "110ms",
      apiKey: "ss_live_fb75a02e8...",
      type: "REST",
      payload: JSON.stringify({
        rowId: "4826",
        updatedFields: {
          mrr: 7500,
          plan: "Enterprise"
        }
      }, null, 2)
    },
    {
      id: "log_5",
      timestamp: "2026-05-18 19:12:05",
      method: "POST",
      path: "acme_sync_webhook",
      status: 500,
      duration: "1.2s",
      apiKey: "ss_live_fb75a02e8...",
      type: "Webhook",
      payload: JSON.stringify({
        webhookId: "wh_301",
        targetUrl: "https://api.acme.io/notify",
        attempt: 3,
        error: "Gateway Timeout (504)",
        responseBody: "Gateway Timeout"
      }, null, 2)
    }
  ];

  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.path.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          log.method.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === "all" || log.type === typeFilter;
    const matchesStatus = statusFilter === "all" || 
                          (statusFilter === "success" && log.status < 400) ||
                          (statusFilter === "error" && log.status >= 400);
    return matchesSearch && matchesType && matchesStatus;
  });

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="flex-1 p-6 xl:p-8 space-y-6 bg-background text-foreground">
      
      {/* Title */}
      <div className="border-b border-border/50 pb-5">
        <h2 className="text-xl font-bold tracking-tight flex items-center gap-2">
          <Activity className="w-5 h-5 text-primary" /> Logs & Activity
        </h2>
        <p className="text-xs text-muted-foreground mt-0.5">Audit log records of all REST requests, automated flows, and outgoing webhooks</p>
      </div>

      {/* Filter Toolbar Card */}
      <div className="bg-card border border-border rounded-xl p-4 flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
          <Input 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search path, method..."
            className="pl-9 h-9 border-border bg-secondary text-xs text-foreground rounded-lg placeholder:text-muted-foreground focus:border-primary"
          />
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto flex-wrap">
          {/* Type Select */}
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-mono text-muted-foreground font-bold uppercase">Type:</span>
            <Select value={typeFilter} onValueChange={(val) => setTypeFilter(val || "all")}>
              <SelectTrigger className="h-8 rounded-lg border-border bg-secondary text-[11px] text-foreground focus:ring-1 focus:ring-[#10b981] w-28 font-semibold">
                <SelectValue placeholder="All types" />
              </SelectTrigger>
              <SelectContent className="bg-card border border-border text-foreground">
                <SelectItem value="all" className="text-xs">All Types</SelectItem>
                <SelectItem value="REST" className="text-xs">REST API</SelectItem>
                <SelectItem value="Webhook" className="text-xs">Webhook</SelectItem>
                <SelectItem value="Automation" className="text-xs">Automation</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Status Select */}
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-mono text-muted-foreground font-bold uppercase">Status:</span>
            <Select value={statusFilter} onValueChange={(val) => setStatusFilter(val || "all")}>
              <SelectTrigger className="h-8 rounded-lg border-border bg-secondary text-[11px] text-foreground focus:ring-1 focus:ring-[#10b981] w-28 font-semibold">
                <SelectValue placeholder="All status" />
              </SelectTrigger>
              <SelectContent className="bg-card border border-border text-foreground">
                <SelectItem value="all" className="text-xs">All Status</SelectItem>
                <SelectItem value="success" className="text-xs">2xx Success</SelectItem>
                <SelectItem value="error" className="text-xs">5xx Error</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

      </div>

      {/* Logs Explorer Table Card */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="p-4 border-b border-border bg-card/60 flex items-center justify-between">
          <h3 className="text-xs font-bold text-foreground uppercase tracking-wider font-mono">Stream Log Viewer</h3>
          <span className="text-[9px] font-mono text-muted-foreground">{filteredLogs.length} matching entries</span>
        </div>

        <div className="divide-y divide-[#1c1e27]">
          {filteredLogs.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground text-xs font-mono">
              No audit logs matched your active filter parameters.
            </div>
          ) : (
            filteredLogs.map(log => {
              const isExpanded = expandedId === log.id;
              const isSuccess = log.status < 400;

              return (
                <div key={log.id} className="transition-all hover:bg-secondary/40">
                  {/* Row Trigger */}
                  <div 
                    onClick={() => toggleExpand(log.id)}
                    className="flex flex-col sm:flex-row sm:items-center justify-between p-4 cursor-pointer gap-3"
                  >
                    <div className="flex items-center gap-3">
                      {/* Log Type Icon */}
                      <span className={`p-1.5 rounded bg-black/5 dark:bg-white/5 border border-white/10 text-[9px] font-extrabold uppercase font-mono ${
                        log.type === "REST" ? "text-emerald-500" : log.type === "Webhook" ? "text-rose-400" : "text-purple-400"
                      }`}>
                        {log.type}
                      </span>

                      {/* Method (if REST) */}
                      {log.type === "REST" && (
                        <span className={`text-[10px] font-extrabold font-mono w-12 text-center py-0.5 rounded ${
                          log.method === "POST" ? "bg-blue-500/10 text-blue-400 border border-blue-500/20" : "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                        }`}>
                          {log.method}
                        </span>
                      )}

                      <span className="font-mono text-xs font-bold text-foreground max-w-xs md:max-w-md truncate">{log.path}</span>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-5">
                      {/* Status */}
                      <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${
                        isSuccess 
                          ? "bg-primary/15 text-primary border-primary/25" 
                          : "bg-rose-500/15 text-rose-400 border-rose-500/25"
                      }`}>
                        {log.status}
                      </span>

                      {/* Telemetry info */}
                      <span className="text-[10px] text-muted-foreground font-mono hidden md:inline">{log.duration}</span>
                      <span className="text-[10px] text-muted-foreground font-mono">{log.timestamp}</span>

                      {isExpanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                    </div>
                  </div>

                  {/* Expandable Panel */}
                  {isExpanded && (
                    <div className="p-4 bg-[#050608]/80 border-t border-border space-y-3 font-mono text-[10px]">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-muted-foreground border-b border-border/40 pb-3">
                        <div>
                          <p><span className="text-foreground font-bold">Authorized Key/Caller:</span> {log.apiKey}</p>
                          <p><span className="text-foreground font-bold">Request Timestamp:</span> {log.timestamp}</p>
                        </div>
                        <div>
                          <p><span className="text-foreground font-bold">Response Latency:</span> {log.duration}</p>
                          <p><span className="text-foreground font-bold">Trace Identifier:</span> ss_trace_ac83d{log.id}</p>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <p className="text-foreground font-bold">Audit Payload JSON:</p>
                        <pre className="p-3 bg-background border border-border rounded-lg text-primary overflow-x-auto">
                          <code>{log.payload}</code>
                        </pre>
                      </div>
                    </div>
                  )}

                </div>
              );
            })
          )}
        </div>
      </div>

    </div>
  );
}
