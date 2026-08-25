import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type ContractStatus =
  | "request"
  | "draft"
  | "review"
  | "approval"
  | "negotiation"
  | "signature"
  | "active"
  | "expired"
  | "terminated";

export const STAGES: { key: ContractStatus }[] = [
  { key: "request" },
  { key: "draft" },
  { key: "review" },
  { key: "approval" },
  { key: "negotiation" },
  { key: "signature" },
  { key: "active" },
  { key: "expired" },
];

export const STATUS_KEYS: ContractStatus[] = [
  "request",
  "draft",
  "review",
  "approval",
  "negotiation",
  "signature",
  "active",
  "expired",
  "terminated",
];

export type Client = {
  id: string;
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  industry: string;
  country: string;
  address: string;
  taxNumber: string;
  notes: string;
  photo: string;
  createdAt: string;
};

type HistoryEntry = { at: string; actor: string; action: string; note?: string };
type Obligation = { id: string; title: string; dueDate: string; done: boolean };
type Version = { id: string; label: string; at: string; author: string; change: string };

export type Contract = {
  id: string;
  code: string;
  title: string;
  clientId: string;
  type: string;
  department: string;
  owner: string;
  value: number;
  currency: string;
  startDate: string;
  endDate: string;
  paymentTerms: string;
  autoRenew: boolean;
  status: ContractStatus;
  scope: string;
  createdAt: string;
  history: HistoryEntry[];
  obligations: Obligation[];
  versions: Version[];
};

const DEFAULT_CONTRACT_TYPES = [
  "تطوير برمجيات",
  "خدمات استشارية",
  "توريد وتجهيز",
  "صيانة وتشغيل",
  "اتفاقية عدم إفصاح",
  "شراكة تجارية",
];

const DEFAULT_DEPARTMENTS = [
  "تقنية المعلومات",
  "المالية",
  "المشتريات",
  "الشؤون القانونية",
  "التسويق",
  "العمليات",
];

const DEFAULT_POSITIONS = [
  "مدير العقود",
  "مستشار قانوني",
  "مدير مشروع",
  "مسؤول مشتريات",
  "مدير مالي",
  "مدير عمليات",
];

export type LookupKind = "contractTypes" | "departments" | "positions";

const uid = () => Math.random().toString(36).slice(2, 10);
const iso = (d: Date) => d.toISOString().slice(0, 10);
const shift = (days: number) => iso(new Date(Date.now() + days * 86400000));

function seedClients(): Client[] {
  const base = [
    ["XYZ Technologies", "سالم المرزوقي", "salem@xyz.ae", "+971 50 111 2233", "تقنية", "الإمارات"],
    ["Al Noor Group", "ليان الحسن", "layan@alnoor.com", "+962 79 555 4433", "مقاولات", "الأردن"],
    ["Gulf Finance", "خالد الشامسي", "khalid@gulffin.ae", "+971 55 987 6543", "مالية", "الإمارات"],
    ["Bright Retail", "دانا خوري", "dana@bright.co", "+966 53 222 1100", "تجزئة", "السعودية"],
  ];
  return base.map(([name, contactPerson, email, phone, industry, country], i) => ({
    id: `cl-${i + 1}`,
    name: name ?? "",
    contactPerson: contactPerson ?? "",
    email: email ?? "",
    phone: phone ?? "",
    industry: industry ?? "",
    country: country ?? "",
    address: "برج الأعمال، الطابق 12",
    taxNumber: `TRN-10039${i}45`,
    notes: "",
    photo: "",
    createdAt: shift(-90 + i * 7),
  }));
}

function seedContracts(): Contract[] {
  const rows: Array<[string, string, string, ContractStatus, number, number, number]> = [
    ["عقد تطوير نظام ERP", "cl-1", "تطوير برمجيات", "active", 100000, -120, 25],
    ["عقد صيانة سنوي", "cl-2", "صيانة وتشغيل", "active", 48000, -300, 60],
    ["اتفاقية عدم إفصاح", "cl-3", "اتفاقية عدم إفصاح", "review", 0, -5, 360],
    ["توريد أجهزة شبكات", "cl-4", "توريد وتجهيز", "approval", 220000, -12, 180],
    ["استشارات تحول رقمي", "cl-1", "خدمات استشارية", "negotiation", 75000, -20, 200],
    ["عقد شراكة توزيع", "cl-2", "شراكة تجارية", "signature", 310000, -8, 400],
    ["عقد دعم فني قديم", "cl-3", "صيانة وتشغيل", "expired", 36000, -700, -20],
    ["تطوير تطبيق جوال", "cl-4", "تطوير برمجيات", "active", 145000, -40, 12],
  ];
  return rows.map(([title, clientId, type, status, value, s, e], i) => ({
    id: `ct-${i + 1}`,
    code: `CLM-2026-${String(i + 101)}`,
    title,
    clientId,
    type,
    department: DEFAULT_DEPARTMENTS[i % DEFAULT_DEPARTMENTS.length] ?? DEFAULT_DEPARTMENTS[0]!,
    owner: DEFAULT_POSITIONS[i % DEFAULT_POSITIONS.length] ?? DEFAULT_POSITIONS[0]!,
    value,
    currency: "AED",
    startDate: shift(s),
    endDate: shift(e),
    paymentTerms: "كل 3 أشهر",
    autoRenew: i % 3 === 0,
    status,
    scope: "تنفيذ نطاق العمل المتفق عليه وفق الجدول الزمني والبنود المرفقة.",
    createdAt: shift(s - 5),
    history: [{ at: shift(s - 5), actor: "النظام", action: "تم إنشاء طلب العقد" }],
    obligations: [
      { id: uid(), title: "تسليم المرحلة الأولى", dueDate: shift(s + 90), done: s < -100 },
      { id: uid(), title: "دفعة مالية ربعية", dueDate: shift(e - 30), done: false },
    ],
    versions: [
      {
        id: uid(),
        label: "V1",
        at: shift(s - 4),
        author: "admin",
        change: "النسخة الأولى من العقد",
      },
    ],
  }));
}

type State = {
  clients: Client[];
  contracts: Contract[];
  user: string | null;
  contractTypes: string[];
  departments: string[];
  positions: string[];
};

type Ctx = State & {
  ready: boolean;
  login: (u: string, p: string) => boolean;
  logout: () => void;
  addClient: (c: Omit<Client, "id" | "createdAt">) => Client;
  updateClient: (id: string, c: Partial<Client>) => void;
  addContract: (
    c: Omit<Contract, "id" | "code" | "createdAt" | "history" | "versions" | "obligations">,
  ) => Contract;
  updateContract: (id: string, patch: Partial<Contract>, action?: string, note?: string) => void;
  advance: (id: string, status: ContractStatus, action: string, note?: string) => void;
  renew: (id: string, months: number) => void;
  addObligation: (id: string, title: string, dueDate: string) => void;
  toggleObligation: (contractId: string, obligationId: string) => void;
  addVersion: (id: string, change: string) => void;
  clientOf: (id: string) => Client | undefined;
  addLookup: (kind: LookupKind, name: string) => boolean;
  renameLookup: (kind: LookupKind, from: string, to: string) => boolean;
  removeLookup: (kind: LookupKind, name: string) => { ok: boolean; usedBy: number };
  lookupUsage: (kind: LookupKind, name: string) => number;
};

function historyEntry(action: string, note?: string): HistoryEntry {
  const entry: HistoryEntry = { at: iso(new Date()), actor: "admin", action };
  if (note) entry.note = note;
  return entry;
}

function normalizeState(raw: Partial<State> | null | undefined): State {
  const clients = (Array.isArray(raw?.clients) ? raw.clients : []).map((c) => ({
    ...c,
    photo: typeof c.photo === "string" ? c.photo : "",
  }));
  return {
    clients,
    contracts: Array.isArray(raw?.contracts) ? raw.contracts : [],
    user: raw?.user ?? null,
    contractTypes:
      Array.isArray(raw?.contractTypes) && raw.contractTypes.length > 0
        ? raw.contractTypes
        : [...DEFAULT_CONTRACT_TYPES],
    departments:
      Array.isArray(raw?.departments) && raw.departments.length > 0
        ? raw.departments
        : [...DEFAULT_DEPARTMENTS],
    positions:
      Array.isArray(raw?.positions) && raw.positions.length > 0
        ? raw.positions
        : [...DEFAULT_POSITIONS],
  };
}

function emptyState(): State {
  return normalizeState({
    clients: seedClients(),
    contracts: seedContracts(),
    user: null,
  });
}

export const NEXT_STATUS: Partial<Record<ContractStatus, ContractStatus>> = {
  request: "draft",
  draft: "review",
  review: "approval",
  approval: "negotiation",
  negotiation: "signature",
  signature: "active",
};

const CLMContext = createContext<Ctx | null>(null);
const KEY = "clm-state-v1";

function applyLookupRename(s: State, kind: LookupKind, from: string, to: string): State {
  const list = s[kind].map((x) => (x === from ? to : x));
  const contracts = s.contracts.map((c) => {
    if (kind === "contractTypes" && c.type === from) return { ...c, type: to };
    if (kind === "departments" && c.department === from) return { ...c, department: to };
    if (kind === "positions" && c.owner === from) return { ...c, owner: to };
    return c;
  });
  return { ...s, [kind]: list, contracts };
}

function countUsage(s: State, kind: LookupKind, name: string) {
  if (kind === "contractTypes") return s.contracts.filter((c) => c.type === name).length;
  if (kind === "departments") return s.contracts.filter((c) => c.department === name).length;
  return s.contracts.filter((c) => c.owner === name).length;
}

export function CLMProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(() =>
    normalizeState({ clients: [], contracts: [], user: null }),
  );
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const raw = typeof window !== "undefined" ? window.localStorage.getItem(KEY) : null;
    if (raw) {
      try {
        const parsed = normalizeState(JSON.parse(raw) as Partial<State>);
        // If storage was wiped empty, restore demo seed so the app stays usable.
        if (parsed.contracts.length === 0 && parsed.clients.length === 0) {
          setState(emptyState());
        } else {
          setState(parsed);
        }
        setReady(true);
        return;
      } catch {
        /* ignore */
      }
    }
    setState(emptyState());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    window.localStorage.setItem(KEY, JSON.stringify(state));
  }, [state, ready]);

  const patchContract = useCallback((id: string, fn: (c: Contract) => Contract) => {
    setState((s) => ({ ...s, contracts: s.contracts.map((c) => (c.id === id ? fn(c) : c)) }));
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      ...state,
      ready,
      login: (u, p) => {
        if (u.trim() === "admin" && p === "222") {
          setState((s) => ({ ...s, user: "admin" }));
          return true;
        }
        return false;
      },
      logout: () => setState((s) => ({ ...s, user: null })),
      addClient: (c) => {
        const client: Client = { ...c, id: `cl-${uid()}`, createdAt: iso(new Date()) };
        setState((s) => ({ ...s, clients: [client, ...s.clients] }));
        return client;
      },
      updateClient: (id, patch) =>
        setState((s) => ({
          ...s,
          clients: s.clients.map((c) => (c.id === id ? { ...c, ...patch } : c)),
        })),
      addContract: (c) => {
        const now = iso(new Date());
        const contract: Contract = {
          ...c,
          id: `ct-${uid()}`,
          code: `CLM-${new Date().getFullYear()}-${Math.floor(Math.random() * 900 + 100)}`,
          createdAt: now,
          history: [{ at: now, actor: "admin", action: "تم إنشاء طلب العقد" }],
          obligations: [],
          versions: [{ id: uid(), label: "V1", at: now, author: "admin", change: "النسخة الأولى" }],
        };
        setState((s) => ({ ...s, contracts: [contract, ...s.contracts] }));
        return contract;
      },
      updateContract: (id, patch, action, note) =>
        patchContract(id, (c) => ({
          ...c,
          ...patch,
          history: action ? [...c.history, historyEntry(action, note)] : c.history,
        })),
      advance: (id, status, action, note) =>
        patchContract(id, (c) => ({
          ...c,
          status,
          history: [...c.history, historyEntry(action, note)],
        })),
      renew: (id, months) =>
        patchContract(id, (c) => {
          const end = new Date(c.endDate);
          end.setMonth(end.getMonth() + months);
          const v = c.versions.length + 1;
          return {
            ...c,
            status: "active" as const,
            endDate: iso(end),
            versions: [
              ...c.versions,
              {
                id: uid(),
                label: `V${v}`,
                at: iso(new Date()),
                author: "admin",
                change: `تجديد لمدة ${months} شهر`,
              },
            ],
            history: [...c.history, historyEntry("تجديد العقد", `حتى ${iso(end)}`)],
          };
        }),
      addObligation: (id, title, dueDate) =>
        patchContract(id, (c) => ({
          ...c,
          obligations: [...c.obligations, { id: uid(), title, dueDate, done: false }],
        })),
      toggleObligation: (contractId, obligationId) =>
        patchContract(contractId, (c) => ({
          ...c,
          obligations: c.obligations.map((o) =>
            o.id === obligationId ? { ...o, done: !o.done } : o,
          ),
        })),
      addVersion: (id, change) =>
        patchContract(id, (c) => ({
          ...c,
          versions: [
            ...c.versions,
            {
              id: uid(),
              label: `V${c.versions.length + 1}`,
              at: iso(new Date()),
              author: "admin",
              change,
            },
          ],
          history: [...c.history, historyEntry("نسخة جديدة", change)],
        })),
      clientOf: (id) => state.clients.find((c) => c.id === id),
      addLookup: (kind, name) => {
        const n = name.trim();
        if (!n) return false;
        if (state[kind].some((x) => x.toLowerCase() === n.toLowerCase())) return false;
        setState((s) => {
          if (s[kind].some((x) => x.toLowerCase() === n.toLowerCase())) return s;
          return { ...s, [kind]: [...s[kind], n] };
        });
        return true;
      },
      renameLookup: (kind, from, to) => {
        const n = to.trim();
        if (!n || n === from) return false;
        if (state[kind].some((x) => x !== from && x.toLowerCase() === n.toLowerCase()))
          return false;
        setState((s) => applyLookupRename(s, kind, from, n));
        return true;
      },
      removeLookup: (kind, name) => {
        const usedBy = countUsage(state, kind, name);
        if (usedBy > 0) return { ok: false, usedBy };
        if (state[kind].length <= 1) return { ok: false, usedBy: 0 };
        setState((s) => ({ ...s, [kind]: s[kind].filter((x) => x !== name) }));
        return { ok: true, usedBy: 0 };
      },
      lookupUsage: (kind, name) => countUsage(state, kind, name),
    }),
    [state, ready, patchContract],
  );

  return <CLMContext.Provider value={value}>{children}</CLMContext.Provider>;
}

export function useCLM() {
  const ctx = useContext(CLMContext);
  if (!ctx) throw new Error("useCLM must be used within CLMProvider");
  return ctx;
}

export const daysLeft = (date: string) =>
  Math.ceil((new Date(date).getTime() - Date.now()) / 86400000);

export const money = (n: number, c = "AED") => `${new Intl.NumberFormat("en-US").format(n)} ${c}`;
