"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useSession, signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { 
  Database, 
  ArrowRight, 
  Check, 
  Filter, 
  SlidersHorizontal, 
  Layers, 
  Code2, 
  Lock,
  Cpu, 
  Sparkles
} from "lucide-react";

export default function LandingPage() {
  const { data: session, status } = useSession();
  const [activeLang, setActiveLang] = useState<"ts" | "py" | "curl" | "gql">("ts");

  const [dynamicColumns, setDynamicColumns] = useState<string[]>(['id', 'name', 'mrr']);
  const [dynamicTableName, setDynamicTableName] = useState<string>('customers');

  useEffect(() => {
    if (status === "authenticated") {
      fetch("/api/sheets")
        .then(res => res.json())
        .then(async data => {
          if (data.sheets && data.sheets.length > 0) {
            const firstSheet = data.sheets[0];
            setDynamicTableName(firstSheet.name);
            
            const colsRes = await fetch(`/api/google/sheets?spreadsheetId=${firstSheet.spreadsheetId}&sheetTabName=${firstSheet.sheetName}`);
            const colsData = await colsRes.json();
            if (colsData.rows && colsData.rows.length > 0) {
              const rawHeaders = colsData.rows[0];
              const cleanHeaders = rawHeaders.map((h: string) => h.trim().toLowerCase().replace(/\s+/g, "_"));
              if (cleanHeaders.length > 0) {
                setDynamicColumns(cleanHeaders);
              }
            }
          }
        })
        .catch(console.error);
    }
  }, [status]);

  // Code samples for different tabs
  const tsCols = dynamicColumns.slice(0, 3).map(c => `'${c}'`).join(', ');
  const filterCol = dynamicColumns.length > 3 ? dynamicColumns[3] : (dynamicColumns[1] || dynamicColumns[0]);
  const orderCol = dynamicColumns.length > 2 ? dynamicColumns[2] : dynamicColumns[0];

  const insertProps = dynamicColumns.filter(c => c !== 'id').slice(0, 4).map(c => `  ${c}: "value"`).join(",\n");
  const insertJson = "{\n" + dynamicColumns.filter(c => c !== 'id').slice(0, 4).map(c => `    "${c}": "value"`).join(",\n") + "\n  }";

  const codeSamples = {
    ts: `import { createClient } from '@sheetbase/js'

const sb = createClient(
  process.env.SHEETBASE_URL!, 
  process.env.SHEETBASE_KEY!
)

// Query records
const { data } = await sb
  .from('${dynamicTableName}')
  .select(${tsCols})
  .eq('${filterCol}', 'value')
  .order('${orderCol}', { desc: true })
  .limit(10)

// Insert a new record
await sb.from('${dynamicTableName}').insert({
${insertProps}
})`,
    py: `from sheetbase import create_client
import os

sb = create_client(
    url=os.environ.get("SHEETBASE_URL"),
    key=os.environ.get("SHEETBASE_KEY")
)

# Query records
results = (sb.table("${dynamicTableName}")
             .select(${dynamicColumns.slice(0, 3).map(c => `"${c}"`).join(", ")})
             .eq("${filterCol}", "value")
             .order_by("${orderCol}", desc=True)
             .limit(10)
             .execute())

# Insert a new record
sb.table("${dynamicTableName}").insert(${insertJson}).execute()`,
    curl: `# Query records
curl -X GET "https://api.sheetbase.app/v1/${dynamicTableName}?${filterCol}=eq.value&limit=10" \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json"

# Insert a new record
curl -X POST "https://api.sheetbase.app/v1/${dynamicTableName}" \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '${insertJson}'`,
    gql: `query GetRecords {
  ${dynamicTableName}(
    where: { ${filterCol}: { _eq: "value" } }
    order_by: { ${orderCol}: desc }
    limit: 10
  ) {
    ${dynamicColumns.slice(0, 3).join("\n    ")}
  }
}

mutation CreateRecord {
  insert_${dynamicTableName}_one(object: ${insertJson.replace(/"([^"]+)":/g, '$1:')}) {
    id
    ${dynamicColumns.length > 1 ? dynamicColumns[1] : ""}
  }
}`
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#060709] text-[#f3f4f6] font-sans selection:bg-[#10b981]/30 overflow-x-hidden">
      
      {/* Dynamic Glowing Mesh Grid Background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#08331e12_1px,transparent_1px),linear-gradient(to_bottom,#08331e12_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[600px] bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.08),transparent_50%)] pointer-events-none" />

      {/* Navigation Header */}
      <header className="fixed top-0 w-full z-50 border-b border-[#14161f] bg-[#060709]/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#10b981] flex items-center justify-center text-black shadow-[0_0_15px_rgba(16,185,129,0.25)]">
                <Database className="w-4.5 h-4.5 stroke-[2.5]" />
              </div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg text-white tracking-tight">Sheetbase</span>
                <span className="text-[9px] font-bold bg-[#10b981]/15 text-[#10b981] border border-[#10b981]/25 px-1.5 py-0.5 rounded font-mono uppercase tracking-wider">Beta</span>
              </div>
            </Link>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-[13px] font-medium text-[#8a8f98]">
            <Link href="#product" className="hover:text-white transition-colors">Product</Link>
            <Link href="#developers" className="hover:text-white transition-colors">Developers</Link>
            <Link href="#pricing" className="hover:text-white transition-colors">Pricing</Link>
            <Link href="#docs" className="hover:text-white transition-colors">Docs</Link>
            <Link href="#changelog" className="hover:text-white transition-colors">Changelog</Link>
          </nav>

          <div className="flex items-center gap-4">
            {status === "authenticated" ? (
              <Link href="/dashboard" className="h-9 px-4 text-xs font-bold bg-[#10b981] text-black hover:bg-[#0fa472] rounded-lg transition-all flex items-center justify-center border-none shadow-[0_0_15px_rgba(16,185,129,0.15)]">
                Go to Dashboard
              </Link>
            ) : (
              <>
                <button onClick={() => signIn("google")} className="text-[13px] font-semibold text-[#8a8f98] hover:text-white transition-colors bg-transparent border-none outline-none cursor-pointer">
                  Sign in
                </button>
                <button onClick={() => signIn("google")} className="h-9 px-4 text-xs font-bold bg-[#10b981] text-black hover:bg-[#0fa472] rounded-lg transition-all flex items-center justify-center border-none shadow-[0_0_15px_rgba(16,185,129,0.15)] cursor-pointer">
                  Start free
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        
        {/* HERO SECTION */}
        <section id="product" className="relative pt-32 pb-24 overflow-hidden">
          <div className="max-w-7xl mx-auto px-6 text-center relative z-10 flex flex-col items-center">
            
            {/* Top Announcement Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#10b981]/10 text-[#10b981] text-[11px] font-medium border border-[#10b981]/20 mb-8 backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5 fill-[#10b981]/20 animate-pulse" />
              <span>Introducing AI Query Builder</span>
              <span className="text-[#8a8f98] mx-1">•</span>
              <span className="text-white hover:underline cursor-pointer flex items-center gap-0.5">Read post <ArrowRight className="w-3 h-3 inline" /></span>
            </div>

            {/* Giant Title */}
            <h1 className="text-4xl sm:text-6xl md:text-7.5xl font-extrabold tracking-tight mb-6 text-white max-w-4xl leading-[1.05]">
              Your <span className="text-[#10b981]">Google Sheet</span> <br />
              is now a real database.
            </h1>

            {/* Sub-text */}
            <p className="text-[#8a8f98] text-base sm:text-lg max-w-2xl mx-auto leading-relaxed mb-10 font-medium">
              Sheetbase turns any Google Sheet into a typed backend with REST + GraphQL APIs, automations, row-level permissions, and AI — without leaving your spreadsheet.
            </p>

            {/* Action CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-4">
              {status === "authenticated" ? (
                <Link href="/dashboard" className="h-11 px-6 text-sm font-bold bg-[#10b981] text-black hover:bg-[#0fa472] rounded-lg flex items-center gap-2 transition-all shadow-[0_0_20px_rgba(16,185,129,0.2)] border-none">
                  Go to Dashboard <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <>
                  <button onClick={() => signIn("google")} className="h-11 px-6 text-sm font-bold bg-[#10b981] text-black hover:bg-[#0fa472] rounded-lg flex items-center gap-2 transition-all shadow-[0_0_20px_rgba(16,185,129,0.2)] border-none cursor-pointer">
                    Connect a sheet <ArrowRight className="w-4 h-4" />
                  </button>
                  <button onClick={() => signIn("google")} className="h-11 px-6 text-sm font-semibold border border-[#1c1e27] hover:border-[#8a8f98]/30 hover:bg-white/5 rounded-lg flex items-center justify-center transition-all text-white bg-transparent cursor-pointer">
                    View live demo
                  </button>
                </>
              )}
            </div>

            {/* Small trust triggers */}
            <p className="text-[10px] text-[#6a6f78] font-mono tracking-wide uppercase mt-4 mb-20">
              No credit card • 10k free rows • 1-click Google OAuth
            </p>

            {/* Browser Dashboard Visual Teaser */}
            <div className="w-full max-w-5xl relative group">
              
              {/* Backglow element */}
              <div className="absolute -inset-4 bg-[#10b981]/10 rounded-[2rem] blur-3xl opacity-50 group-hover:opacity-75 transition-opacity duration-1000" />
              
              <div className="relative rounded-xl border border-[#1c1e27] bg-[#0c0d12] overflow-hidden shadow-[0_0_50px_-20px_rgba(0,0,0,0.8)] text-left font-sans">
                
                {/* Header */}
                <div className="h-11 border-b border-[#1c1e27] bg-[#08090c] flex items-center justify-between px-4">
                  <div className="flex gap-2">
                    <div className="w-3 h-3 rounded-full bg-[#ff5f56]" />
                    <div className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
                    <div className="w-3 h-3 rounded-full bg-[#27c93f]" />
                  </div>
                  
                  <div className="h-6 px-4 rounded-md bg-[#111216] border border-[#1c1e27] text-[10px] text-[#8a8f98] flex items-center gap-1.5 font-mono">
                    <span className="text-[#6a6f78]">sheetbase.app/</span>customers
                  </div>
                  
                  <div className="w-12" />
                </div>

                <div className="flex min-h-[440px] divide-x divide-[#1c1e27] bg-[#0c0d12]">
                  
                  {/* Visual Teaser Sidebar */}
                  <aside className="w-48 p-4 hidden md:block space-y-6 bg-[#08090c]">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[9px] font-bold uppercase tracking-wider text-[#6a6f78] font-mono px-2">
                        <span>Tables</span>
                        <span className="text-white hover:text-[#10b981] cursor-pointer">+</span>
                      </div>
                      <div className="space-y-0.5">
                        <div className="flex items-center justify-between px-2 py-1.5 rounded-lg bg-[#10b981]/10 text-[#10b981] text-xs font-semibold font-mono">
                          <span>customers</span>
                          <span className="text-[10px] opacity-80">1,284</span>
                        </div>
                        {[
                          { name: "subscriptions", count: "882" },
                          { name: "invoices", count: "3,487" },
                          { name: "events", count: "98.2k" },
                          { name: "support_tickets", count: "146" },
                          { name: "team_members", count: "24" }
                        ].map(t => (
                          <div key={t.name} className="flex items-center justify-between px-2 py-1.5 text-[#8a8f98] hover:text-white text-xs font-mono transition-colors cursor-pointer">
                            <span>{t.name}</span>
                            <span className="text-[10px] text-[#6a6f78]">{t.count}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="text-[9px] font-bold uppercase tracking-wider text-[#6a6f78] font-mono px-2">Saved</div>
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-1.5 px-2 py-1 text-xs text-[#8a8f98] font-mono">
                          <span className="text-[#6a6f78]">☆</span> active_pro_users
                        </div>
                        <div className="flex items-center gap-1.5 px-2 py-1 text-xs text-[#8a8f98] font-mono">
                          <span className="text-[#6a6f78]">☆</span> churned_last_30d
                        </div>
                      </div>
                    </div>
                  </aside>

                  {/* Visual Teaser Table Area */}
                  <div className="flex-1 p-4 overflow-x-auto space-y-4">
                    
                    {/* Header Controls */}
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-white font-mono">customers</span>
                        <span className="text-[10px] font-mono bg-[#10b981]/15 text-[#10b981] px-1.5 py-0.5 rounded border border-[#10b981]/25">
                          6 cols · 1,284 rows
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-1.5 text-[11px] font-medium">
                        <button className="h-7 px-2.5 rounded-lg border border-[#1c1e27] hover:bg-white/5 text-[#8a8f98] hover:text-white flex items-center gap-1 font-mono">
                          <Filter className="w-3 h-3" /> Filter
                        </button>
                        <button className="h-7 px-2.5 rounded-lg border border-[#1c1e27] hover:bg-white/5 text-[#8a8f98] hover:text-white flex items-center gap-1 font-mono">
                          <SlidersHorizontal className="w-3 h-3" /> Sort
                        </button>
                        <button className="h-7 px-2.5 rounded-lg border border-[#1c1e27] hover:bg-white/5 text-[#8a8f98] hover:text-white flex items-center gap-1 font-mono">
                          <Layers className="w-3 h-3" /> Group
                        </button>
                        <button className="h-7 px-2.5 rounded-lg bg-[#10b981] hover:bg-[#0fa472] text-black font-bold flex items-center gap-0.5 border-none">
                          + New row
                        </button>
                      </div>
                    </div>

                    {/* Table View */}
                    <div className="border border-[#1c1e27] rounded-lg overflow-hidden">
                      <table className="w-full text-left border-collapse text-[11px] font-mono whitespace-nowrap">
                        <thead>
                          <tr className="border-b border-[#1c1e27] bg-[#08090c] text-[#6a6f78] font-bold">
                            <th className="p-2 w-16">ID</th>
                            <th className="p-2">NAME</th>
                            <th className="p-2">EMAIL</th>
                            <th className="p-2">PLAN</th>
                            <th className="p-2 text-right">MRR</th>
                            <th className="p-2 w-24">STATUS</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#1c1e27]/40 bg-[#0c0d12]">
                          {[
                            { id: "usr_01", name: "Ada Lovelace", email: "ada@analytical.dev", plan: "Pro", mrr: 240, status: "active", color: "bg-[#10b981] shadow-[#10b981]" },
                            { id: "usr_02", name: "Linus Torvalds", email: "linus@kernel.org", plan: "Team", mrr: 480, status: "active", color: "bg-[#10b981] shadow-[#10b981]" },
                            { id: "usr_03", name: "Grace Hopper", email: "grace@cobol.mil", plan: "Pro", mrr: 240, status: "trialing", color: "bg-[#f59e0b] shadow-[#f59e0b]" },
                            { id: "usr_04", name: "Alan Turing", email: "alan@enigma.uk", plan: "Hobby", mrr: 0, status: "active", color: "bg-[#10b981] shadow-[#10b981]" },
                            { id: "usr_05", name: "Margaret Hamilton", email: "margaret@apollo.gov", plan: "Team", mrr: 480, status: "past_due", color: "bg-[#f43f5e] shadow-[#f43f5e]" },
                            { id: "usr_06", name: "Donald Knuth", email: "knuth@stanford.edu", plan: "Pro", mrr: 240, status: "active", color: "bg-[#10b981] shadow-[#10b981]" }
                          ].map((row) => (
                            <tr key={row.id} className="hover:bg-white/5">
                              <td className="p-2 text-[#6a6f78]">{row.id}</td>
                              <td className="p-2 text-white font-semibold font-sans">{row.name}</td>
                              <td className="p-2 text-[#8a8f98]">{row.email}</td>
                              <td className="p-2">
                                <span className="inline-block px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-[9px] font-bold tracking-wide uppercase text-white">
                                  {row.plan}
                                </span>
                              </td>
                              <td className="p-2 text-right text-white font-semibold font-mono">${row.mrr}</td>
                              <td className="p-2">
                                <span className="inline-flex items-center gap-1.5 text-[9px] font-semibold tracking-wider font-mono">
                                  <span className={`w-1.5 h-1.5 rounded-full ${row.color} shadow-[0_0_8px]`} />
                                  <span className={row.status === "active" ? "text-[#10b981]" : row.status === "trialing" ? "text-[#f59e0b]" : "text-[#f43f5e]"}>
                                    {row.status}
                                  </span>
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Floating mini code card absolute overlay (bottom-right style) */}
                    <div className="absolute bottom-4 right-4 max-w-xs rounded-lg border border-[#1c1e27] bg-[#0c0d12] shadow-2xl p-3 font-mono text-[10px] hidden lg:block scale-95 border-emerald-500/25">
                      <div className="flex items-center justify-between text-[#6a6f78] border-b border-[#1c1e27] pb-1.5 mb-1.5">
                        <span className="text-[#10b981] font-bold">POST - /v1/customers</span>
                        <span>node.js</span>
                      </div>
                      <pre className="text-[#8a8f98] leading-tight">
{`await sb.from('customers')
  .insert({
    name: 'Ada Lovelace',
    email: 'ada@analytical.dev',
    mrr: 240,
    plan: 'Pro'
  })`}
                      </pre>
                    </div>

                  </div>
                </div>

              </div>
            </div>

          </div>
        </section>

        {/* LOGO SHIELD/TRUSTED BY logos */}
        <section className="border-t border-[#14161f]/50 py-12 bg-[#060709]">
          <div className="max-w-7xl mx-auto px-6 text-center">
            <p className="text-[10px] font-bold tracking-[0.25em] text-[#6a6f78] uppercase mb-8">
              Trusted by 12,000+ developers and teams at
            </p>
            <div className="flex flex-wrap items-center justify-center gap-x-16 gap-y-6 opacity-30 select-none">
              {["linear", "notion", "cron", "stripe", "replit", "loom"].map(logo => (
                <span key={logo} className="font-mono text-lg font-bold text-white tracking-widest uppercase hover:opacity-100 transition-opacity duration-300">
                  {logo}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* PLATFORM EVERYTHING A BACKEND NEEDS SECTION */}
        <section id="developers" className="py-24 border-t border-[#14161f] bg-[#060709]">
          <div className="max-w-7xl mx-auto px-6">
            
            {/* Title Block */}
            <div className="text-center mb-16 space-y-2">
              <p className="text-xs font-bold text-[#10b981] uppercase tracking-widest font-mono">Platform</p>
              <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
                Everything a backend needs. <br />
                <span className="text-[#8a8f98]">Without the backend.</span>
              </h2>
            </div>

            {/* Platform Feature Grid */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mb-6">
              
              {/* Feature 1: Sheets, typed. */}
              <div className="md:col-span-7 rounded-xl border border-[#1c1e27] bg-[#0c0d12] p-6 flex flex-col justify-between group hover:border-[#10b981]/20 transition-all duration-300">
                <div className="space-y-2 mb-6">
                  <div className="w-9 h-9 rounded-lg bg-[#10b981]/10 flex items-center justify-center text-[#10b981] border border-[#10b981]/20">
                    <Database className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-white">Sheets, typed.</h3>
                  <p className="text-xs text-[#8a8f98] leading-relaxed">
                    Auto-detect column types: text, number, boolean, date, JSON, image, URL — and edit them like a real schema.
                  </p>
                </div>

                {/* Inside visual schema representation */}
                <div className="rounded-lg border border-[#1c1e27]/50 bg-[#08090c] p-4 font-mono text-[10px] space-y-3">
                  <div className="flex items-center justify-between text-[#6a6f78] border-b border-[#1c1e27]/30 pb-2">
                    <span className="text-white uppercase font-bold tracking-wide">customers</span>
                    <span>SCHEMA DESIGNER</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between border-b border-[#1c1e27]/20 pb-1.5">
                        <span className="text-[#8a8f98]">id</span>
                        <span className="text-[#3b82f6] font-bold">uuid</span>
                      </div>
                      <div className="flex items-center justify-between border-b border-[#1c1e27]/20 pb-1.5">
                        <span className="text-[#8a8f98]">email</span>
                        <span className="text-[#eab308] font-bold">email</span>
                      </div>
                      <div className="flex items-center justify-between border-b border-[#1c1e27]/20 pb-1.5">
                        <span className="text-[#8a8f98]">is_active</span>
                        <span className="text-indigo-400 font-bold">boolean</span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between border-b border-[#1c1e27]/20 pb-1.5">
                        <span className="text-[#8a8f98]">name</span>
                        <span className="text-[#10b981] font-bold">text</span>
                      </div>
                      <div className="flex items-center justify-between border-b border-[#1c1e27]/20 pb-1.5">
                        <span className="text-[#8a8f98]">mrr</span>
                        <span className="text-rose-400 font-bold">number</span>
                      </div>
                      <div className="flex items-center justify-between border-b border-[#1c1e27]/20 pb-1.5">
                        <span className="text-[#8a8f98]">metadata</span>
                        <span className="text-cyan-400 font-bold">json</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Feature 2: Instant APIs */}
              <div className="md:col-span-5 rounded-xl border border-[#1c1e27] bg-[#0c0d12] p-6 flex flex-col justify-between group hover:border-[#10b981]/20 transition-all duration-300">
                <div className="space-y-2 mb-6">
                  <div className="w-9 h-9 rounded-lg bg-[#10b981]/10 flex items-center justify-center text-[#10b981] border border-[#10b981]/20">
                    <Code2 className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-white">Instant APIs</h3>
                  <p className="text-xs text-[#8a8f98] leading-relaxed">
                    Every sheet ships with a REST + GraphQL endpoint, OpenAPI docs, and SDKs.
                  </p>
                </div>

                {/* Visual code box representation */}
                <div className="rounded-lg border border-[#1c1e27]/50 bg-[#08090c] p-4 font-mono text-[10px] space-y-3">
                  <div className="space-y-1">
                    <div className="text-[#6a6f78]">// REST</div>
                    <div className="text-white">
                      <span className="text-[#10b981] font-bold">GET</span> /v1/customers?<span className="text-[#eab308]">plan=Pro</span>
                    </div>
                  </div>
                  <div className="space-y-1 border-t border-[#1c1e27]/40 pt-2">
                    <div className="text-[#6a6f78]">// SDK</div>
                    <div className="text-[#8a8f98]">
                      sb.from(<span className="text-emerald-400">'customers'</span>).eq(<span className="text-emerald-400">'plan'</span>, <span className="text-emerald-400">'Pro'</span>)
                    </div>
                  </div>
                </div>
              </div>

            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mb-6">
              
              {/* Feature 3: Visual automations */}
              <div className="md:col-span-5 rounded-xl border border-[#1c1e27] bg-[#0c0d12] p-6 flex flex-col justify-between group hover:border-[#10b981]/20 transition-all duration-300">
                <div className="space-y-2 mb-6">
                  <div className="w-9 h-9 rounded-lg bg-[#10b981]/10 flex items-center justify-center text-[#10b981] border border-[#10b981]/20">
                    <Cpu className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-white">Visual automations</h3>
                  <p className="text-xs text-[#8a8f98] leading-relaxed">
                    Trigger emails, webhooks, and AI steps when rows change.
                  </p>
                </div>

                {/* Visual stacked automation steps */}
                <div className="space-y-2 font-mono text-[10px]">
                  <div className="rounded-lg border border-[#10b981]/30 bg-[#10b981]/5 px-3.5 py-2 flex items-center justify-between text-[#10b981] font-bold">
                    <span>Row inserted</span>
                    <span>↓</span>
                  </div>
                  <div className="rounded-lg border border-blue-500/30 bg-blue-500/5 px-3.5 py-2 flex items-center justify-between text-blue-400 font-bold">
                    <span>If plan = Pro</span>
                    <span>↓</span>
                  </div>
                  <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 px-3.5 py-2 flex items-center justify-between text-amber-400 font-bold">
                    <span>Send Slack</span>
                    <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                      <path d="M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523 2.528 2.528 0 0 1-2.522-2.523 2.528 2.528 0 0 1 2.522-2.52h2.52v2.52zm1.261 0a2.528 2.528 0 0 1 2.52-2.52h5.043a2.528 2.528 0 0 1 2.522 2.52v5.042a2.528 2.528 0 0 1-2.522 2.52H8.823a2.528 2.528 0 0 1-2.52-2.52v-5.042zM8.823 5.043a2.528 2.528 0 0 1-2.52-2.522A2.528 2.528 0 0 1 8.823 0a2.528 2.528 0 0 1 2.522 2.522v2.521h-2.522zm0 1.261a2.528 2.528 0 0 1 2.522 2.52v5.043a2.528 2.528 0 0 1-2.522 2.522H3.78a2.528 2.528 0 0 1-2.522-2.522V8.824a2.528 2.528 0 0 1 2.522-2.52h5.043zm10.135 3.779a2.528 2.528 0 0 1 2.522-2.52 2.528 2.528 0 0 1 2.52 2.52 2.528 2.528 0 0 1-2.52 2.522h-2.522v-2.522zm-1.262 0a2.528 2.528 0 0 1-2.52 2.52h-5.043a2.528 2.528 0 0 1-2.522-2.52V3.78a2.528 2.528 0 0 1 2.522-2.522h5.043a2.528 2.528 0 0 1 2.52 2.522v5.043zm-3.781 10.135a2.528 2.528 0 0 1 2.52 2.522a2.528 2.528 0 0 1-2.52 2.52c-1.393 0-2.523-1.13-2.523-2.52v-2.522h2.523zm0-1.262a2.528 2.528 0 0 1-2.523-2.52v-5.043a2.528 2.528 0 0 1 2.523-2.522h5.043a2.528 2.528 0 0 1 2.522 2.522v5.043a2.528 2.528 0 0 1-2.522 2.52h-5.043z"/>
                    </svg>
                  </div>
                </div>
              </div>

              {/* Feature 4: Row & column-level security */}
              <div className="md:col-span-7 rounded-xl border border-[#1c1e27] bg-[#0c0d12] p-6 flex flex-col justify-between group hover:border-[#10b981]/20 transition-all duration-300">
                <div className="space-y-2 mb-6">
                  <div className="w-9 h-9 rounded-lg bg-[#10b981]/10 flex items-center justify-center text-[#10b981] border border-[#10b981]/20">
                    <Lock className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-white">Row & column-level security</h3>
                  <p className="text-xs text-[#8a8f98] leading-relaxed">
                    Define rules that scope what users, roles and API keys can read or write.
                  </p>
                </div>

                {/* Inner permission matrix table */}
                <div className="rounded-lg border border-[#1c1e27]/50 bg-[#08090c] p-3 overflow-x-auto">
                  <table className="w-full text-left border-collapse text-[9px] font-mono whitespace-nowrap">
                    <thead>
                      <tr className="border-b border-[#1c1e27]/30 text-[#6a6f78] font-bold">
                        <th className="pb-1.5 w-1/4">ROLE</th>
                        <th className="pb-1.5 text-center">READ</th>
                        <th className="pb-1.5 text-center">WRITE</th>
                        <th className="pb-1.5">SCOPE</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1c1e27]/20 text-[#8a8f98]">
                      {[
                        { role: "admin", read: "✓", write: "✓", scope: "*", rCol: "text-[#10b981]", wCol: "text-[#10b981]" },
                        { role: "editor", read: "✓", write: "✓", scope: "own rows", rCol: "text-[#10b981]", wCol: "text-[#10b981]" },
                        { role: "viewer", read: "✓", write: "✗", scope: "*", rCol: "text-[#10b981]", wCol: "text-[#f43f5e]" },
                        { role: "anon", read: "✗", write: "✗", scope: "*", rCol: "text-[#f43f5e]", wCol: "text-[#f43f5e]" }
                      ].map((item, idx) => (
                        <tr key={idx}>
                          <td className="py-1 text-white font-bold">{item.role}</td>
                          <td className={`py-1 text-center font-bold ${item.rCol}`}>{item.read}</td>
                          <td className={`py-1 text-center font-bold ${item.wCol}`}>{item.write}</td>
                          <td className="py-1 text-muted-foreground">{item.scope}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>

            {/* Feature 5: AI that knows your data */}
            <div className="rounded-xl border border-[#1c1e27] bg-[#0c0d12] p-6 hover:border-[#10b981]/20 transition-all duration-300">
              <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
                <div className="space-y-2 max-w-xl">
                  <div className="w-9 h-9 rounded-lg bg-[#10b981]/10 flex items-center justify-center text-[#10b981] border border-[#10b981]/20">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-white">AI that knows your data.</h3>
                  <p className="text-xs text-[#8a8f98] leading-relaxed">
                    Ask questions in plain English, generate SQL-style queries, detect anomalies, deduplicate rows, and auto-suggest schemas — grounded in your actual sheets.
                  </p>
                </div>

                {/* Prompt block */}
                <div className="flex-1 w-full rounded-lg border border-[#1c1e27]/50 bg-[#08090c] p-4 font-mono text-[10px] space-y-2 max-w-lg lg:ml-6">
                  <div className="text-white flex items-center gap-1.5">
                    <span className="text-[#10b981] font-bold">$</span>
                    <span>show me top 5 customers by MRR last quarter</span>
                  </div>
                  <div className="text-[#8a8f98] flex items-center gap-2 border-t border-[#1c1e27]/30 pt-2 text-[9px]">
                    <span className="inline-flex items-center gap-1 font-semibold text-[#10b981]">
                      <span className="w-1 h-1 rounded-full bg-[#10b981] animate-ping" />
                      generated 38ms
                    </span>
                    <span>•</span>
                    <span>5 rows returned</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* DEVELOPER FIRST SECTION */}
        <section id="docs" className="py-24 border-t border-[#14161f] bg-[#060709]">
          <div className="max-w-7xl mx-auto px-6">
            
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              
              {/* Text Area */}
              <div className="lg:col-span-5 space-y-6">
                <p className="text-xs font-bold text-[#10b981] uppercase tracking-widest font-mono">Developer First</p>
                <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
                  Built for developers who'd rather ship than scaffold.
                </h2>
                <p className="text-sm text-[#8a8f98] leading-relaxed font-medium">
                  Type-safe SDKs in TypeScript, Python, Go and Rust. Auto-generated OpenAPI specs. Realtime subscriptions over WebSockets. Edge-ready in 14 regions.
                </p>

                {/* Badges Grid */}
                <div className="grid grid-cols-2 gap-4 font-mono pt-4">
                  <div className="rounded-xl border border-[#1c1e27] bg-[#0c0d12] p-4">
                    <p className="text-xl font-bold text-white">~38ms</p>
                    <p className="text-[10px] text-[#6a6f78] uppercase mt-1">p95 query latency</p>
                  </div>
                  <div className="rounded-xl border border-[#1c1e27] bg-[#0c0d12] p-4">
                    <p className="text-xl font-bold text-white">1M</p>
                    <p className="text-[10px] text-[#6a6f78] uppercase mt-1">rows per sheet</p>
                  </div>
                  <div className="rounded-xl border border-[#1c1e27] bg-[#0c0d12] p-4">
                    <p className="text-xl font-bold text-white">99.99%</p>
                    <p className="text-[10px] text-[#6a6f78] uppercase mt-1">uptime SLA</p>
                  </div>
                  <div className="rounded-xl border border-[#1c1e27] bg-[#0c0d12] p-4">
                    <p className="text-xl font-bold text-white">14</p>
                    <p className="text-[10px] text-[#6a6f78] uppercase mt-1">edge regions</p>
                  </div>
                </div>
              </div>

              {/* Code Sandbox View */}
              <div className="lg:col-span-7 relative group">
                <div className="absolute -inset-4 bg-[#10b981]/5 rounded-[2rem] blur-3xl opacity-35" />
                <div className="relative rounded-xl border border-[#1c1e27] bg-[#0c0d12] overflow-hidden shadow-2xl">
                  
                  {/* Tabs */}
                  <div className="h-11 border-b border-[#1c1e27] bg-[#08090c] flex items-center justify-between px-4">
                    <div className="flex gap-1.5">
                      {[
                        { id: "ts", label: "TypeScript" },
                        { id: "py", label: "Python" },
                        { id: "curl", label: "cURL" },
                        { id: "gql", label: "GraphQL" }
                      ].map(tab => (
                        <button 
                          key={tab.id}
                          onClick={() => setActiveLang(tab.id as any)}
                          className={`h-7 px-3.5 text-xs font-semibold rounded-lg transition-all ${
                            activeLang === tab.id 
                              ? "bg-white/10 text-white" 
                              : "text-[#8a8f98] hover:text-white"
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>

                    <div className="text-[10px] font-bold text-[#6a6f78] font-mono tracking-wider uppercase">
                      {activeLang === "ts" ? "ts" : activeLang === "py" ? "py" : activeLang === "curl" ? "sh" : "gql"}
                    </div>
                  </div>

                  {/* Code Area */}
                  <div className="p-6 bg-black/40 overflow-x-auto whitespace-pre font-mono text-[11px] leading-relaxed text-[#a78bfa] h-[340px] custom-scrollbar">
                    <code className={activeLang === "curl" ? "text-cyan-400" : activeLang === "gql" ? "text-indigo-300" : "text-emerald-400"}>
                      {codeSamples[activeLang]}
                    </code>
                  </div>

                </div>
              </div>

            </div>

          </div>
        </section>

        {/* PRICING PLANS SECTION */}
        <section id="pricing" className="py-24 border-t border-[#14161f] bg-[#060709]">
          <div className="max-w-7xl mx-auto px-6">
            
            {/* Header Block */}
            <div className="text-center mb-16 space-y-2">
              <p className="text-xs font-bold text-[#10b981] uppercase tracking-widest font-mono">Pricing</p>
              <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
                Start free. Scale when <br />
                your spreadsheet does.
              </h2>
              <p className="text-[#8a8f98] text-sm max-w-lg mx-auto leading-relaxed pt-2 font-medium">
                Generous free tier for hobby projects. Pay only for the rows, requests and seats your team actually uses.
              </p>
            </div>

            {/* Three Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto items-stretch">
              
              {/* Hobby Tier */}
              <div className="rounded-xl border border-[#1c1e27] bg-[#0c0d12] p-6 flex flex-col justify-between relative group hover:border-[#8a8f98]/20 transition-all duration-300">
                <div className="space-y-4">
                  <div className="space-y-1">
                    <h3 className="text-sm font-semibold text-[#8a8f98] font-mono uppercase tracking-wider">Hobby</h3>
                    <div className="flex items-baseline text-white">
                      <span className="text-4xl font-extrabold tracking-tight">$0</span>
                      <span className="text-xs text-[#8a8f98] font-medium font-mono pl-1">/mo</span>
                    </div>
                    <p className="text-xs text-[#6a6f78]">For tinkerers and side projects.</p>
                  </div>
                  
                  <Link href="/dashboard" className="h-9 w-full rounded-lg border border-[#1c1e27] hover:border-[#8a8f98]/30 hover:bg-white/5 text-xs font-bold text-white flex items-center justify-center transition-all">
                    Get started →
                  </Link>

                  <div className="w-full h-px bg-[#1c1e27]/60 my-6" />

                  <ul className="space-y-2.5 text-xs text-[#8a8f98] font-medium">
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[#10b981] stroke-[3]" /> 3 connected sheets
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[#10b981] stroke-[3]" /> 10k rows
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[#10b981] stroke-[3]" /> 1k API requests / day
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[#10b981] stroke-[3]" /> Community support
                    </li>
                  </ul>
                </div>
              </div>

              {/* Pro Tier (MOST POPULAR, highlighted glowing style) */}
              <div className="rounded-xl border-2 border-[#10b981] bg-[#0c0d12] p-6 flex flex-col justify-between relative shadow-[0_0_40px_rgba(16,185,129,0.1)]">
                
                {/* Popular Badge */}
                <div className="absolute top-0 right-6 -translate-y-1/2 rounded-full bg-[#10b981] px-2.5 py-0.5 text-[8px] font-black uppercase text-black font-mono tracking-wider shadow-[0_0_10px_rgba(16,185,129,0.5)]">
                  Most Popular
                </div>

                <div className="space-y-4">
                  <div className="space-y-1">
                    <h3 className="text-sm font-semibold text-[#10b981] font-mono uppercase tracking-wider">Pro</h3>
                    <div className="flex items-baseline text-white">
                      <span className="text-4xl font-extrabold tracking-tight">$24</span>
                      <span className="text-xs text-[#8a8f98] font-medium font-mono pl-1">/mo</span>
                    </div>
                    <p className="text-xs text-[#6a6f78]">Per workspace, billed monthly.</p>
                  </div>
                  
                  <Link href="/dashboard" className="h-9 w-full rounded-lg bg-[#10b981] hover:bg-[#0fa472] text-black text-xs font-bold flex items-center justify-center transition-all border-none">
                    Get started →
                  </Link>

                  <div className="w-full h-px bg-[#1c1e27]/60 my-6" />

                  <ul className="space-y-2.5 text-xs text-[#8a8f98] font-medium">
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[#10b981] stroke-[3]" /> Unlimited sheets
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[#10b981] stroke-[3]" /> 1M rows
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[#10b981] stroke-[3]" /> 100k requests / day
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[#10b981] stroke-[3]" /> Automations & webhooks
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[#10b981] stroke-[3]" /> AI assist
                    </li>
                  </ul>
                </div>
              </div>

              {/* Team Tier */}
              <div className="rounded-xl border border-[#1c1e27] bg-[#0c0d12] p-6 flex flex-col justify-between relative group hover:border-[#8a8f98]/20 transition-all duration-300">
                <div className="space-y-4">
                  <div className="space-y-1">
                    <h3 className="text-sm font-semibold text-[#8a8f98] font-mono uppercase tracking-wider">Team</h3>
                    <div className="flex items-baseline text-white">
                      <span className="text-4xl font-extrabold tracking-tight">$96</span>
                      <span className="text-xs text-[#8a8f98] font-medium font-mono pl-1">/mo</span>
                    </div>
                    <p className="text-xs text-[#6a6f78]">Collaboration & governance.</p>
                  </div>
                  
                  <Link href="/dashboard" className="h-9 w-full rounded-lg border border-[#1c1e27] hover:border-[#8a8f98]/30 hover:bg-white/5 text-xs font-bold text-white flex items-center justify-center transition-all">
                    Get started →
                  </Link>

                  <div className="w-full h-px bg-[#1c1e27]/60 my-6" />

                  <ul className="space-y-2.5 text-xs text-[#8a8f98] font-medium">
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[#10b981] stroke-[3]" /> Everything in Pro
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[#10b981] stroke-[3]" /> Row-level permissions
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[#10b981] stroke-[3]" /> Audit logs & SSO
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-[#10b981] stroke-[3]" /> 99.99% uptime SLA
                    </li>
                  </ul>
                </div>
              </div>

            </div>

          </div>
        </section>

        {/* BOTTOM FINAL HERO CTA */}
        <section className="py-28 relative overflow-hidden bg-[#060709]">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-4xl h-[400px] bg-[radial-gradient(circle,rgba(16,185,129,0.05),transparent_60%)] pointer-events-none" />
          <div className="max-w-7xl mx-auto px-6 text-center relative z-10 space-y-6 flex flex-col items-center">
            
            <div className="w-12 h-12 rounded-2xl bg-[#10b981]/10 flex items-center justify-center text-[#10b981] border border-[#10b981]/25">
              <Sparkles className="w-6 h-6" />
            </div>

            <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-none">
              Your spreadsheet, with superpowers.
            </h2>
            <p className="text-sm text-[#8a8f98] max-w-lg mx-auto font-medium">
              Ship a production-ready backend in minutes. No migrations, no lock-in — just the tools you already use.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
              <Link href="/dashboard" className="h-11 px-6 text-sm font-bold bg-[#10b981] text-black hover:bg-[#0fa472] rounded-lg flex items-center gap-2 transition-all border-none">
                <Database className="w-4 h-4 fill-none" /> Connect a sheet
              </Link>
              <Link href="https://github.com" target="_blank" className="h-11 px-6 text-sm font-semibold border border-[#1c1e27] hover:border-[#8a8f98]/30 hover:bg-white/5 rounded-lg flex items-center gap-2 transition-all text-white">
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.167 6.839 9.49.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.577.688.479C19.138 20.164 22 16.418 22 12c0-5.523-4.477-10-10-10z"/>
                </svg> Star on GitHub
              </Link>
            </div>
          </div>
        </section>

      </main>

      {/* FOOTER */}
      <footer className="py-16 border-t border-[#14161f] bg-[#060709]">
        <div className="max-w-7xl mx-auto px-6 space-y-12">
          
          <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
            
            {/* Brand column */}
            <div className="col-span-2 space-y-4">
              <Link href="/" className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-[#10b981] flex items-center justify-center text-black shadow-[0_0_15px_rgba(16,185,129,0.2)]">
                  <Database className="w-4 h-4" />
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-base text-white tracking-tight">Sheetbase</span>
                  <span className="text-[8px] font-bold bg-[#10b981]/15 text-[#10b981] border border-[#10b981]/25 px-1 py-0.5 rounded font-mono uppercase tracking-wider">Beta</span>
                </div>
              </Link>
              <p className="text-xs text-[#8a8f98] leading-relaxed max-w-sm">
                The open backend for spreadsheets. Connect, query and ship with the data your team already owns.
              </p>
              <p className="text-[10px] text-[#6a6f78] font-mono pt-4">
                © 2026 Sheetbase, Inc. All systems normal.
              </p>
            </div>

            {/* Links Columns */}
            <div className="space-y-3 font-mono text-[11px]">
              <h4 className="text-white uppercase font-bold tracking-wider text-[10px]">Product</h4>
              <ul className="space-y-2 text-[#8a8f98]">
                <li><Link href="#product" className="hover:text-[#10b981]">Database</Link></li>
                <li><Link href="#product" className="hover:text-[#10b981]">APIs</Link></li>
                <li><Link href="#product" className="hover:text-[#10b981]">Automations</Link></li>
                <li><Link href="#product" className="hover:text-[#10b981]">AI</Link></li>
                <li><Link href="#pricing" className="hover:text-[#10b981]">Pricing</Link></li>
              </ul>
            </div>

            <div className="space-y-3 font-mono text-[11px]">
              <h4 className="text-white uppercase font-bold tracking-wider text-[10px]">Developers</h4>
              <ul className="space-y-2 text-[#8a8f98]">
                <li><Link href="#docs" className="hover:text-[#10b981]">Docs</Link></li>
                <li><Link href="#docs" className="hover:text-[#10b981]">API reference</Link></li>
                <li><Link href="#changelog" className="hover:text-[#10b981]">Changelog</Link></li>
                <li><Link href="#" className="hover:text-[#10b981]">Status</Link></li>
                <li><Link href="https://github.com" className="hover:text-[#10b981]">GitHub</Link></li>
              </ul>
            </div>

            <div className="space-y-3 font-mono text-[11px]">
              <h4 className="text-white uppercase font-bold tracking-wider text-[10px]">Company</h4>
              <ul className="space-y-2 text-[#8a8f98]">
                <li><Link href="#" className="hover:text-[#10b981]">About</Link></li>
                <li><Link href="#" className="hover:text-[#10b981]">Blog</Link></li>
                <li><Link href="#" className="hover:text-[#10b981]">Careers</Link></li>
                <li><Link href="#" className="hover:text-[#10b981]">Customers</Link></li>
                <li><Link href="#" className="hover:text-[#10b981]">Contact</Link></li>
              </ul>
            </div>

          </div>

          {/* Legal Bar */}
          <div className="border-t border-[#14161f] pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-[10px] font-mono text-[#6a6f78] uppercase tracking-wider">
            <div className="flex flex-wrap items-center gap-6">
              <Link href="#" className="hover:text-[#10b981]">Privacy</Link>
              <Link href="#" className="hover:text-[#10b981]">Terms</Link>
              <Link href="#" className="hover:text-[#10b981]">DPA</Link>
              <Link href="#" className="hover:text-[#10b981]">Security</Link>
              <Link href="#" className="hover:text-[#10b981]">SOC 2</Link>
            </div>
            <div>
              Engineered with speed in 14 global edge nodes
            </div>
          </div>

        </div>
      </footer>

    </div>
  );
}
