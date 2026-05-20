"use client";

import { 
  LayoutDashboard, 
  Database, 
  Terminal, 
  Code2, 
  Cpu, 
  Plus, 
  Search, 
  HelpCircle, 
  Bell, 
  ChevronDown, 
  Zap, 
  Shield, 
  Users, 
  FileText, 
  Settings, 
  Activity,
  RefreshCw,
  Check,
  LogOut,
  Sun,
  Moon
} from "lucide-react";
import { useTheme } from "next-themes";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { useSession, signIn, signOut } from "next-auth/react";
import { getMockStore } from "@/lib/mock-store";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [activeSheet, setActiveSheet] = useState("customers");
  const [customerCount, setCustomerCount] = useState(12489);
  const { data: session, status } = useSession();
  const { theme, setTheme } = useTheme();
  
  // To avoid hydration mismatch on icons
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const navItems = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Database Explorer", href: "/dashboard/explorer", icon: Database },
    { name: "Query Builder", href: "/dashboard/query-builder", icon: Terminal },
    { name: "API & Endpoints", href: "/dashboard/api-endpoints", icon: Code2 },
    { name: "Automations", href: "/dashboard/automations", icon: Cpu },
  ];

  const [sheetsList, setSheetsList] = useState<{ name: string; count: string; color: string; href: string }[]>([]);

  // Fetch connected sheets from API or local storage fallback
  const fetchSheets = async () => {
    try {
      const res = await fetch("/api/sheets");
      if (res.ok) {
        const data = await res.json();
        
        if (data && data.sheets) {
          const colors = ["bg-emerald-500", "bg-blue-500", "bg-amber-500", "bg-purple-500", "bg-fuchsia-500", "bg-cyan-500"];
          const formatted = data.sheets.map((sheet: any, index: number) => ({
            name: sheet.name,
            count: "Realtime",
            color: colors[index % colors.length],
            href: `/dashboard/explorer?sheet=${sheet.name}`
          }));
          
          setSheetsList(formatted);
          return;
        }
      }
    } catch (err) {
      console.error("Error fetching sheets:", err);
    }
    
    setSheetsList([]);
  };

  useEffect(() => {
    fetchSheets();
    window.addEventListener("connected-sheets-updated", fetchSheets);
    return () => window.removeEventListener("connected-sheets-updated", fetchSheets);
  }, []);

  const sheets = sheetsList.map(s => s.name === "customers" ? { ...s, count: customerCount.toLocaleString() } : s);

  // Modal states for Connect Google Sheet
  const [isConnectOpen, setIsConnectOpen] = useState(false);
  const [newSheetName, setNewSheetName] = useState("");
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectStep, setConnectStep] = useState(0); // 0: input, 1: authenticating, 2: schema fetching, 3: completed
  
  // Google Sheets Drive picker state
  const [spreadsheets, setSpreadsheets] = useState<{ id: string; name: string }[]>([]);
  const [selectedSpreadsheetId, setSelectedSpreadsheetId] = useState("");
  const [spreadsheetSheets, setWorksheetTabs] = useState<{ title: string }[]>([]);
  const [selectedSheetName, setSelectedSheetName] = useState("");
  const [isLoadingSpreadsheets, setIsLoadingSpreadsheets] = useState(false);
  const [isLoadingSheets, setIsLoadingSheets] = useState(false);
  const [connectError, setConnectError] = useState("");

  // Load user spreadsheets when modal opens
  useEffect(() => {
    if (isConnectOpen && status === "authenticated") {
      setIsLoadingSpreadsheets(true);
      setConnectError("");
      fetch("/api/google/sheets")
        .then(res => res.json())
        .then(data => {
          if (data && data.files) {
            setSpreadsheets(data.files);
          } else if (data.error === "auth_required" || data.error === "google_account_not_connected") {
            setConnectError("Sign in to Google required.");
          }
        })
        .catch(err => console.error("Error loading spreadsheets:", err))
        .finally(() => setIsLoadingSpreadsheets(false));
    }
  }, [isConnectOpen, status]);

  // Global listener to trigger modal from page actions
  useEffect(() => {
    const handleOpenModal = () => {
      setNewSheetName("");
      setSelectedSpreadsheetId("");
      setSelectedSheetName("");
      setConnectStep(0);
      setIsConnecting(false);
      setConnectError("");
      setIsConnectOpen(true);
    };
    window.addEventListener("open-connect-sheet-modal", handleOpenModal);
    return () => window.removeEventListener("open-connect-sheet-modal", handleOpenModal);
  }, []);

  // Load worksheet tabs when spreadsheet picked
  useEffect(() => {
    if (selectedSpreadsheetId) {
      setIsLoadingSheets(true);
      fetch(`/api/google/sheets?spreadsheetId=${selectedSpreadsheetId}`)
        .then(res => res.json())
        .then(data => {
          if (data && data.sheets) {
            setWorksheetTabs(data.sheets);
            if (data.sheets.length > 0) {
              setSelectedSheetName(data.sheets[0].title);
            }
          }
        })
        .catch(err => console.error("Error loading sheets:", err))
        .finally(() => setIsLoadingSheets(false));
    } else {
      setWorksheetTabs([]);
      setSelectedSheetName("");
    }
  }, [selectedSpreadsheetId]);

  const handleConnectSheet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSpreadsheetId || !selectedSheetName || !newSheetName || isConnecting) return;

    setIsConnecting(true);
    setConnectError("");
    setConnectStep(1);

    try {
      // 1. Store connection in MongoDB
      const res = await fetch("/api/sheets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newSheetName,
          spreadsheetId: selectedSpreadsheetId,
          sheetName: selectedSheetName,
        }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to create connection");
      }

      setConnectStep(2);

      // Brief delays to show beautiful loading process
      setTimeout(() => {
        setConnectStep(3);
        
        // Dispatch sheet-connected event to refresh UI components
        window.dispatchEvent(new Event("connected-sheets-updated"));

        setTimeout(() => {
          setIsConnectOpen(false);
          setConnectStep(0);
          setIsConnecting(false);
          setSelectedSpreadsheetId("");
          setSelectedSheetName("");
          setNewSheetName("");
        }, 1200);

      }, 1000);

    } catch (err: any) {
      setConnectError(err.message || "Failed to connect sheet");
      setConnectStep(0);
      setIsConnecting(false);
    }
  };

  const moreItems = [
    { name: "AI Assistant", href: "/dashboard/ai-assistant", icon: Zap, badge: "New" },
    { name: "Logs & Activity", href: "/dashboard/logs", icon: Activity },
    { name: "Permissions", href: "/dashboard/permissions", icon: Shield },
    { name: "Team", href: "/dashboard/team", icon: Users },
    { name: "SDK & Docs", href: "/dashboard/docs", icon: FileText },
    { name: "Settings", href: "/dashboard/settings", icon: Settings },
  ];

  if (status === "loading") {
    return (
      <div className="h-screen w-screen bg-background flex flex-col items-center justify-center space-y-4">
        <RefreshCw className="w-8 h-8 animate-spin text-primary" />
        <p className="text-xs text-muted-foreground font-mono animate-pulse">Initializing Sheetbase nodes...</p>
      </div>
    );
  }

  if (status === "unauthenticated" || !session) {
    return (
      <div className="min-h-screen w-screen bg-[#060709] flex items-center justify-center p-6 relative select-none font-sans overflow-hidden">
        {/* Dynamic mesh lines */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#08331e0c_1px,transparent_1px),linear-gradient(to_bottom,#08331e0c_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[100px] pointer-events-none" />

        <div className="w-full max-w-md bg-card border border-border rounded-2xl p-8 relative z-10 shadow-2xl flex flex-col items-center space-y-6">
          <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center text-black shadow-[0_0_25px_rgba(16,185,129,0.3)] animate-pulse">
            <Database className="w-6 h-6 stroke-[2.5]" />
          </div>

          <div className="text-center space-y-1.5">
            <h2 className="text-xl font-bold tracking-tight text-foreground">Log in to Sheetbase</h2>
            <p className="text-xs text-muted-foreground max-w-xs mx-auto">
              Turn your Google Sheets into instant, high-performance database servers in 1-click.
            </p>
          </div>

          <div className="w-full h-px bg-border/80" />

          <Button 
            onClick={() => signIn("google")}
            className="w-full h-11 bg-white hover:bg-neutral-100 text-black font-bold text-xs rounded-xl flex items-center justify-center gap-2 border-none transition-all shadow-[0_0_20px_rgba(255,255,255,0.05)] cursor-pointer"
          >
            {/* Google G Logo icon svg */}
            <svg className="w-4 h-4 mr-1" viewBox="0 0 24 24">
              <path fill="#ea4335" d="M12.24 10.285V14.4h6.887c-.648 2.41-2.519 4.13-5.136 4.13A5.79 5.79 0 0 1 8.2 12.74a5.79 5.79 0 0 1 5.79-5.79c1.47 0 2.8.55 3.82 1.45l3.117-3.116A10.15 10.15 0 0 0 13.99 2.16c-5.63 0-10.2 4.57-10.2 10.2s4.57 10.2 10.2 10.2c5.63 0 9.77-3.95 9.77-9.93 0-.61-.06-1.2-.17-1.745H12.24z"/>
            </svg>
            Continue with Google
          </Button>

          <p className="text-[10px] text-muted-foreground/60 text-center font-mono">
            Secure OAuth2 • 256-bit encryption • GDPR compliant
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background text-foreground font-sans selection:bg-primary/30">
      
      {/* Premium Workspace Sidebar */}
      <aside className="w-64 fixed left-0 top-0 h-screen bg-secondary border-r border-border flex flex-col z-30 hidden lg:flex">
        
        {/* Workspace Selector Dropdown */}
        <div className="p-4 border-b border-border">
          <DropdownMenu>
            <DropdownMenuTrigger className="flex w-full items-center justify-between p-2 rounded-xl hover:bg-black/5 dark:bg-black/5 dark:bg-white/5 transition-all cursor-pointer group outline-none border-none bg-transparent text-left">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center text-black font-extrabold text-sm shadow-[0_0_15px_rgba(16,185,129,0.3)]">
                  SB
                </div>
                <div className="text-left leading-tight">
                  <p className="font-bold text-sm text-foreground group-hover:text-primary transition-colors">Acme Inc.</p>
                  <p className="text-[10px] text-muted-foreground font-medium">Pro workspace</p>
                </div>
              </div>
              <ChevronDown className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56 bg-card border border-border text-foreground">
              <div className="px-3 py-1.5 text-[10px] font-mono tracking-wider text-muted-foreground uppercase">Workspaces</div>
              <DropdownMenuSeparator className="bg-[#1a1c23]" />
              <DropdownMenuItem className="focus:bg-primary/15 cursor-pointer py-2">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded bg-primary flex items-center justify-center text-black font-extrabold text-xs">SB</div>
                  <div className="text-left">
                    <p className="text-xs font-bold text-foreground">Acme Inc.</p>
                    <p className="text-[9px] text-muted-foreground">Active Pro Workspace</p>
                  </div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem className="focus:bg-black/5 dark:bg-black/5 dark:bg-white/5 cursor-pointer py-2">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded bg-blue-500 flex items-center justify-center text-foreground font-extrabold text-xs">HS</div>
                  <div className="text-left">
                    <p className="text-xs font-bold text-foreground">Helio Staging</p>
                    <p className="text-[9px] text-muted-foreground">Staging Workspace</p>
                  </div>
                </div>
              </DropdownMenuItem>
              <DropdownMenuItem className="focus:bg-black/5 dark:bg-black/5 dark:bg-white/5 cursor-pointer py-2">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded bg-purple-500 flex items-center justify-center text-foreground font-extrabold text-xs">PD</div>
                  <div className="text-left">
                    <p className="text-xs font-bold text-foreground">Personal Dev</p>
                    <p className="text-[9px] text-muted-foreground">Free Workspace</p>
                  </div>
                </div>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Sidebar Scrollable Nav */}
        <div className="flex-1 overflow-y-auto px-4 py-6 space-y-7 custom-scrollbar">
          
          {/* Workspace Routes */}
          <div>
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider px-3 mb-2">Workspace</p>
            <div className="space-y-0.5">
              {navItems.map((item) => {
                const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname?.startsWith(item.href));
                return (
                  <Link 
                    key={item.href} 
                    href={item.href} 
                    className={`flex items-center justify-between px-3 py-2 text-xs font-semibold rounded-lg transition-all ${
                      isActive 
                        ? "bg-black/5 dark:bg-black/5 dark:bg-white/5 text-foreground shadow-inner" 
                        : "text-muted-foreground hover:bg-black/5 dark:bg-black/5 dark:bg-white/5 hover:text-foreground"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <item.icon className={`w-4 h-4 ${isActive ? "text-primary" : "text-muted-foreground"}`} />
                      <span>{item.name}</span>
                    </div>
                    {isActive && (
                      <div className="w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_8px_#10b981]" />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Connected Sheets List */}
          <div>
            <div className="flex items-center justify-between px-3 mb-2">
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Connected Sheets</p>
              <button 
                onClick={() => {
                  setNewSheetName("");
                  setSelectedSpreadsheetId("");
                  setSelectedSheetName("");
                  setConnectStep(0);
                  setIsConnecting(false);
                  setConnectError("");
                  setIsConnectOpen(true);
                }}
                className="text-muted-foreground hover:text-primary transition-all p-0.5 rounded hover:bg-black/5 dark:bg-black/5 dark:bg-white/5"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
             <div className="space-y-0.5 font-mono">
              {sheets.length === 0 ? (
                <div className="px-3 py-2 text-[10px] text-muted-foreground italic">
                  No sheets connected.
                </div>
              ) : (
                sheets.map((sheet) => {
                  const isExplorer = pathname?.startsWith("/dashboard/explorer");
                  const isActive = isExplorer && (
                    (typeof window !== "undefined" && new URLSearchParams(window.location.search).get("sheet") === sheet.name) ||
                    (!isExplorer && sheet.name === "customers")
                  );

                  return (
                    <Link 
                      key={sheet.name} 
                      href={sheet.href} 
                      className={`flex items-center justify-between px-3 py-2 text-xs rounded-lg transition-all ${
                        isActive 
                          ? "bg-black/5 dark:bg-black/5 dark:bg-white/5 text-foreground" 
                          : "text-muted-foreground hover:bg-black/5 dark:bg-black/5 dark:bg-white/5 hover:text-foreground"
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className={`w-1.5 h-1.5 rounded-full ${sheet.color}`} />
                        <span className="lowercase">{sheet.name}</span>
                      </div>
                      <span className="text-[10px] text-muted-foreground">{sheet.count}</span>
                    </Link>
                  );
                })
              )}
            </div>
          </div>

          {/* More Section */}
          <div>
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider px-3 mb-2">More</p>
            <div className="space-y-0.5">
              {moreItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link 
                    key={item.name} 
                    href={item.href} 
                    className={`flex items-center justify-between px-3 py-2 text-xs font-semibold rounded-lg transition-all ${
                      isActive 
                        ? "bg-black/5 dark:bg-black/5 dark:bg-white/5 text-foreground" 
                        : "text-muted-foreground hover:bg-black/5 dark:bg-black/5 dark:bg-white/5 hover:text-foreground"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <item.icon className={`w-4 h-4 ${isActive ? "text-primary" : "text-muted-foreground"}`} />
                      <span>{item.name}</span>
                    </div>
                    {item.badge ? (
                      <span className="text-[9px] font-bold bg-primary/15 text-primary px-1.5 py-0.5 rounded">
                        {item.badge}
                      </span>
                    ) : isActive ? (
                      <div className="w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_8px_#10b981]" />
                    ) : null}
                  </Link>
                );
              })}
            </div>
          </div>

        </div>

        {/* Sidebar System Telemetry Footer */}
        <div className="p-4 border-t border-border space-y-3">
          <div className="p-3 bg-secondary/60 border border-border rounded-xl space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              <span className="text-[10px] font-bold text-foreground">All systems operational</span>
            </div>
            <p className="text-[9px] text-muted-foreground leading-tight">
              API latency <span className="text-foreground font-semibold">42ms</span> · uptime <span className="text-foreground font-semibold">99.99%</span>
            </p>
            <button className="w-full mt-1 py-1.5 bg-border hover:bg-[#252834] border border-border text-[9px] text-foreground font-bold rounded-lg transition-all">
              View status page
            </button>
          </div>
        </div>

      </aside>

      {/* Main Container */}
      <div className="flex-1 lg:pl-64 flex flex-col h-screen overflow-hidden min-w-0">
        
        {/* Shared Premium Telemetry Header */}
        <header className="h-16 border-b border-border bg-secondary/80 backdrop-blur-md px-8 sticky top-0 z-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold font-mono text-muted-foreground hidden sm:inline">CLUSTER:</span>
            <span className="text-xs font-bold font-mono px-2 py-1 rounded bg-secondary border border-border text-foreground">alpha-production</span>
          </div>

          {/* Search + Action Buttons + Profile */}
          <div className="flex items-center gap-4">
            
            {/* Command Search */}
            <div className="relative group max-w-xs hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground group-focus-within:text-primary transition-all" />
              <input 
                type="text"
                placeholder="Search tables, rows, queries..."
                className="w-56 pl-9 pr-8 py-1.5 bg-secondary border border-border rounded-lg text-xs outline-none focus:border-primary focus:ring-1 focus:ring-[#10b981] transition-all placeholder:text-muted-foreground text-foreground"
              />
              <kbd className="absolute right-2 top-1/2 -translate-y-1/2 bg-border border border-border text-[9px] text-muted-foreground px-1.5 py-0.5 rounded font-mono font-bold pointer-events-none">
                ⌘ K
              </kbd>
            </div>

            {/* Help & Support */}
            <button className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-black/5 dark:bg-black/5 dark:bg-white/5 transition-all">
              <HelpCircle className="w-4 h-4" />
            </button>

            {/* Theme Toggle */}
            {mounted && (
              <button 
                onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-black/5 dark:bg-black/5 dark:bg-white/5 transition-all"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            )}

            {/* Notifications */}
            <button className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-black/5 dark:hover:bg-black/5 dark:bg-black/5 dark:bg-white/5 transition-all relative">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-rose-500" />
            </button>

            <div className="h-4 w-[1px] bg-border" />

            {/* Dynamic User Profile / Google Sign In */}
            {status === "authenticated" && session?.user ? (
              <DropdownMenu>
                <DropdownMenuTrigger className="flex items-center gap-2.5 pl-1.5 cursor-pointer group outline-none border-none bg-transparent">
                  <div className="relative">
                    {session.user.image ? (
                      <img src={session.user.image} alt={session.user.name || "User"} className="w-7 h-7 rounded-full border border-primary/40 group-hover:scale-105 transition-all" />
                    ) : (
                      <div className="w-7 h-7 rounded-full bg-primary/25 border border-primary/40 flex items-center justify-center text-xs font-bold text-primary group-hover:scale-105 transition-all">
                        {session.user.name?.split(" ").map(n => n[0]).join("").slice(0, 2) || "U"}
                      </div>
                    )}
                    <div className="absolute -bottom-0.5 -right-0.5 w-2 h-2 bg-primary rounded-full border border-[#0c0d12]" />
                  </div>
                  <div className="text-left leading-none hidden xl:block">
                    <p className="text-xs font-bold text-foreground group-hover:text-primary transition-colors">{session.user.name}</p>
                    <p className="text-[9px] text-muted-foreground font-mono mt-0.5">{session.user.email}</p>
                  </div>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-48 bg-card border border-border text-foreground">
                  <div className="px-3 py-1.5 text-[10px] font-mono tracking-wider text-muted-foreground uppercase">My Account</div>
                  <DropdownMenuSeparator className="bg-border" />
                  <DropdownMenuItem className="focus:bg-primary/15 cursor-pointer text-xs flex items-center gap-2" onClick={() => signOut()}>
                    <LogOut className="w-3.5 h-3.5 text-rose-400" /> Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button 
                onClick={() => signIn("google")} 
                className="h-8 rounded-lg bg-primary hover:bg-[#0fa472] text-black font-bold text-xs flex items-center gap-1.5 px-3 border-none transition-all shadow-[0_0_15px_rgba(16,185,129,0.25)]"
              >
                <Zap className="w-3.5 h-3.5 fill-black text-black" /> Google Login
              </Button>
            )}

          </div>
        </header>

        {/* Dynamic Page Content */}
        <main className="flex-1 flex flex-col min-w-0 overflow-y-auto custom-scrollbar">
          {children}
        </main>

      </div>

      {/* Connect Google Sheet Dialog Modal */}
      <Dialog open={isConnectOpen} onOpenChange={setIsConnectOpen}>
        <DialogContent className="sm:max-w-[460px] bg-card border border-border text-foreground rounded-xl shadow-2xl overflow-hidden p-0">
          
          <DialogHeader className="p-6 border-b border-border bg-background">
            <DialogTitle className="text-foreground text-base font-bold flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-primary animate-pulse" />
              Connect a Google Sheet
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground mt-1">
              Connect a Google Spreadsheet tab directly into a high-performance database.
            </DialogDescription>
          </DialogHeader>

          {status !== "authenticated" ? (
            <div className="p-8 flex flex-col items-center justify-center text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-primary/10 text-primary border border-primary/25 flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.15)]">
                <Zap className="w-6 h-6 fill-[#10b981]/15 text-primary" />
              </div>
              <div className="space-y-1 max-w-sm">
                <p className="text-sm font-bold text-foreground">Google Integration Required</p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Sign in with your Google account to authorize secure real-time access to your spreadsheets.
                </p>
              </div>
              <Button 
                onClick={() => signIn("google")}
                className="bg-primary text-black font-bold text-xs hover:bg-[#0fa472] rounded-lg h-9 px-6 border-none transition-all shadow-[0_0_15px_rgba(16,185,129,0.2)]"
              >
                Sign in with Google
              </Button>
            </div>
          ) : (
            <>
              {connectStep === 0 && (
                <form onSubmit={handleConnectSheet} className="p-6 space-y-4">
                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground font-semibold">Select Google Spreadsheet</Label>
                    {isLoadingSpreadsheets ? (
                      <div className="h-10 rounded-lg border border-border bg-secondary flex items-center justify-center text-xs text-muted-foreground font-mono">
                        <RefreshCw className="w-3.5 h-3.5 animate-spin text-primary mr-2" />
                        Loading Spreadsheets...
                      </div>
                    ) : spreadsheets.length === 0 ? (
                      <div className="h-10 rounded-lg border border-border bg-secondary flex items-center justify-center text-xs text-muted-foreground font-mono">
                        No spreadsheets found in your Drive.
                      </div>
                    ) : (
                      <select
                        value={selectedSpreadsheetId}
                        onChange={(e) => setSelectedSpreadsheetId(e.target.value)}
                        className="w-full h-10 rounded-lg border border-border bg-secondary text-xs text-foreground px-3 focus:ring-1 focus:ring-[#10b981] focus:border-primary outline-none"
                        required
                      >
                        <option value="">-- Choose Spreadsheet --</option>
                        {spreadsheets.map((sheet) => (
                          <option key={sheet.id} value={sheet.id}>{sheet.name}</option>
                        ))}
                      </select>
                    )}
                  </div>

                  {selectedSpreadsheetId && (
                    <div className="space-y-2">
                      <Label className="text-xs text-muted-foreground font-semibold">Select Sheet / Tab Name</Label>
                      {isLoadingSheets ? (
                        <div className="h-10 rounded-lg border border-border bg-secondary flex items-center justify-center text-xs text-muted-foreground font-mono">
                          <RefreshCw className="w-3.5 h-3.5 animate-spin text-primary mr-2" />
                          Loading worksheets...
                        </div>
                      ) : (
                        <select
                          value={selectedSheetName}
                          onChange={(e) => setSelectedSheetName(e.target.value)}
                          className="w-full h-10 rounded-lg border border-border bg-secondary text-xs text-foreground px-3 focus:ring-1 focus:ring-[#10b981] focus:border-primary outline-none"
                          required
                        >
                          {spreadsheetSheets.map((tab) => (
                            <option key={tab.title} value={tab.title}>{tab.title}</option>
                          ))}
                        </select>
                      )}
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground font-semibold">Table / API endpoint name (lowercase)</Label>
                    <Input 
                      type="text"
                      placeholder="e.g. inventory_logs, customers"
                      value={newSheetName}
                      onChange={(e) => setNewSheetName(e.target.value)}
                      className="h-10 border-border bg-secondary focus:border-primary focus:ring-1 focus:ring-[#10b981] placeholder:text-muted-foreground text-xs text-foreground rounded-lg"
                      required
                    />
                  </div>

                  {connectError && (
                    <p className="text-xs text-rose-400 font-semibold font-mono">{connectError}</p>
                  )}

                  <div className="flex justify-end gap-2 pt-2 border-t border-border/40">
                    <Button 
                      type="button" 
                      variant="ghost" 
                      onClick={() => setIsConnectOpen(false)} 
                      className="text-xs hover:bg-black/5 dark:bg-black/5 dark:bg-white/5 text-muted-foreground rounded-lg h-9"
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit" 
                      disabled={isConnecting || !selectedSpreadsheetId || !selectedSheetName || !newSheetName}
                      className="bg-primary text-black font-bold text-xs hover:bg-[#0fa472] rounded-lg h-9 border-none transition-all"
                    >
                      Connect Sheet
                    </Button>
                  </div>
                </form>
              )}

              {connectStep > 0 && (
                <div className="p-10 flex flex-col items-center justify-center text-center space-y-6 min-h-[300px]">
                  {connectStep === 1 && (
                    <>
                      <div className="w-12 h-12 rounded-full border border-dashed border-primary flex items-center justify-center animate-spin">
                        <RefreshCw className="w-6 h-6 text-primary" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm font-bold text-foreground">Authorizing Google Connection...</p>
                        <p className="text-xs text-muted-foreground font-mono">granting safe workspace token keys</p>
                      </div>
                    </>
                  )}

                  {connectStep === 2 && (
                    <>
                      <div className="w-12 h-12 rounded-full border border-dashed border-blue-500 flex items-center justify-center animate-spin">
                        <RefreshCw className="w-6 h-6 text-blue-500" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm font-bold text-foreground">Fetching Sheet Schema...</p>
                        <p className="text-xs text-muted-foreground font-mono">mapping columns: parsing types & values</p>
                      </div>
                    </>
                  )}

                  {connectStep === 3 && (
                    <>
                      <div className="w-12 h-12 rounded-full bg-primary/15 text-primary border border-primary/30 flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.2)]">
                        <Check className="w-6 h-6 stroke-[3]" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm font-bold text-primary">Sheet Connected Successfully!</p>
                        <p className="text-xs text-muted-foreground font-mono">database synced. endpoint ready at /v1/{newSheetName}</p>
                      </div>
                    </>
                  )}
                </div>
              )}
            </>
          )}

        </DialogContent>
      </Dialog>
    </div>
  );
}
