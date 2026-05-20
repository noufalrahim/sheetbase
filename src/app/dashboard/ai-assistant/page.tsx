"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Sparkles, 
  Send, 
  Bot, 
  User, 
  Code, 
  Terminal, 
  HelpCircle,
  Zap,
  Check,
  Copy
} from "lucide-react";

interface Message {
  role: "system" | "user" | "assistant";
  content: string;
  code?: string;
  lang?: string;
}

export default function AiAssistantPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hello! I am your Sheetserver AI developer copilot. I am synced with your connected sheets (`customers`, `orders`, `products`, `subscriptions`). How can I help you build query filters, generate SDK code, or configure serverless automations today?"
    }
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const presetPrompts = [
    { label: "Query active Pro customers", prompt: "Write a JS SDK query to retrieve all active customers who are on the Pro plan and have MRR > 100." },
    { label: "Alert Slack on low stock", prompt: "How do I build an automation to alert Slack when a product stock drops below 10?" },
    { label: "Configure custom columns API", prompt: "Explain how to filter and select only specific column indexes from my sheets." }
  ];

  const handleSend = (text: string) => {
    if (!text.trim()) return;

    const userMsg: Message = { role: "user", content: text };
    setMessages(prev => [...prev, userMsg]);
    setInputValue("");
    setIsTyping(true);

    setTimeout(() => {
      let replyContent = "";
      let codeSnippet = "";
      let codeLang = "javascript";

      const query = text.toLowerCase();
      if (query.includes("customer") || query.includes("pro") || query.includes("query")) {
        replyContent = "Here is the compiled Sheetserver SDK query to fetch active Pro customers who match your filtering requirements. I have optimized the database schema scan and appended the sorting conditions:";
        codeLang = "javascript";
        codeSnippet = `// Query active Pro customers with MRR > 100
const { data, error } = await sheetbase
  .from('customers')
  .select('id, name, email, plan, mrr')
  .eq('active', true)
  .eq('plan', 'Pro')
  .gt('mrr', 100)
  .order('mrr', { ascending: false });

if (error) {
  console.error("Query failed:", error.message);
} else {
  console.log("Retrieved active Pro customers:", data);
}`;
      } else if (query.includes("slack") || query.includes("alert") || query.includes("stock") || query.includes("automation")) {
        replyContent = "To alert Slack when stock levels drops, you can configure an automation workflow inside our visual canvas or directly via our serverless API trigger. Here is the JSON representation of the automation workflow pipeline node:";
        codeLang = "json";
        codeSnippet = `{
  "name": "AI Generated: Low Stock Alerter",
  "trigger": {
    "event": "row.updated",
    "sheet": "products"
  },
  "filters": [
    { "field": "stock", "operator": "lt", "value": 10 }
  ],
  "actions": [
    {
      "type": "slack",
      "channel": "#ops-alerts",
      "payload": {
        "text": "🚨 Warning: Product \${title} is low on stock! Current: \${stock}"
      }
    }
  ]
}`;
      } else {
        replyContent = "Sheetserver allows you to perform visual data integrations, manage security clusters, and build Rest/GraphQL endpoints reactively from your connected Google Sheet sheets. What specific component would you like me to generate code for?";
        codeLang = "bash";
        codeSnippet = `# Install Sheetserver SDK
npm install @sheetserver/client-node

# Authenticate client
sheetserver login --key=ss_prod_fb75a02e...`;
      }

      setMessages(prev => [...prev, {
        role: "assistant",
        content: replyContent,
        code: codeSnippet,
        lang: codeLang
      }]);
      setIsTyping(false);
    }, 1200);
  };

  const handleCopy = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 1500);
  };

  return (
    <div className="flex-1 flex flex-col bg-background h-[calc(100vh-4rem)] overflow-hidden text-foreground">
      
      {/* Title */}
      <div className="p-6 xl:p-8 border-b border-border flex items-center justify-between flex-shrink-0">
        <div>
          <h2 className="text-xl font-bold tracking-tight flex items-center gap-2">
            <Bot className="w-5 h-5 text-primary" /> AI Developer Copilot
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">Auto-generate API logic, query filters, and sync pipelines using natural language</p>
        </div>
        
        <span className="text-[10px] text-primary bg-primary/10 px-2 py-0.5 rounded border border-primary/20 font-mono font-bold uppercase">
          Agent live · Alpha
        </span>
      </div>

      {/* Main Container */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden min-h-0">
        
        {/* Quick Prompts Panel (Left) */}
        <div className="lg:col-span-4 p-6 border-b lg:border-b-0 lg:border-r border-border space-y-4 overflow-y-auto custom-scrollbar flex flex-col justify-between min-h-0">
          <div className="space-y-4">
            <h3 className="text-xs font-extrabold text-muted-foreground uppercase tracking-wider font-mono">Suggested Prompts</h3>
            
            <div className="space-y-2.5">
              {presetPrompts.map((preset, idx) => (
                <button 
                  key={idx}
                  onClick={() => handleSend(preset.prompt)}
                  className="w-full text-left p-3 rounded-xl border border-border bg-card/40 hover:bg-secondary transition-all hover:border-primary/30 group"
                >
                  <p className="text-xs font-bold text-foreground group-hover:text-primary transition-colors">{preset.label}</p>
                  <p className="text-[10px] text-muted-foreground mt-1 line-clamp-2">{preset.prompt}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 bg-primary/5 border border-primary/15 rounded-xl space-y-2 mt-4">
            <h4 className="text-[11px] font-extrabold text-primary uppercase tracking-wider font-mono flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 fill-[#10b981]" />
              Schema Sync Enabled
            </h4>
            <p className="text-[10px] text-muted-foreground leading-relaxed">The AI has analyzed column schemas for `customers`, `orders`, `products`, and `subscriptions` in your cache, enabling highly accurate SQL & JS translation.</p>
          </div>
        </div>

        {/* Chat Feed Panel (Right) */}
        <div className="lg:col-span-8 flex flex-col h-full min-h-0 overflow-hidden">
          
          <div className="flex-1 p-6 space-y-5 overflow-y-auto custom-scrollbar min-h-0">
            {messages.map((msg, idx) => {
              const isAi = msg.role === "assistant";
              return (
                <div key={idx} className={`flex gap-3.5 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  {isAi && (
                    <div className="w-7 h-7 rounded-lg bg-primary/10 border border-primary/30 flex items-center justify-center text-primary flex-shrink-0">
                      <Bot className="w-4 h-4" />
                    </div>
                  )}

                  <div className={`max-w-[85%] space-y-2 ${msg.role === "user" ? "order-1" : "order-2"}`}>
                    <div className={`p-3.5 rounded-xl border text-xs leading-relaxed ${
                      msg.role === "user" 
                        ? "bg-primary/10 border-primary/30 text-foreground font-semibold" 
                        : "bg-card/60 border-border text-muted-foreground"
                    }`}>
                      {msg.content}
                    </div>

                    {msg.code && (
                      <div className="bg-[#050608] border border-border rounded-xl overflow-hidden shadow-inner">
                        <div className="px-4 py-2 border-b border-border bg-[#050608]/80 flex items-center justify-between">
                          <span className="text-[9px] font-bold font-mono uppercase text-muted-foreground">{msg.lang}</span>
                          <button 
                            onClick={() => handleCopy(msg.code || "", idx)}
                            className="text-[9px] font-bold text-muted-foreground hover:text-primary flex items-center gap-1 uppercase font-mono"
                          >
                            {copiedIndex === idx ? (
                              <>
                                <Check className="w-3 h-3 text-primary" /> Copied!
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" /> Copy
                              </>
                            )}
                          </button>
                        </div>
                        <pre className="p-4 text-[10px] font-mono overflow-x-auto text-primary/90">
                          <code>{msg.code}</code>
                        </pre>
                      </div>
                    )}
                  </div>

                  {msg.role === "user" && (
                    <div className="w-7 h-7 rounded-lg bg-black/5 dark:bg-white/5 border border-white/10 flex items-center justify-center text-foreground flex-shrink-0">
                      <User className="w-4 h-4" />
                    </div>
                  )}
                </div>
              );
            })}

            {isTyping && (
              <div className="flex gap-3.5 justify-start">
                <div className="w-7 h-7 rounded-lg bg-primary/10 border border-primary/30 flex items-center justify-center text-primary flex-shrink-0 animate-pulse">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="p-3.5 rounded-xl border bg-card/60 border-border flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            )}
          </div>

          {/* Bottom Chat Bar input wrapper */}
          <div className="p-4 border-t border-border bg-card/40 flex items-center gap-2 flex-shrink-0 mt-auto">
            <Input 
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSend(inputValue);
              }}
              placeholder="Ask AI to query, filter, or sync orders to slack..."
              className="h-10 border-border bg-secondary focus:border-primary text-xs text-foreground rounded-lg placeholder:text-muted-foreground"
            />
            <Button 
              onClick={() => handleSend(inputValue)}
              className="h-10 w-10 p-0 bg-primary hover:bg-[#0fa472] text-black rounded-lg border-none flex items-center justify-center"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>

        </div>

      </div>

    </div>
  );
}
