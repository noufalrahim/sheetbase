"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { 
  FileText, 
  Terminal, 
  Code, 
  Layers, 
  BookOpen, 
  Check, 
  Copy,
  ChevronRight,
  ShieldAlert,
  Server
} from "lucide-react";

export default function DocsPage() {
  const [activeTab, setActiveTab] = useState("started");
  const [selectedKey, setSelectedKey] = useState("ss_live_fb75a02e88a0");
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(id);
    setTimeout(() => setCopiedText(null), 1500);
  };

  const docSections = [
    { id: "started", label: "Getting Started", icon: BookOpen },
    { id: "javascript", label: "Javascript SDK", icon: Code },
    { id: "python", label: "Python Client", icon: Terminal },
    { id: "rest", label: "REST Endpoints", icon: Server },
  ];

  return (
    <div className="flex-1 flex flex-col xl:flex-row bg-background min-h-[calc(100vh-4rem)] text-foreground">
      
      {/* Docs Sidebar Navigation (Left) */}
      <div className="w-full xl:w-72 p-6 border-b xl:border-b-0 xl:border-r border-border flex flex-col gap-4">
        <div>
          <h2 className="text-base font-extrabold tracking-wide flex items-center gap-2 text-foreground">
            <FileText className="w-5 h-5 text-primary" /> SDK & API Docs
          </h2>
          <p className="text-[10px] text-muted-foreground mt-0.5">Developer manuals and code reference playbooks</p>
        </div>

        {/* Dynamic Selector for API Key injects */}
        <div className="p-3 bg-card border border-border rounded-xl space-y-1.5 mt-2">
          <p className="text-[9px] font-bold text-muted-foreground uppercase tracking-wider font-mono">Dynamic Key inject</p>
          <select 
            value={selectedKey}
            onChange={(e) => setSelectedKey(e.target.value)}
            className="w-full h-8 px-2 border border-border bg-secondary text-[10px] text-primary font-mono rounded focus:border-primary focus:outline-none"
          >
            <option value="ss_live_fb75a02e88a0">ss_live_fb75a02e88a0 (Active Pro)</option>
            <option value="ss_pub_c902b11ef1b2">ss_pub_c902b11ef1b2 (Active Pub)</option>
          </select>
        </div>

        {/* Tab Buttons */}
        <div className="space-y-1 mt-4">
          {docSections.map((sec) => {
            const isActive = activeTab === sec.id;
            return (
              <button 
                key={sec.id}
                onClick={() => setActiveTab(sec.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 text-xs font-semibold rounded-lg transition-all border ${
                  isActive 
                    ? "bg-primary/5 text-primary border-primary/25" 
                    : "text-muted-foreground hover:bg-black/5 dark:bg-white/5 hover:text-foreground border-transparent"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <sec.icon className="w-4 h-4" />
                  <span>{sec.label}</span>
                </div>
                {isActive && <ChevronRight className="w-3.5 h-3.5" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Docs Content Panel (Right / Center) */}
      <div className="flex-1 p-6 xl:p-8 space-y-6 overflow-y-auto custom-scrollbar max-w-4xl">
        
        {/* Getting Started Page */}
        {activeTab === "started" && (
          <div className="space-y-6">
            <div className="space-y-2">
              <h1 className="text-xl font-extrabold tracking-tight">Getting Started</h1>
              <p className="text-xs text-muted-foreground">Learn how to instantly communicate with your cached spreadsheet database via REST, GraphQL, or our native SDK client.</p>
            </div>

            <div className="p-4 bg-primary/5 border border-primary/15 rounded-xl space-y-2">
              <h3 className="text-xs font-extrabold text-primary flex items-center gap-1.5 font-mono uppercase tracking-wider">
                <Check className="w-4 h-4" /> How it works
              </h3>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                Sheetserver reads and caches your sheet values automatically. We then parse the column headers, infer types (Strings, Numbers, Booleans), index them, and compile live routes with full CRUD access immediately.
              </p>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-extrabold text-foreground uppercase tracking-wider font-mono">1. Install SDK</h3>
              <div className="relative bg-[#050608] border border-border rounded-xl overflow-hidden">
                <div className="px-4 py-2 border-b border-border bg-[#050608]/80 flex justify-between items-center text-[10px]">
                  <span className="font-mono text-muted-foreground">terminal</span>
                  <button 
                    onClick={() => handleCopy("npm install @sheetserver/client", "c1")}
                    className="text-muted-foreground hover:text-primary flex items-center gap-1 font-mono uppercase text-[9px]"
                  >
                    {copiedText === "c1" ? <Check className="w-3.5 h-3.5 text-primary" /> : <Copy className="w-3.5 h-3.5" />} Copy
                  </button>
                </div>
                <pre className="p-4 text-[11px] font-mono text-primary/90"><code>npm install @sheetserver/client</code></pre>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <h3 className="text-xs font-extrabold text-foreground uppercase tracking-wider font-mono">2. Initialize Client</h3>
              <div className="relative bg-[#050608] border border-border rounded-xl overflow-hidden">
                <div className="px-4 py-2 border-b border-border bg-[#050608]/80 flex justify-between items-center text-[10px]">
                  <span className="font-mono text-muted-foreground">javascript</span>
                  <button 
                    onClick={() => handleCopy(`import { createClient } from "@sheetserver/client";\n\nconst sheetbase = createClient("http://localhost:3000", "${selectedKey}");`, "c2")}
                    className="text-muted-foreground hover:text-primary flex items-center gap-1 font-mono uppercase text-[9px]"
                  >
                    {copiedText === "c2" ? <Check className="w-3.5 h-3.5 text-primary" /> : <Copy className="w-3.5 h-3.5" />} Copy
                  </button>
                </div>
                <pre className="p-4 text-[11px] font-mono text-foreground/90">
                  <code>
                    {`import { createClient } from "@sheetserver/client";\n\nconst sheetbase = createClient("http://localhost:3000", "${selectedKey}");`}
                  </code>
                </pre>
              </div>
            </div>
          </div>
        )}

        {/* Javascript SDK Page */}
        {activeTab === "javascript" && (
          <div className="space-y-6">
            <div className="space-y-2">
              <h1 className="text-xl font-extrabold tracking-tight">JavaScript SDK Client</h1>
              <p className="text-xs text-muted-foreground">Interact with your database inside Web, React, Next.js, Node.js, or Electron environments.</p>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-extrabold text-foreground uppercase tracking-wider font-mono">Fetch and Query Rows</h3>
              <div className="relative bg-[#050608] border border-border rounded-xl overflow-hidden">
                <div className="px-4 py-2 border-b border-border bg-[#050608]/80 flex justify-between items-center text-[10px]">
                  <span className="font-mono text-muted-foreground">javascript</span>
                  <button 
                    onClick={() => handleCopy(`const { data, error } = await sheetbase\n  .from("customers")\n  .select("*")\n  .eq("plan", "Enterprise")\n  .gt("mrr", 1000)\n  .limit(10);`, "c3")}
                    className="text-muted-foreground hover:text-primary flex items-center gap-1 font-mono uppercase text-[9px]"
                  >
                    {copiedText === "c3" ? <Check className="w-3.5 h-3.5 text-primary" /> : <Copy className="w-3.5 h-3.5" />} Copy
                  </button>
                </div>
                <pre className="p-4 text-[11px] font-mono text-foreground/90">
                  <code>
                    {`// Chain filters visually\nconst { data, error } = await sheetbase\n  .from("customers")\n  .select("*")\n  .eq("plan", "Enterprise")\n  .gt("mrr", 1000)\n  .limit(10);`}
                  </code>
                </pre>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <h3 className="text-xs font-extrabold text-foreground uppercase tracking-wider font-mono">Insert New Record</h3>
              <div className="relative bg-[#050608] border border-border rounded-xl overflow-hidden">
                <div className="px-4 py-2 border-b border-border bg-[#050608]/80 flex justify-between items-center text-[10px]">
                  <span className="font-mono text-muted-foreground">javascript</span>
                  <button 
                    onClick={() => handleCopy(`const { data, error } = await sheetbase\n  .from("customers")\n  .insert({\n    name: "John Connor",\n    email: "john@skynet.com",\n    plan: "Pro"\n  });`, "c4")}
                    className="text-muted-foreground hover:text-primary flex items-center gap-1 font-mono uppercase text-[9px]"
                  >
                    {copiedText === "c4" ? <Check className="w-3.5 h-3.5 text-primary" /> : <Copy className="w-3.5 h-3.5" />} Copy
                  </button>
                </div>
                <pre className="p-4 text-[11px] font-mono text-foreground/90">
                  <code>
                    {`const { data, error } = await sheetbase\n  .from("customers")\n  .insert({\n    name: "John Connor",\n    email: "john@skynet.com",\n    plan: "Pro"\n  });`}
                  </code>
                </pre>
              </div>
            </div>
          </div>
        )}

        {/* Python Client Docs */}
        {activeTab === "python" && (
          <div className="space-y-6">
            <div className="space-y-2">
              <h1 className="text-xl font-extrabold tracking-tight">Python Client SDK</h1>
              <p className="text-xs text-muted-foreground">Query, sync, and back up your datasets inside Django, FastAPI, Flask, or data science Jupyter workbooks.</p>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-extrabold text-foreground uppercase tracking-wider font-mono">Initialize and Fetch</h3>
              <div className="relative bg-[#050608] border border-border rounded-xl overflow-hidden">
                <div className="px-4 py-2 border-b border-border bg-[#050608]/80 flex justify-between items-center text-[10px]">
                  <span className="font-mono text-muted-foreground">python</span>
                  <button 
                    onClick={() => handleCopy(`from sheetserver import Sheetbase\n\nsheetbase = Sheetbase("http://localhost:3000", "${selectedKey}")\n\n# Query rows\ncustomers = sheetbase.from_("customers").select("*").eq("plan", "Enterprise").execute()`, "c5")}
                    className="text-muted-foreground hover:text-primary flex items-center gap-1 font-mono uppercase text-[9px]"
                  >
                    {copiedText === "c5" ? <Check className="w-3.5 h-3.5 text-primary" /> : <Copy className="w-3.5 h-3.5" />} Copy
                  </button>
                </div>
                <pre className="p-4 text-[11px] font-mono text-foreground/90 font-semibold">
                  <code>
                    {`from sheetserver import Sheetbase\n\nsheetbase = Sheetbase("http://localhost:3000", "${selectedKey}")\n\n# Query rows\ncustomers = sheetbase.from_("customers").select("*").eq("plan", "Enterprise").execute()`}
                  </code>
                </pre>
              </div>
            </div>
          </div>
        )}

        {/* REST API Reference */}
        {activeTab === "rest" && (
          <div className="space-y-6">
            <div className="space-y-2">
              <h1 className="text-xl font-extrabold tracking-tight">REST API HTTP Endpoints</h1>
              <p className="text-xs text-muted-foreground">Raw HTTP CRUD calls compatible with curl, Postman, webhooks, or other server integrations.</p>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-extrabold text-foreground uppercase tracking-wider font-mono">cURL Querying GET</h3>
              <div className="relative bg-[#050608] border border-border rounded-xl overflow-hidden">
                <div className="px-4 py-2 border-b border-border bg-[#050608]/80 flex justify-between items-center text-[10px]">
                  <span className="font-mono text-muted-foreground">bash</span>
                  <button 
                    onClick={() => handleCopy(`curl -X GET "http://localhost:3000/v1/customers?plan=eq.Enterprise" \\\n  -H "Authorization: Bearer ${selectedKey}"`, "c6")}
                    className="text-muted-foreground hover:text-primary flex items-center gap-1 font-mono uppercase text-[9px]"
                  >
                    {copiedText === "c6" ? <Check className="w-3.5 h-3.5 text-primary" /> : <Copy className="w-3.5 h-3.5" />} Copy
                  </button>
                </div>
                <pre className="p-4 text-[11px] font-mono text-primary/90">
                  <code>
                    {`curl -X GET "http://localhost:3000/v1/customers?plan=eq.Enterprise" \\\n  -H "Authorization: Bearer ${selectedKey}"`}
                  </code>
                </pre>
              </div>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
