"use client";

export interface CustomerRow {
  id: string;
  name: string;
  email: string;
  plan: "Enterprise" | "Pro" | "Starter";
  mrr: number;
  active: boolean;
  country: string;
  joined: string;
  site: string;
  metadata: string;
}

export interface ApiKey {
  id: string;
  name: string;
  key: string;
  environment: "Production" | "Staging" | "CI/CD";
  status: "live" | "revoked";
  created: string;
  used: string;
}

export interface Webhook {
  id: string;
  url: string;
  event: string;
  status: "healthy" | "error";
  active: boolean;
}

export interface AuditLog {
  id: string;
  user: string;
  action: string;
  target: string;
  time: string;
  type: "insert" | "update" | "delete" | "query" | "webhook";
}

const INITIAL_CUSTOMERS: CustomerRow[] = [
  { id: "4821", name: "Sasha Petrov", email: "sasha@vivara.io", plan: "Enterprise", mrr: 4200, active: true, country: "PL", joined: "2024-08-12", site: "vivara.io", metadata: '{"tier":3}' },
  { id: "4822", name: "Imani Okafor", email: "imani@northwind.co", plan: "Pro", mrr: 980, active: true, country: "NG", joined: "2024-09-02", site: "northwind.co", metadata: '{"tier":2}' },
  { id: "4823", name: "Hiroshi Tanaka", email: "h.tanaka@kaizen.jp", plan: "Pro", mrr: 980, active: true, country: "JP", joined: "2024-09-04", site: "kaizen.jp", metadata: '{"tier":2}' },
  { id: "4824", name: "Lena Kowalski", email: "lena@cobalt.dev", plan: "Starter", mrr: 49, active: false, country: "DE", joined: "2024-09-10", site: "cobalt.dev", metadata: '{"tier":1}' },
  { id: "4825", name: "Marco D'Angelo", email: "marco@parallax.studio", plan: "Pro", mrr: 980, active: true, country: "IT", joined: "2024-09-14", site: "parallax.studio", metadata: '{"tier":2}' },
  { id: "4826", name: "Priya Sharma", email: "priya@helio.in", plan: "Enterprise", mrr: 6800, active: true, country: "IN", joined: "2024-09-18", site: "helio.in", metadata: '{"tier":3}' },
  { id: "4827", name: "Adaeze Nwosu", email: "ada@cresta.ng", plan: "Pro", mrr: 980, active: true, country: "NG", joined: "2024-09-22", site: "cresta.ng", metadata: '{"tier":2}' },
  { id: "4828", name: "Felix Brandt", email: "felix@hochform.at", plan: "Starter", mrr: 49, active: true, country: "AT", joined: "2024-09-25", site: "hochform.at", metadata: '{"tier":1}' },
  { id: "4829", name: "Yuki Saitō", email: "yuki@tsuki.jp", plan: "Pro", mrr: 980, active: false, country: "JP", joined: "2024-10-01", site: "tsuki.jp", metadata: '{"tier":2}' },
  { id: "4830", name: "Maya Chen", email: "maya@acme.io", plan: "Enterprise", mrr: 12400, active: true, country: "US", joined: "2024-10-04", site: "acme.io", metadata: '{"tier":3}' },
  { id: "4831", name: "Omar Haddad", email: "omar@cedar.ma", plan: "Pro", mrr: 980, active: true, country: "MA", joined: "2024-10-08", site: "cedar.ma", metadata: '{"tier":2}' },
  { id: "4832", name: "Elena Volkova", email: "elena@minsk.dev", plan: "Starter", mrr: 49, active: false, country: "BY", joined: "2024-10-11", site: "minsk.dev", metadata: '{"tier":1}' },
  { id: "4833", name: "Daniel Park", email: "dan@kuro.kr", plan: "Pro", mrr: 980, active: true, country: "KR", joined: "2024-10-15", site: "kuro.kr", metadata: '{"tier":2}' },
  { id: "4834", name: "Sofia Reyes", email: "sofia@meridian.mx", plan: "Enterprise", mrr: 5200, active: true, country: "MX", joined: "2024-10-18", site: "meridian.mx", metadata: '{"tier":3}' },
  { id: "4835", name: "Karim Aziz", email: "karim@oasis.eg", plan: "Pro", mrr: 980, active: true, country: "EG", joined: "2024-10-21", site: "oasis.eg", metadata: '{"tier":2}' },
];

const INITIAL_API_KEYS: ApiKey[] = [
  { id: "key1", name: "Production Token", key: "ss_prod_fb75a02e86dc1a3e9b010c952", environment: "Production", status: "live", created: "Aug 12, 2024", used: "2s ago" },
  { id: "key2", name: "Staging Token", key: "ss_stag_d19a2e6b8c9d0f2146e9b81a2", environment: "Staging", status: "live", created: "Sep 04, 2024", used: "12m ago" },
  { id: "key3", name: "CI / GitHub Actions Token", key: "ss_cicd_c56e7b8c9d0e1f2a3b4c5d6e", environment: "CI/CD", status: "live", created: "Oct 02, 2024", used: "1h ago" },
];

const INITIAL_WEBHOOKS: Webhook[] = [
  { id: "web1", url: "hooks.zapier.com/hooks/catch/9421", event: "row.inserted", status: "healthy", active: true },
  { id: "web2", url: "discord.com/api/webhooks/982183912/notify", event: "row.updated", status: "healthy", active: true },
  { id: "web3", url: "api.acme.io/notify", event: "row.deleted", status: "healthy", active: true },
];

const INITIAL_AUDIT_LOGS: AuditLog[] = [
  { id: "log1", user: "Priya S.", action: "inserted 24 rows into", target: "orders", time: "2s ago", type: "insert" },
  { id: "log2", user: "Marco D.", action: "updated row #4821 in", target: "customers", time: "1m ago", type: "update" },
  { id: "log3", user: "Automation", action: "triggered webhook for", target: "new_signup", time: "3m ago", type: "webhook" },
  { id: "log4", user: "Lena K.", action: "created new view in", target: "products", time: "12m ago", type: "insert" },
  { id: "log5", user: "API Key", action: "deleted row #102 from", target: "subscriptions", time: "24m ago", type: "delete" },
  { id: "log6", user: "Marco D.", action: "ran saved query", target: "top_customers_q3", time: "1h ago", type: "query" },
];

export function getMockStore() {
  if (typeof window === "undefined") {
    return {
      customers: INITIAL_CUSTOMERS,
      apiKeys: INITIAL_API_KEYS,
      webhooks: INITIAL_WEBHOOKS,
      auditLogs: INITIAL_AUDIT_LOGS,
    };
  }

  const getOrInit = (key: string, fallback: any) => {
    const val = localStorage.getItem(key);
    if (!val) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    try {
      return JSON.parse(val);
    } catch {
      return fallback;
    }
  };

  return {
    customers: getOrInit("ss_customers", INITIAL_CUSTOMERS) as CustomerRow[],
    apiKeys: getOrInit("ss_apikeys", INITIAL_API_KEYS) as ApiKey[],
    webhooks: getOrInit("ss_webhooks", INITIAL_WEBHOOKS) as Webhook[],
    auditLogs: getOrInit("ss_auditlogs", INITIAL_AUDIT_LOGS) as AuditLog[],
  };
}

export function saveMockStore(data: {
  customers?: CustomerRow[];
  apiKeys?: ApiKey[];
  webhooks?: Webhook[];
  auditLogs?: AuditLog[];
}) {
  if (typeof window === "undefined") return;
  if (data.customers) localStorage.setItem("ss_customers", JSON.stringify(data.customers));
  if (data.apiKeys) localStorage.setItem("ss_apikeys", JSON.stringify(data.apiKeys));
  if (data.webhooks) localStorage.setItem("ss_webhooks", JSON.stringify(data.webhooks));
  if (data.auditLogs) localStorage.setItem("ss_auditlogs", JSON.stringify(data.auditLogs));
}
