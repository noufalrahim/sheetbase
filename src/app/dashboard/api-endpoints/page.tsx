"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Code2, 
  Terminal, 
  Play, 
  Plus, 
  Eye, 
  EyeOff, 
  Copy, 
  Check, 
  RefreshCw, 
  Sparkles, 
  ShieldAlert, 
  TrendingUp, 
  Trash2,
  FileText,
  Lock,
  X
} from "lucide-react";
import { getMockStore, saveMockStore, ApiKey, Webhook } from "@/lib/mock-store";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function ApiEndpointsPage() {
  const [activePlaygroundTab, setActivePlaygroundTab] = useState<"javascript" | "curl" | "python" | "graphql">("javascript");
  const [selectedEndpoint, setSelectedEndpoint] = useState<string>("get_all");

  const [selectedSheet, setSelectedSheet] = useState<string>("");
  const [connectedSheets, setConnectedSheets] = useState<{ name: string; count: string; color: string; href: string }[]>([]);
  const [dbSheetsList, setDbSheetsList] = useState<any[]>([]);
  const [dynamicColumns, setDynamicColumns] = useState<string[]>([]);
  const [groupByColumn, setGroupByColumn] = useState<string>("none");
  const [limitOption, setLimitOption] = useState<number>(25);
  const [filters, setFilters] = useState<{ id: string; field: string; operator: string; value: string }[]>([]);

  // Interactive keys & webhooks loaded from state
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [webhooks, setWebhooks] = useState<Webhook[]>([]);
  const [copiedKeyId, setCopiedKeyId] = useState<string | null>(null);
  const [revealedKeyIds, setRevealedKeyIds] = useState<string[]>([]);
  const [showNewKeyModal, setShowNewKeyModal] = useState(false);
  const [newKeyName, setNewKeyName] = useState("");

  // Playground execution states
  const [isRunningRequest, setIsRunningRequest] = useState(false);
  const [responseDetails, setResponseDetails] = useState({
    status: "200 OK",
    latency: "42ms",
    size: "2.4 kB",
    rows: "25 rows"
  });
  const [rawResponseJSON, setRawResponseJSON] = useState<string>(`[]`);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedResponse, setCopiedResponse] = useState(false);

  // Load sheets list live from database
  const loadConnectedSheets = async () => {
    try {
      const res = await fetch("/api/sheets");
      if (res.ok) {
        const data = await res.json();
        const list = data.sheets || [];
        setDbSheetsList(list);

        if (list.length > 0) {
          const mapped = list.map((s: any) => ({
            name: s.name,
            count: "Connected Live",
            color: "bg-emerald-500",
            href: `/dashboard/explorer?sheet=${s.name}`
          }));
          setConnectedSheets(mapped);
          
          // Pre-select first connected sheet from the database
          setSelectedSheet(list[0].name);
        } else {
          setConnectedSheets([]);
          setSelectedSheet("");
        }
      }
    } catch (err) {
      console.error("Failed to load connected database sheets:", err);
    }
  };

  useEffect(() => {
    loadConnectedSheets();
    // Listen to custom connect events
    window.addEventListener("connected-sheets-updated", loadConnectedSheets);
    return () => window.removeEventListener("connected-sheets-updated", loadConnectedSheets);
  }, []);

  const sheetColumns: Record<string, string[]> = {
    customers: ["id", "name", "email", "plan", "mrr", "active", "country", "joined"],
    orders: ["id", "customer_id", "amount", "status", "date"],
    products: ["id", "title", "price", "stock", "category"],
    subscriptions: ["id", "user_id", "tier", "status", "renewal_date"],
    events_log: ["id", "timestamp", "severity", "message", "action"]
  };

  // Fetch real column headers from Google Sheet dynamically
  useEffect(() => {
    const fetchColumns = async () => {
      const match = dbSheetsList.find(s => s.name.toLowerCase() === selectedSheet.toLowerCase());
      if (match) {
        try {
          const res = await fetch(`/api/google/sheets?spreadsheetId=${match.spreadsheetId}&sheetTabName=${match.sheetName}`);
          if (res.ok) {
            const data = await res.json();
            const sheetRows = data.rows || [];
            if (sheetRows.length > 0) {
              const rawHeaders = sheetRows[0];
              const cleanHeaders = rawHeaders.map((h: string) => h.trim().toLowerCase().replace(/\s+/g, "_"));
              setDynamicColumns(cleanHeaders);
              return;
            }
          }
        } catch (err) {
          console.error("Failed to fetch sheet headers:", err);
        }
      }
      setDynamicColumns([]);
    };

    fetchColumns();
  }, [selectedSheet, dbSheetsList]);

  const getActiveColumns = () => {
    if (dynamicColumns && dynamicColumns.length > 0) {
      return dynamicColumns;
    }
    return sheetColumns[selectedSheet] || ["id", "name", "email", "plan", "mrr"];
  };

  // When sheet changes, reset filters
  useEffect(() => {
    setFilters([]);
    setGroupByColumn("none");
  }, [selectedSheet]);

  const handleAddFilter = () => {
    const cols = getActiveColumns();
    const newFilter = {
      id: Math.random().toString(),
      field: cols[0],
      operator: "equals",
      value: ""
    };
    setFilters([...filters, newFilter]);
  };

  const handleFilterChange = (id: string, prop: "field" | "operator" | "value", val: string) => {
    setFilters(filters.map(f => f.id === id ? { ...f, [prop]: val } : f));
  };

  const handleRemoveFilter = (id: string) => {
    setFilters(filters.filter(f => f.id !== id));
  };

  // Dynamic query string for cURL
  const buildQueryString = () => {
    let q = [];
    filters.forEach(f => {
      let op = "eq";
      if (f.operator === "not_equals") op = "neq";
      if (f.operator === "greater_than") op = "gt";
      if (f.operator === "less_than") op = "lt";
      q.push(`${f.field}=${op}.${encodeURIComponent(f.value || '""')}`);
    });
    if (groupByColumn !== "none") {
      q.push(`groupby=${groupByColumn}`);
    }
    if (limitOption !== 25) {
      q.push(`limit=${limitOption}`);
    }
    return q.length > 0 ? `?${q.join("&")}` : "";
  };

  // Load from store on mount
  useEffect(() => {
    const store = getMockStore();
    setApiKeys(store.apiKeys);
    setWebhooks(store.webhooks);
  }, []);

  // Update responseJSON when selectedSheet, filters, groupby, limit changes
  useEffect(() => {
    if (!selectedSheet) {
      setRawResponseJSON("[]");
      setResponseDetails({
        status: "200 OK",
        latency: "0ms",
        size: "0 kB",
        rows: "0 rows"
      });
      return;
    }

    const match = dbSheetsList.find(s => s.name.toLowerCase() === selectedSheet.toLowerCase());
    if (match) {
      const fetchRealPreview = async () => {
        setIsRunningRequest(true);
        try {
          const store = getMockStore();
          const apiKey = store.apiKeys[0]?.key || "sb_live_default_key";
          
          let path = `/api/v1/${selectedSheet}`;
          const q = [];
          filters.forEach(f => {
            let op = "eq";
            if (f.operator === "not_equals") op = "neq";
            if (f.operator === "greater_than") op = "gt";
            if (f.operator === "less_than") op = "lt";
            q.push(`${f.field}=${op}.${encodeURIComponent(f.value || "")}`);
          });
          if (limitOption !== 25) {
            q.push(`limit=${limitOption}`);
          }
          if (q.length > 0) {
            path += `?${q.join("&")}`;
          }

          const res = await fetch(path, {
            headers: {
              "Authorization": `Bearer ${apiKey}`
            }
          });
          if (res.ok) {
            const json = await res.json();
            setRawResponseJSON(JSON.stringify(json, null, 2));
            setResponseDetails({
              status: "200 OK",
              latency: "32ms",
              size: `${(JSON.stringify(json).length / 1024).toFixed(2)} kB`,
              rows: `${json.length} rows`
            });
          }
        } catch (err) {
          console.error("Failed to fetch live preview:", err);
        } finally {
          setIsRunningRequest(false);
        }
      };

      fetchRealPreview();
      return;
    }

    const store = getMockStore();
    let data: any[] = [];
    if (selectedSheet === "customers") {
      data = store.customers;
    } else if (selectedSheet === "orders") {
      data = [
        { id: "o_1001", customer_id: "4821", amount: 4200, status: "completed", date: "2024-10-01" },
        { id: "o_1002", customer_id: "4826", amount: 6800, status: "completed", date: "2024-10-04" },
        { id: "o_1003", customer_id: "4830", amount: 12400, status: "completed", date: "2024-10-05" },
        { id: "o_1004", customer_id: "4822", amount: 980, status: "pending", date: "2024-10-08" }
      ];
    } else if (selectedSheet === "products") {
      data = [
        { id: "p_101", title: "Enterprise Database Core", price: 4200, stock: 99, category: "Infrastructure" },
        { id: "p_102", title: "Visual Flow Engine", price: 980, stock: 150, category: "Automation" },
        { id: "p_103", title: "Security Matrix Sync", price: 1204, stock: 12, category: "Security" }
      ];
    } else if (selectedSheet === "subscriptions") {
      data = [
        { id: "sub_501", user_id: "4821", tier: "Enterprise", status: "active", renewal_date: "2025-08-12" },
        { id: "sub_502", user_id: "4826", tier: "Pro", status: "active", renewal_date: "2025-09-18" },
        { id: "sub_503", user_id: "4830", tier: "Enterprise", status: "active", renewal_date: "2025-10-04" }
      ];
    } else {
      data = [];
    }

    // Apply filters
    let filteredData = [...data];
    filters.forEach(f => {
      if (!f.value) return;
      filteredData = filteredData.filter(row => {
        const rowVal = String(row[f.field as keyof typeof row] ?? "").toLowerCase();
        const searchVal = f.value.toLowerCase();
        if (f.operator === "equals") return rowVal === searchVal;
        if (f.operator === "not_equals") return rowVal !== searchVal;
        if (f.operator === "greater_than") return Number(rowVal) > Number(searchVal);
        if (f.operator === "less_than") return Number(rowVal) < Number(searchVal);
        return true;
      });
    });

    if (groupByColumn !== "none" && filteredData.length > 0) {
      const grouped: Record<string, any[]> = {};
      filteredData.forEach(row => {
        const groupVal = String(row[groupByColumn as keyof typeof row] ?? "undefined");
        if (!grouped[groupVal]) grouped[groupVal] = [];
        grouped[groupVal].push(row);
      });
      setResponseDetails({
        status: "200 OK",
        latency: "24ms",
        size: `${(JSON.stringify(grouped).length / 1024).toFixed(1)} kB`,
        rows: `${Object.keys(grouped).length} groups (${filteredData.length} rows)`
      });
      setRawResponseJSON(JSON.stringify(grouped, null, 2));
    } else {
      const limited = filteredData.slice(0, limitOption);
      setResponseDetails({
        status: "200 OK",
        latency: "18ms",
        size: `${(JSON.stringify(limited).length / 1024).toFixed(1)} kB`,
        rows: `${limited.length} rows`
      });
      setRawResponseJSON(JSON.stringify(limited, null, 2));
    }

  }, [selectedSheet, filters, groupByColumn, limitOption, dbSheetsList]);

  // Code editor texts based on language and endpoint
  const getPlaygroundCode = () => {
    const cols = getActiveColumns();

    if (activePlaygroundTab === "javascript") {
      if (selectedEndpoint === "get_single") {
        return `// Retrieve single row details\nconst res = await sheetbase\n  .from('${selectedSheet}')\n  .row('4826');\n\nif (res.error) throw res.error;\nreturn res.data;`;
      }
      if (selectedEndpoint === "post_row") {
        return `// Append new row into the spreadsheet\nconst res = await sheetbase\n  .from('${selectedSheet}')\n  .insert({\n    ${cols.slice(1).map(c => `${c}: 'value'`).join(",\n    ") || "name: 'value'"}\n  });\n\nif (res.error) throw res.error;\nreturn res.data;`;
      }
      if (selectedEndpoint === "patch_row") {
        return `// Update cell values for row #4826\nconst res = await sheetbase\n  .from('${selectedSheet}')\n  .update('4826', {\n    ${cols.slice(1, 3).map(c => `${c}: 'value'`).join(",\n    ") || "name: 'value'"}\n  });\n\nif (res.error) throw res.error;\nreturn res.data;`;
      }
      if (selectedEndpoint === "delete_row") {
        return `// Delete row from spreadsheet\nconst res = await sheetbase\n  .from('${selectedSheet}')\n  .delete('4826');\n\nif (res.error) throw res.error;\nreturn res.data;`;
      }

      let chain = `const res = await sheetbase\n  .from('${selectedSheet}')\n  .select('*')`;
      
      filters.forEach(f => {
        const valStr = f.value === 'true' || f.value === 'false' || (!isNaN(Number(f.value)) && f.value.trim() !== "") ? f.value : `'${f.value}'`;
        if (f.operator === "equals") chain += `\n  .eq('${f.field}', ${valStr})`;
        if (f.operator === "not_equals") chain += `\n  .neq('${f.field}', ${valStr})`;
        if (f.operator === "greater_than") chain += `\n  .gt('${f.field}', ${valStr})`;
        if (f.operator === "less_than") chain += `\n  .lt('${f.field}', ${valStr})`;
      });

      if (groupByColumn !== "none") {
        chain += `\n  .groupBy('${groupByColumn}')`;
      }
      
      chain += `\n  .limit(${limitOption});`;
      
      return `// Fetch records with reactive configurations\n${chain}\n\nif (res.error) throw res.error;\nreturn res.data;`;
    }

    if (activePlaygroundTab === "curl") {
      const baseUrl = typeof window !== "undefined" ? window.location.origin + "/api/v1" : "http://localhost:3000/api/v1";
      if (selectedEndpoint === "get_single") {
        return `curl -X GET "${baseUrl}/${selectedSheet}/4826" \\\n  -H "Authorization: Bearer sb_live_default_key"`;
      }
      if (selectedEndpoint === "post_row") {
        const mockPayloadObj: Record<string, string> = {};
        cols.slice(1, 5).forEach(c => {
          mockPayloadObj[c] = "value";
        });
        const payloadStr = JSON.stringify(mockPayloadObj, null, 4).replace(/\n/g, "\n    ");
        return `curl -X POST "${baseUrl}/${selectedSheet}" \\\n  -H "Authorization: Bearer sb_live_default_key" \\\n  -H "Content-Type: application/json" \\\n  -d '${payloadStr}'`;
      }
      return `curl -X GET "${baseUrl}/${selectedSheet}${buildQueryString()}" \\\n  -H "Authorization: Bearer sb_live_default_key"`;
    }

    if (activePlaygroundTab === "python") {
      if (selectedEndpoint === "get_single") {
        return `import sheetbase\n\nclient = sheetbase.Client(api_key="sb_live_default_key")\nres = client.from_table("${selectedSheet}").row("4826").execute()\nprint(res.data)`;
      }
      if (selectedEndpoint === "post_row") {
        return `import sheetbase\n\nclient = sheetbase.Client(api_key="sb_live_default_key")\nres = client.from_table("${selectedSheet}").insert({"name": "Sarah Connor"}).execute()\nprint(res.data)`;
      }

      let chain = `import sheetbase\n\nclient = sheetbase.Client(api_key="sb_live_default_key")\nquery = client.from_table("${selectedSheet}").select("*")`;
      
      filters.forEach(f => {
        const valStr = f.value === 'true' || f.value === 'false' || (!isNaN(Number(f.value)) && f.value.trim() !== "") ? f.value : `"${f.value}"`;
        if (f.operator === "equals") chain += `\nquery = query.filter("${f.field}", "==", ${valStr})`;
        if (f.operator === "not_equals") chain += `\nquery = query.filter("${f.field}", "!=", ${valStr})`;
        if (f.operator === "greater_than") chain += `\nquery = query.filter("${f.field}", ">", ${valStr})`;
        if (f.operator === "less_than") chain += `\nquery = query.filter("${f.field}", "<", ${valStr})`;
      });

      if (groupByColumn !== "none") {
        chain += `\nquery = query.group_by("${groupByColumn}")`;
      }
      
      chain += `\nquery = query.limit(${limitOption})\nres = query.execute()\nprint(res.data)`;
      
      return chain;
    }

    if (activePlaygroundTab === "graphql") {
      let args = [];
      if (limitOption !== 25) args.push(`limit: ${limitOption}`);
      if (groupByColumn !== "none") args.push(`group_by: "${groupByColumn}"`);
      if (filters.length > 0) {
        let whereArgs = filters.map(f => {
          let op = "eq";
          if (f.operator === "not_equals") op = "neq";
          if (f.operator === "greater_than") op = "gt";
          if (f.operator === "less_than") op = "lt";
          return `${f.field}: { _${op}: "${f.value}" }`;
        }).join(", ");
        args.push(`where: { ${whereArgs} }`);
      }
      
      const argsStr = args.length > 0 ? `(${args.join(", ")})` : "";
      const columnsStr = cols.slice(0, 5).join("\n    ") || "id\n    name";
      
      return `query {\n  ${selectedSheet}${argsStr} {\n    ${columnsStr}\n  }\n}`;
    }

    return "";
  };

  const handleRunRequest = async () => {
    setIsRunningRequest(true);
    const startTime = Date.now();
    try {
      const store = getMockStore();
      const apiKey = store.apiKeys[0]?.key || "sb_live_default_key";
      
      let path = `/api/v1/${selectedSheet}`;
      let method = "GET";
      let body: string | undefined = undefined;

      if (selectedEndpoint === "get_single") {
        path += "/1";
      } else if (selectedEndpoint === "post_row") {
        method = "POST";
        const cols = getActiveColumns();
        const payload: Record<string, any> = {};
        cols.slice(1).forEach(c => {
          payload[c] = "Sarah Connor";
        });
        body = JSON.stringify(payload);
      } else if (selectedEndpoint === "patch_row") {
        method = "PATCH";
        path += "/1";
        body = JSON.stringify({ name: "Sarah Connor (Updated)" });
      } else if (selectedEndpoint === "delete_row") {
        method = "DELETE";
        path += "/1";
      } else {
        // GET all
        const q = [];
        filters.forEach(f => {
          let op = "eq";
          if (f.operator === "not_equals") op = "neq";
          if (f.operator === "greater_than") op = "gt";
          if (f.operator === "less_than") op = "lt";
          q.push(`${f.field}=${op}.${encodeURIComponent(f.value || "")}`);
        });
        if (limitOption !== 25) {
          q.push(`limit=${limitOption}`);
        }
        if (q.length > 0) {
          path += `?${q.join("&")}`;
        }
      }

      const res = await fetch(path, {
        method,
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        body
      });
      
      const latency = `${Date.now() - startTime}ms`;
      
      if (res.ok) {
        const json = await res.json();
        setRawResponseJSON(JSON.stringify(json, null, 2));
        setResponseDetails({
          status: `${res.status} ${res.statusText}`,
          latency,
          size: `${(JSON.stringify(json).length / 1024).toFixed(2)} kB`,
          rows: Array.isArray(json) ? `${json.length} rows` : "1 row"
        });
      } else {
        const json = await res.json();
        setRawResponseJSON(JSON.stringify(json, null, 2));
        setResponseDetails({
          status: `${res.status} ${res.statusText}`,
          latency,
          size: "0 kB",
          rows: "0 rows"
        });
      }
    } catch (err: any) {
      setRawResponseJSON(JSON.stringify({ error: err.message || "Request failed" }, null, 2));
      setResponseDetails({
        status: "500 Error",
        latency: `${Date.now() - startTime}ms`,
        size: "0 kB",
        rows: "0 rows"
      });
    } finally {
      setIsRunningRequest(false);
    }
  };

  const handleToggleKeyReveal = (id: string) => {
    setRevealedKeyIds(prev => 
      prev.includes(id) ? prev.filter(kId => kId !== id) : [...prev, id]
    );
  };

  const handleCopyKey = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKeyId(id);
    setTimeout(() => setCopiedKeyId(null), 1500);
  };

  const handleCreateKey = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKeyName.trim()) return;

    const rawHex = Array.from({ length: 24 }, () => Math.floor(Math.random() * 16).toString(16)).join("");
    const newKey: ApiKey = {
      id: Math.random().toString(),
      name: newKeyName,
      key: `ss_live_${rawHex}`,
      environment: "Production",
      status: "live",
      created: new Date().toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }),
      used: "Never"
    };

    const updated = [newKey, ...apiKeys];
    setApiKeys(updated);
    saveMockStore({ apiKeys: updated });

    setShowNewKeyModal(false);
    setNewKeyName("");
  };

  const handleRevokeKey = (id: string) => {
    const updated = apiKeys.filter(k => k.id !== id);
    setApiKeys(updated);
    saveMockStore({ apiKeys: updated });
  };

  return (
    <div className="flex-1 flex flex-col xl:flex-row bg-background mi text-foreground">
      
      {/* Primary Endpoints list and playground column */}
      <div className="flex-1 flex flex-col p-6 xl:p-8 space-y-6 border-b xl:border-b-0 xl:border-r border-border">
        
        {/* Title */}
        <div className="border-b border-border/50 pb-5">
          <h2 className="text-xl font-bold tracking-tight">API & Endpoints</h2>
          <p className="text-xs text-muted-foreground mt-0.5">Auto-generated REST + GraphQL APIs from your sheets</p>
        </div>

        {connectedSheets.length === 0 ? (
          <div className="bg-card border border-border rounded-xl p-10 text-center flex flex-col items-center justify-center space-y-5">
            <div className="w-16 h-16 rounded-full bg-primary/15 text-primary flex items-center justify-center border border-primary/25 shadow-[0_0_20px_rgba(16,185,129,0.1)] animate-pulse">
              <Code2 className="w-8 h-8 stroke-[2]" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-sm font-bold text-foreground">No Connected Tables</h3>
              <p className="text-xs text-muted-foreground max-w-sm mx-auto leading-relaxed">
                Link a Google Sheet table to generate secure REST, cURL, and Python endpoints instantly.
              </p>
            </div>
            <Button 
              onClick={() => window.dispatchEvent(new Event("open-connect-sheet-modal"))}
              className="bg-primary hover:bg-[#0fa472] text-black font-extrabold text-xs h-10 px-5 rounded-xl border-none transition-all shadow-[0_0_15px_rgba(16,185,129,0.25)] flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Link Google Sheet
            </Button>
          </div>
        ) : (
          <>
            {/* Sheet Selector & Visual Parameter Configuration */}
        <div className="bg-card border border-border rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-border/50 pb-3">
            <h3 className="text-xs font-extrabold text-foreground uppercase tracking-wider font-mono flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              Configure Endpoint Parameters
            </h3>
            <span className="text-[10px] text-primary bg-primary/10 px-1.5 py-0.5 rounded border border-primary/20 font-mono uppercase font-bold">Interactive compiler</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            {/* Pick a Sheet */}
            <div className="md:col-span-4 space-y-1.5">
              <Label className="text-xs text-muted-foreground font-bold">Pick Sheet / Table</Label>
              <Select value={selectedSheet} onValueChange={(val) => setSelectedSheet(val ?? "customers")}>
                <SelectTrigger className="h-9 rounded-lg border-border bg-secondary text-foreground focus:ring-1 focus:ring-[#10b981] w-full text-xs font-semibold">
                  <SelectValue placeholder="Select a sheet" />
                </SelectTrigger>
                <SelectContent className="bg-card border border-border text-foreground">
                  {connectedSheets.map(s => (
                    <SelectItem key={s.name} value={s.name} className="text-xs font-medium focus:bg-primary focus:text-black">
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Group By Option */}
            <div className="md:col-span-4 space-y-1.5">
              <Label className="text-xs text-muted-foreground font-bold">Group By Column</Label>
              <Select value={groupByColumn} onValueChange={(val) => setGroupByColumn(val ?? "none")}>
                <SelectTrigger className="h-9 rounded-lg border-border bg-secondary text-foreground focus:ring-1 focus:ring-[#10b981] w-full text-xs font-semibold">
                  <SelectValue placeholder="Group by" />
                </SelectTrigger>
                <SelectContent className="bg-card border border-border text-foreground">
                  <SelectItem value="none" className="text-xs font-medium focus:bg-primary focus:text-black">-- None --</SelectItem>
                  {getActiveColumns().map(col => (
                    <SelectItem key={col} value={col} className="text-xs font-medium focus:bg-primary focus:text-black">{col}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Limit Option */}
            <div className="md:col-span-4 space-y-1.5">
              <Label className="text-xs text-muted-foreground font-bold">Output Limit</Label>
              <Select value={String(limitOption)} onValueChange={(val) => setLimitOption(Number(val ?? "25"))}>
                <SelectTrigger className="h-9 rounded-lg border-border bg-secondary text-foreground focus:ring-1 focus:ring-[#10b981] w-full text-xs font-semibold">
                  <SelectValue placeholder="Limit" />
                </SelectTrigger>
                <SelectContent className="bg-card border border-border text-foreground">
                  <SelectItem value="10" className="text-xs font-medium focus:bg-primary focus:text-black">10 rows</SelectItem>
                  <SelectItem value="25" className="text-xs font-medium focus:bg-primary focus:text-black">25 rows</SelectItem>
                  <SelectItem value="50" className="text-xs font-medium focus:bg-primary focus:text-black">50 rows</SelectItem>
                  <SelectItem value="100" className="text-xs font-medium focus:bg-primary focus:text-black">100 rows</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Filters List */}
          <div className="space-y-2 pt-2 border-t border-border/40">
            <div className="flex items-center justify-between">
              <Label className="text-xs text-muted-foreground font-bold">Query Filters (WHERE)</Label>
              <button 
                onClick={handleAddFilter}
                className="text-xs font-extrabold text-primary hover:underline flex items-center gap-1 font-mono uppercase"
              >
                + Add Filter
              </button>
            </div>

            {filters.length === 0 ? (
              <p className="text-[11px] text-muted-foreground italic font-mono pl-1">No active filters. API will return all rows from the {selectedSheet} sheet.</p>
            ) : (
              <div className="space-y-2 max-h-36 overflow-y-auto pr-1 custom-scrollbar">
                {filters.map((filter, index) => (
                  <div key={filter.id} className="flex items-center gap-2 flex-wrap">
                    <span className="text-muted-foreground font-extrabold font-mono text-[9px] w-12 uppercase">
                      {index === 0 ? "WHERE" : "AND"}
                    </span>

                    {/* Field select */}
                    <Select 
                      value={filter.field} 
                      onValueChange={(val) => handleFilterChange(filter.id, "field", val ?? "")}
                    >
                      <SelectTrigger className="h-8 rounded-lg border border-border bg-secondary text-[11px] text-foreground px-2.5 focus:ring-1 focus:ring-[#10b981] w-32 font-semibold">
                        <SelectValue placeholder="Field" />
                      </SelectTrigger>
                      <SelectContent className="bg-card border border-border text-foreground">
                        {getActiveColumns().map(col => (
                          <SelectItem key={col} value={col} className="text-xs focus:bg-primary focus:text-black">{col}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    {/* Operator select */}
                    <Select 
                      value={filter.operator} 
                      onValueChange={(val) => handleFilterChange(filter.id, "operator", val ?? "")}
                    >
                      <SelectTrigger className="h-8 rounded-lg border border-border bg-secondary text-[11px] text-foreground px-2.5 focus:ring-1 focus:ring-[#10b981] w-28 font-semibold">
                        <SelectValue placeholder="Operator" />
                      </SelectTrigger>
                      <SelectContent className="bg-card border border-border text-foreground">
                        <SelectItem value="equals" className="text-xs focus:bg-primary focus:text-black">equals</SelectItem>
                        <SelectItem value="not_equals" className="text-xs focus:bg-primary focus:text-black">not_equals</SelectItem>
                        <SelectItem value="greater_than" className="text-xs focus:bg-primary focus:text-black">&gt; (gt)</SelectItem>
                        <SelectItem value="less_than" className="text-xs focus:bg-primary focus:text-black">&lt; (lt)</SelectItem>
                      </SelectContent>
                    </Select>

                    {/* Value input */}
                    <Input 
                      value={filter.value}
                      onChange={(e) => handleFilterChange(filter.id, "value", e.target.value)}
                      placeholder="e.g. Pro, 500, true"
                      className="h-8 w-32 border-border bg-secondary focus:border-primary text-xs text-foreground rounded-lg placeholder:text-muted-foreground"
                    />

                    {/* Remove button */}
                    <button 
                      onClick={() => handleRemoveFilter(filter.id)} 
                      className="p-1 rounded hover:bg-black/5 dark:bg-white/5 text-muted-foreground hover:text-rose-500 transition-all"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Endpoints Table Card */}
        <div className="bg-card border border-border rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground font-mono">Auto-generated Endpoints</span>
              <span className="text-[10px] font-mono font-bold bg-primary/15 text-primary px-1.5 py-0.5 rounded border border-primary/25 lowercase">
                {selectedSheet}
              </span>
            </div>
            
            <div className="flex items-center gap-2">
              <Button variant="ghost" className="h-7 text-[10px] hover:bg-black/5 dark:bg-white/5 border border-border text-foreground rounded-md uppercase font-bold px-2.5 flex items-center gap-1">
                <Code2 className="w-3 h-3" /> OpenAPI
              </Button>
              <Button className="h-7 text-[10px] bg-primary hover:bg-[#0fa472] text-black font-bold rounded-md px-3 border-none">
                + Custom
              </Button>
            </div>
          </div>

          <div className="space-y-1.5">
            {[
              { id: "get_all", method: "GET", path: `/v1/${selectedSheet}`, desc: `Query active ${selectedSheet} list`, hits: "2.4k" },
              { id: "get_single", method: "GET", path: `/v1/${selectedSheet}/:id`, desc: `Retrieve single ${selectedSheet} row`, hits: "8.4k" },
              { id: "post_row", method: "POST", path: `/v1/${selectedSheet}`, desc: `Append row to ${selectedSheet}`, hits: "412" },
              { id: "patch_row", method: "PATCH", path: `/v1/${selectedSheet}/:id`, desc: `Update cells in ${selectedSheet}`, hits: "1.8k" },
              { id: "delete_row", method: "DELETE", path: `/v1/${selectedSheet}/:id`, desc: `Remove row from ${selectedSheet}`, hits: "12" },
            ].map((endpoint) => {
              const isSelected = selectedEndpoint === endpoint.id;
              let methBg = "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20";
              if (endpoint.method === "POST") methBg = "bg-blue-500/10 text-blue-400 border border-blue-500/20";
              if (endpoint.method === "PATCH") methBg = "bg-amber-500/10 text-amber-400 border border-amber-500/20";
              if (endpoint.method === "DELETE") methBg = "bg-rose-500/10 text-rose-400 border border-rose-500/20";

              return (
                <div 
                  key={endpoint.id}
                  onClick={() => setSelectedEndpoint(endpoint.id)}
                  className={`flex items-center justify-between p-2.5 rounded-lg border cursor-pointer transition-all ${
                    isSelected 
                      ? "bg-primary/5 border-primary/30 shadow-inner" 
                      : "bg-secondary/40 border-border hover:bg-secondary/75"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className={`w-14 text-center py-0.5 rounded text-[9px] font-extrabold font-mono ${methBg}`}>
                      {endpoint.method}
                    </span>
                    <span className="font-mono text-xs font-bold text-foreground">{endpoint.path}</span>
                    <span className="text-[10px] text-muted-foreground hidden sm:inline">{endpoint.desc}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-black/5 dark:bg-white/5 border border-white/10 text-[9px] font-bold text-muted-foreground uppercase">
                      <Lock className="w-2.5 h-2.5" /> auth
                    </span>
                    
                    <span className="text-[10px] text-muted-foreground font-mono">{endpoint.hits}</span>
                    <Play className={`w-3.5 h-3.5 ${isSelected ? "text-primary" : "text-muted-foreground"}`} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl overflow-hidden flex flex-col">
          
          <div className="p-4 border-b border-border bg-card/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-xs font-bold text-foreground">API Playground</h3>
              <p className="text-[10px] text-muted-foreground mt-0.5">Test endpoints live with autocompletion</p>
            </div>
            
            <Button 
              onClick={handleRunRequest} 
              disabled={isRunningRequest} 
              className="h-8 text-xs bg-primary hover:bg-[#0fa472] text-black font-bold px-3.5 rounded-lg flex items-center gap-1 border-none transition-all"
            >
              {isRunningRequest ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Play className="w-3.5 h-3.5 fill-black" />
              )}
              {isRunningRequest ? "Running..." : "Run request"}
            </Button>
          </div>

          <div className="flex border-b border-border bg-secondary/50">
            {["javascript", "curl", "python", "graphql"].map((tab) => (
              <button 
                key={tab}
                onClick={() => setActivePlaygroundTab(tab as any)}
                className={`px-4 py-2.5 text-xs font-mono font-bold capitalize transition-all border-r border-border ${
                  activePlaygroundTab === tab 
                    ? "bg-card text-foreground border-b-2 border-b-[#10b981]" 
                    : "text-muted-foreground hover:text-foreground"
                  }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-800 bg-slate-950">
            
            <div className="p-4 bg-slate-950 flex flex-col justify-between relative group/editor">
              <div className="overflow-hidden pr-1">
                <pre className="text-xs font-mono text-cyan-400 whitespace-pre leading-relaxed font-semibold select-text overflow-auto custom-scrollbar pr-2">
                  {getPlaygroundCode()}
                </pre>
              </div>
              <div className="text-[9px] text-slate-500 font-mono mt-3 uppercase border-t border-slate-800 pt-2 flex items-center justify-between flex-shrink-0">
                // X-API-KEY header will be injected automatically
              </div>

              <button 
                onClick={() => {
                  navigator.clipboard.writeText(getPlaygroundCode());
                  setCopiedCode(true);
                  setTimeout(() => setCopiedCode(false), 2000);
                }}
                className="absolute top-3 right-3 p-1.5 rounded-lg bg-secondary/90 hover:bg-primary border border-border text-muted-foreground hover:text-black transition-all flex items-center gap-1 opacity-0 group-hover/editor:opacity-100 focus:opacity-100"
                title="Copy code to clipboard"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5 text-black" /> : <Copy className="w-3.5 h-3.5" />}
                <span className="text-[10px] font-sans font-bold">{copiedCode ? "Copied" : "Copy"}</span>
              </button>
            </div>

            <div className="p-4 bg-slate-900 flex flex-col justify-between relative group/response">
              <div className="text-[9px] text-slate-500 uppercase tracking-wider font-bold mb-2">Response</div>
              <div className="overflow-hidden pr-1 flex-1 relative min-h-[200px]">
                {isRunningRequest ? (
                  <div className="absolute inset-0 flex items-center justify-center text-xs text-slate-500">
                    <RefreshCw className="w-4 h-4 animate-spin text-primary mr-1.5" /> Awaiting telemetry node handshake...
                  </div>
                ) : (
                  <pre className={`text-xs font-mono whitespace-pre leading-relaxed font-semibold select-text overflow-auto custom-scrollbar pr-2 absolute inset-0 ${responseDetails.status.startsWith('2') ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {rawResponseJSON}
                  </pre>
                )}
              </div>

              {/* Response Stats Footer */}
              <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono pt-2 border-t border-slate-800 mt-3 flex-shrink-0">
                <div>
                  Response: <span className="text-primary font-bold">{responseDetails.status}</span>
                </div>
                <div className="flex gap-2">
                  <span>{responseDetails.latency}</span>
                  <span>·</span>
                  <span>{responseDetails.rows}</span>
                  <span>·</span>
                  <span>{responseDetails.size}</span>
                </div>
              </div>

              {/* Copy Response button */}
              <button 
                onClick={() => {
                  navigator.clipboard.writeText(rawResponseJSON);
                  setCopiedResponse(true);
                  setTimeout(() => setCopiedResponse(false), 2000);
                }}
                className="absolute top-3 right-3 p-1.5 rounded-lg bg-secondary/90 hover:bg-primary border border-border text-muted-foreground hover:text-black transition-all flex items-center gap-1 opacity-0 group-hover/response:opacity-100 focus:opacity-100"
                title="Copy response body"
              >
                {copiedResponse ? <Check className="w-3.5 h-3.5 text-black" /> : <Copy className="w-3.5 h-3.5" />}
                <span className="text-[10px] font-sans font-bold">{copiedResponse ? "Copied" : "Copy"}</span>
              </button>
            </div>

          </div>

        </div>
      </>
    )}

      </div>

      {/* Right Sidebar containing Keys, Webhooks and limits */}
      <aside className="w-full xl:w-80 bg-card flex flex-col z-20">
        
        {/* API keys widget */}
        <div className="p-5 border-b border-border space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground font-mono">API keys</h3>
            <button 
              onClick={() => setShowNewKeyModal(true)}
              className="text-xs font-bold text-primary hover:underline"
            >
              + New
            </button>
          </div>

          <div className="space-y-3 font-mono">
            {apiKeys.map((key) => {
              const isRevealed = revealedKeyIds.includes(key.id);
              const isCopied = copiedKeyId === key.id;

              return (
                <div key={key.id} className="p-3 rounded-lg bg-secondary border border-border space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-foreground font-sans">{key.name}</span>
                    <span className="text-[8px] uppercase tracking-wide bg-primary/15 text-primary px-1.5 py-0.5 rounded border border-primary/25">
                      live
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-semibold text-muted-foreground tracking-widest truncate max-w-[130px]">
                      {isRevealed ? key.key : "••••••••••••••••••••••••••••••••"}
                    </span>
                    
                    <div className="flex items-center gap-1.5">
                      <button 
                        onClick={() => handleToggleKeyReveal(key.id)}
                        className="p-1 rounded hover:bg-black/5 dark:bg-white/5 text-muted-foreground hover:text-foreground"
                      >
                        {isRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                      <button 
                        onClick={() => handleCopyKey(key.id, key.key)}
                        className="p-1 rounded hover:bg-black/5 dark:bg-white/5 text-muted-foreground hover:text-foreground"
                      >
                        {isCopied ? <Check className="w-3.5 h-3.5 text-primary" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                      <button 
                        onClick={() => handleRevokeKey(key.id)}
                        className="p-1 rounded hover:bg-black/5 dark:bg-white/5 text-muted-foreground hover:text-rose-500"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="text-[9px] text-muted-foreground leading-tight font-medium">
                    Created {key.created} · Used {key.used}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Webhooks widget */}
        <div className="p-5 border-b border-border space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground font-mono">Webhooks</h3>
            <span className="text-[8px] uppercase tracking-wide bg-primary/15 text-primary px-1.5 py-0.5 rounded font-bold font-mono">
              3 active
            </span>
          </div>

          <div className="space-y-2 font-mono text-[10px]">
            {webhooks.map((hook) => (
              <div key={hook.id} className="p-3 rounded-lg bg-secondary border border-border space-y-1">
                <p className="text-foreground font-medium truncate">{hook.url}</p>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-[8px] uppercase tracking-wider text-muted-foreground">{hook.event}</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        </div>

      </aside>

    </div>
  );
}
