"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Terminal, 
  Play, 
  Save, 
  Sparkles, 
  Plus, 
  X, 
  HelpCircle, 
  CheckCircle,
  Database,
  ArrowRight,
  RefreshCw
} from "lucide-react";
import { getMockStore, saveMockStore, CustomerRow } from "@/lib/mock-store";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface QueryCondition {
  id: string;
  field: string;
  operator: string;
  value: string;
}

export default function QueryBuilderPage() {
  const [selectColumns, setSelectColumns] = useState<string[]>([
    "id", "name", "email", "mrr", "country"
  ]);
  const [conditions, setConditions] = useState<QueryCondition[]>([
    { id: "c1", field: "plan", operator: "equals", value: "Enterprise" },
    { id: "c2", field: "active", operator: "is", value: "true" },
    { id: "c3", field: "mrr", operator: ">", value: "1000" },
    { id: "c4", field: "joined", operator: "after", value: "2024-03-01" }
  ]);
  const [orderByField, setOrderByField] = useState("mrr");
  const [orderByDir, setOrderByDir] = useState("DESC");
  const [limitCount, setLimitCount] = useState(25);
  
  // Results states
  const [queriedRows, setQueriedRows] = useState<CustomerRow[]>([]);
  const [latency, setLatency] = useState(38);
  const [isRunning, setIsRunning] = useState(false);

  // Load from mock store
  const [customers, setCustomers] = useState<CustomerRow[]>([]);

  useEffect(() => {
    const store = getMockStore();
    setCustomers(store.customers);
  }, []);

  // Run the visual query on the actual customers list
  const runQuery = () => {
    setIsRunning(true);
    const start = performance.now();

    setTimeout(() => {
      let results = [...customers];

      // 1. Apply WHERE filters
      conditions.forEach(cond => {
        if (!cond.value) return;
        
        if (cond.field === "plan") {
          results = results.filter(r => r.plan.toLowerCase() === cond.value.toLowerCase());
        }
        if (cond.field === "active") {
          const isAct = cond.value === "true";
          results = results.filter(r => r.active === isAct);
        }
        if (cond.field === "mrr") {
          const num = Number(cond.value);
          if (cond.operator === ">") results = results.filter(r => r.mrr > num);
          if (cond.operator === "<") results = results.filter(r => r.mrr < num);
          if (cond.operator === "equals") results = results.filter(r => r.mrr === num);
        }
        if (cond.field === "joined") {
          results = results.filter(r => new Date(r.joined) > new Date(cond.value));
        }
      });

      // 2. Apply ORDER BY
      results.sort((a: any, b: any) => {
        let valA = a[orderByField];
        let valB = b[orderByField];
        
        if (typeof valA === "string") {
          return orderByDir === "ASC" ? valA.localeCompare(valB) : valB.localeCompare(valA);
        } else {
          return orderByDir === "ASC" ? valA - valB : valB - valA;
        }
      });

      // 3. Apply LIMIT
      results = results.slice(0, limitCount);

      setQueriedRows(results);
      const end = performance.now();
      setLatency(Math.round((end - start) + 12));
      setIsRunning(false);
    }, 400);
  };

  // Run query on load or config changes
  useEffect(() => {
    if (customers.length > 0) {
      runQuery();
    }
  }, [customers, selectColumns, conditions, orderByField, orderByDir, limitCount]);

  // Saved templates loader
  const loadTemplate = (templateName: string) => {
    if (templateName === "top_customers_q3") {
      setSelectColumns(["id", "name", "mrr", "country"]);
      setConditions([
        { id: "t1", field: "mrr", operator: ">", value: "4000" },
        { id: "t2", field: "active", operator: "is", value: "true" }
      ]);
      setOrderByField("mrr");
      setOrderByDir("DESC");
      setLimitCount(10);
    } else if (templateName === "active_subs_by_plan") {
      setSelectColumns(["id", "name", "email", "plan", "active"]);
      setConditions([
        { id: "t1", field: "active", operator: "is", value: "true" }
      ]);
      setOrderByField("plan");
      setOrderByDir("ASC");
      setLimitCount(50);
    } else if (templateName === "churn_risk_v2") {
      setSelectColumns(["id", "name", "email", "mrr", "active"]);
      setConditions([
        { id: "t1", field: "active", operator: "is", value: "false" },
        { id: "t2", field: "mrr", operator: ">", value: "50" }
      ]);
      setOrderByField("mrr");
      setOrderByDir("DESC");
      setLimitCount(5);
    } else if (templateName === "orders_last_24h") {
      setSelectColumns(["id", "name", "email", "joined"]);
      setConditions([
        { id: "t1", field: "joined", operator: "after", value: "2024-10-01" }
      ]);
      setOrderByField("joined");
      setOrderByDir("DESC");
      setLimitCount(25);
    }
  };

  // Generate dynamic SQL text representation
  const generateSQL = () => {
    const cols = selectColumns.join(", ") || "*";
    let whereClauses = "";
    if (conditions.length > 0) {
      whereClauses = "\nWHERE " + conditions.map((c, i) => {
        let op = "=";
        if (c.operator === "equals") op = "=";
        else if (c.operator === "is") op = "=";
        else if (c.operator === ">") op = ">";
        else if (c.operator === "<") op = "<";
        else if (c.operator === "after") op = ">";

        const val = (c.value === "true" || c.value === "false" || !isNaN(Number(c.value))) 
          ? c.value 
          : `'${c.value}'`;

        return `${i > 0 ? "  AND " : ""}${c.field} ${op} ${val}`;
      }).join("\n");
    }

    return `SELECT ${cols}
FROM customers${whereClauses}
ORDER BY ${orderByField} ${orderByDir}
LIMIT ${limitCount};`;
  };

  const handleAddCondition = () => {
    setConditions(prev => [
      ...prev,
      { id: Math.random().toString(), field: "mrr", operator: ">", value: "100" }
    ]);
  };

  const handleRemoveCondition = (id: string) => {
    setConditions(prev => prev.filter(c => c.id !== id));
  };

  const handleConditionChange = (id: string, key: keyof QueryCondition, val: string) => {
    setConditions(prev => prev.map(c => c.id === id ? { ...c, [key]: val } : c));
  };

  const handleAddColumn = () => {
    const remaining = ["id", "name", "email", "plan", "mrr", "active", "country", "joined", "site", "metadata"]
      .filter(col => !selectColumns.includes(col));
    if (remaining.length > 0) {
      setSelectColumns(prev => [...prev, remaining[0]]);
    }
  };

  return (
    <div className="flex-1 flex flex-col xl:flex-row bg-background min-h-[calc(100vh-4rem)] text-foreground">
      
      {/* Visual query builder panel */}
      <div className="flex-1 flex flex-col p-6 xl:p-8 space-y-6 border-b xl:border-b-0 xl:border-r border-border overflow-y-auto custom-scrollbar">
        
        {/* Title */}
        <div className="border-b border-border/50 pb-5">
          <h2 className="text-xl font-bold tracking-tight">Query Builder</h2>
          <p className="text-xs text-muted-foreground mt-0.5">Visual no-code query builder with SQL preview</p>
        </div>

        {/* Visual builder card */}
        <div className="bg-card border border-border rounded-xl p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground font-mono">Visual query builder</span>
              <span className="text-[10px] font-mono font-bold bg-primary/15 text-primary px-1.5 py-0.5 rounded border border-primary/25 lowercase">
                customers
              </span>
            </div>
            
            <div className="flex items-center gap-2">
              <Button variant="ghost" className="h-8 text-xs hover:bg-black/5 dark:bg-white/5 border border-border text-muted-foreground hover:text-foreground flex items-center gap-1.5 rounded-lg px-3">
                <Save className="w-3.5 h-3.5" /> Save query
              </Button>
              <Button onClick={runQuery} className="h-8 text-xs bg-primary hover:bg-[#0fa472] text-black font-bold px-3.5 rounded-lg flex items-center gap-1 border-none transition-all">
                <Play className="w-3.5 h-3.5 fill-black" /> Run
              </Button>
            </div>
          </div>

          <div className="space-y-5 font-mono text-xs">
            
            {/* SELECT columns row */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-start border-b border-border/30 pb-4">
              <div className="md:col-span-2 pt-1.5 text-muted-foreground uppercase font-bold tracking-wider text-[10px]">SELECT</div>
              <div className="md:col-span-10 flex flex-wrap items-center gap-2">
                {selectColumns.map((col) => (
                  <span key={col} className="inline-flex items-center gap-1 px-2.5 py-1 bg-secondary border border-border rounded-lg text-foreground font-mono lowercase">
                    {col}
                    <button onClick={() => setSelectColumns(prev => prev.filter(c => c !== col))} className="hover:text-rose-400 pl-1"><X className="w-3 h-3" /></button>
                  </span>
                ))}
                
                <button 
                  onClick={handleAddColumn}
                  className="px-2.5 py-1 border border-dashed border-border hover:border-primary text-muted-foreground hover:text-primary rounded-lg transition-all"
                >
                  + column
                </button>
              </div>
            </div>

            {/* FILTERS rows */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-start border-b border-border/30 pb-4">
              <div className="md:col-span-2 pt-1.5 text-muted-foreground uppercase font-bold tracking-wider text-[10px]">FILTERS</div>
              <div className="md:col-span-10 space-y-2">
                
                {conditions.map((cond, idx) => (
                  <div key={cond.id} className="flex items-center gap-2 flex-wrap">
                    <span className="text-muted-foreground font-bold uppercase w-12 text-[10px]">
                      {idx === 0 ? "WHERE" : "AND"}
                    </span>
                    
                    {/* field select */}
                    <Select 
                      value={cond.field} 
                      onValueChange={(val) => handleConditionChange(cond.id, "field", val ?? "")}
                    >
                      <SelectTrigger className="h-8 rounded-lg border border-border bg-secondary text-xs text-foreground px-2 focus:ring-1 focus:ring-[#10b981] focus:border-primary outline-none lowercase w-28">
                        <SelectValue placeholder="Field" />
                      </SelectTrigger>
                      <SelectContent className="bg-card border border-border text-foreground">
                        <SelectItem value="id">id</SelectItem>
                        <SelectItem value="name">name</SelectItem>
                        <SelectItem value="email">email</SelectItem>
                        <SelectItem value="plan">plan</SelectItem>
                        <SelectItem value="mrr">mrr</SelectItem>
                        <SelectItem value="active">active</SelectItem>
                        <SelectItem value="country">country</SelectItem>
                        <SelectItem value="joined">joined</SelectItem>
                      </SelectContent>
                    </Select>

                    {/* operator select */}
                    <Select 
                      value={cond.operator}
                      onValueChange={(val) => handleConditionChange(cond.id, "operator", val ?? "")}
                    >
                      <SelectTrigger className="h-8 rounded-lg border border-border bg-secondary text-xs text-foreground px-2 focus:ring-1 focus:ring-[#10b981] focus:border-primary outline-none lowercase w-24">
                        <SelectValue placeholder="Operator" />
                      </SelectTrigger>
                      <SelectContent className="bg-card border border-border text-foreground">
                        <SelectItem value="equals">equals</SelectItem>
                        <SelectItem value="is">is</SelectItem>
                        <SelectItem value=">">&gt;</SelectItem>
                        <SelectItem value="<">&lt;</SelectItem>
                        <SelectItem value="after">after</SelectItem>
                      </SelectContent>
                    </Select>

                    {/* value input */}
                    <Input 
                      value={cond.value}
                      onChange={(e) => handleConditionChange(cond.id, "value", e.target.value)}
                      className="h-8 w-28 rounded-lg border-border bg-secondary text-xs text-foreground"
                    />

                    {/* remove condition */}
                    <button onClick={() => handleRemoveCondition(cond.id)} className="p-1.5 rounded hover:bg-black/5 dark:bg-white/5 text-muted-foreground hover:text-rose-500 transition-all">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}

                <button 
                  onClick={handleAddCondition}
                  className="text-primary hover:underline font-semibold text-xs block pl-14 pt-1"
                >
                  + condition
                </button>
              </div>
            </div>

            {/* ORDER BY row */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center border-b border-border/30 pb-4">
              <div className="md:col-span-2 text-muted-foreground uppercase font-bold tracking-wider text-[10px]">ORDER BY</div>
              <div className="md:col-span-10 flex items-center gap-2">
                <Select 
                  value={orderByField}
                  onValueChange={(val) => setOrderByField(val ?? "")}
                >
                  <SelectTrigger className="h-8 rounded-lg border border-border bg-secondary text-xs text-foreground px-2 focus:ring-1 focus:ring-[#10b981] focus:border-primary outline-none lowercase w-28">
                    <SelectValue placeholder="Field" />
                  </SelectTrigger>
                  <SelectContent className="bg-card border border-border text-foreground">
                    <SelectItem value="id">id</SelectItem>
                    <SelectItem value="name">name</SelectItem>
                    <SelectItem value="mrr">mrr</SelectItem>
                    <SelectItem value="joined">joined</SelectItem>
                  </SelectContent>
                </Select>

                <Select 
                  value={orderByDir}
                  onValueChange={(val) => setOrderByDir(val ?? "")}
                >
                  <SelectTrigger className="h-8 rounded-lg border border-border bg-secondary text-xs text-foreground px-2 focus:ring-1 focus:ring-[#10b981] focus:border-primary outline-none w-24">
                    <SelectValue placeholder="Dir" />
                  </SelectTrigger>
                  <SelectContent className="bg-card border border-border text-foreground">
                    <SelectItem value="DESC">DESC</SelectItem>
                    <SelectItem value="ASC">ASC</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* LIMIT row */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
              <div className="md:col-span-2 text-muted-foreground uppercase font-bold tracking-wider text-[10px]">LIMIT</div>
              <div className="md:col-span-10">
                <Select 
                  value={String(limitCount)}
                  onValueChange={(val) => setLimitCount(Number(val ?? "25"))}
                >
                  <SelectTrigger className="h-8 rounded-lg border border-border bg-secondary text-xs text-foreground px-2 focus:ring-1 focus:ring-[#10b981] focus:border-primary outline-none w-24">
                    <SelectValue placeholder="Limit" />
                  </SelectTrigger>
                  <SelectContent className="bg-card border border-border text-foreground">
                    <SelectItem value="10">10</SelectItem>
                    <SelectItem value="25">25</SelectItem>
                    <SelectItem value="50">50</SelectItem>
                    <SelectItem value="100">100</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

          </div>
        </div>

        {/* SQL Preview block */}
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <div className="p-4 border-b border-border bg-card/60 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider font-mono">SQL Preview</span>
              <span className="text-[8px] font-mono font-bold bg-secondary border border-border px-1.5 py-0.5 rounded text-muted-foreground">
                read-only
              </span>
            </div>
            
            <Button variant="ghost" className="h-7 text-[10px] hover:bg-black/5 dark:bg-white/5 border border-border text-primary hover:text-[#0fa472] flex items-center gap-1 rounded-md px-2.5">
              <Sparkles className="w-3 h-3 text-primary" /> Improve with AI
            </Button>
          </div>
          
          <pre className="p-6 bg-slate-950 text-xs font-mono text-cyan-400 overflow-x-auto whitespace-pre leading-relaxed">
            {generateSQL()}
          </pre>
        </div>

      </div>

      {/* Right Sidebar panel containing live query outputs & templates */}
      <aside className="w-full xl:w-80 bg-card flex flex-col z-20">
        
        {/* Live preview header */}
        <div className="p-4 border-b border-border flex items-center justify-between bg-card/50">
          <div className="text-left font-mono">
            <h3 className="text-xs font-bold text-foreground font-sans">Live preview</h3>
            <p className="text-[9px] text-muted-foreground font-mono mt-0.5">
              {isRunning ? "Running..." : `${queriedRows.length} rows · ${latency}ms`}
            </p>
          </div>
          
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_8px_#10b981] animate-pulse" />
            <span className="text-[10px] font-bold text-primary font-mono uppercase">live</span>
          </div>
        </div>

        {/* Live Preview output table */}
        <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
          {isRunning ? (
            <div className="h-48 flex items-center justify-center text-muted-foreground font-sans text-xs">
              <RefreshCw className="w-5 h-5 animate-spin text-primary mr-2" /> Executing telemetry query...
            </div>
          ) : queriedRows.length === 0 ? (
            <div className="h-48 flex flex-col items-center justify-center text-muted-foreground font-sans text-xs text-center p-4">
              <Terminal className="w-7 h-7 text-muted-foreground mb-2" /> No rows returned. Check your filters.
            </div>
          ) : (
            <div className="overflow-x-auto border border-border rounded-lg">
              <table className="w-full text-left border-collapse text-[10px] font-mono">
                <thead>
                  <tr className="border-b border-border bg-secondary text-muted-foreground font-bold">
                    {selectColumns.map(col => (
                      <th key={col} className="p-2 lowercase">{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1c1e27]/40">
                  {queriedRows.map((row: any, i) => (
                    <tr key={i} className="hover:bg-black/5 dark:bg-white/5">
                      {selectColumns.map(col => {
                        const val = row[col];
                        let renderedVal = String(val);
                        if (col === "mrr") renderedVal = `$${val.toLocaleString()}`;
                        if (col === "active") renderedVal = val ? "true" : "false";

                        return (
                          <td key={col} className={`p-2 ${
                            col === "id" ? "text-muted-foreground" :
                            col === "mrr" ? "text-primary font-bold" :
                            "text-foreground"
                          }`}>
                            {renderedVal}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Saved Templates segment */}
        <div className="p-4 border-t border-border bg-secondary/10">
          <h3 className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider font-mono mb-3">Saved templates</h3>
          
          <div className="space-y-2 font-mono text-xs">
            {[
              { id: "active_subs_by_plan", label: "active_subs_by_plan" },
              { id: "orders_last_24h", label: "orders_last_24h" },
              { id: "churn_risk_v2", label: "churn_risk_v2" },
              { id: "top_customers_q3", label: "top_customers_q3" },
            ].map((tmpl) => (
              <button 
                key={tmpl.id}
                onClick={() => loadTemplate(tmpl.id)}
                className="w-full flex items-center justify-between p-2.5 rounded-lg bg-secondary border border-border hover:border-primary/30 hover:bg-secondary/80 text-muted-foreground hover:text-foreground transition-all text-left"
              >
                <span>{tmpl.label}</span>
                <Play className="w-3 h-3 text-primary fill-none" />
              </button>
            ))}
          </div>
        </div>

      </aside>

    </div>
  );
}
