import { create } from "zustand";
import { persist } from "zustand/middleware";
import { buildAccount } from "@/lib/radar/factory";
import { DESK_SEED } from "@/lib/radar/desk";
import { SEED, SEED_IDS } from "@/lib/radar/seed";
import { todayISO } from "@/lib/radar/copy";
import type {
  Account,
  ActionStatus,
  Competitor,
  Heat,
  Position,
  Signal,
  SignalStatus,
  Tier,
  View,
} from "@/lib/radar/types";

const NEXT_STATUS: Record<ActionStatus, ActionStatus> = {
  abierta: "en-curso",
  "en-curso": "hecha",
  hecha: "abierta",
};

interface RadarState {
  accounts: Account[];
  activeId: string;
  view: View;
  showInternal: boolean;
  premium: boolean;
  pro: boolean;
  staff: boolean;
  access: Record<string, "owner" | "client">;
  codes: Record<string, string>;
  pendingPlan: Record<string, "premium" | "pro">;
  pay: { alias: string; mpPremium: string; mpPro: string };
  premiumOpen: boolean;
  setView: (view: View) => void;
  setActive: (id: string) => void;
  setShowInternal: (value: boolean) => void;
  openPremium: () => void;
  closePremium: () => void;
  setPremium: (value: boolean) => void;
  setPro: (value: boolean) => void;
  sendToDesk: (id: string, text: string) => void;
  replyAsDesk: (id: string, text: string) => void;
  updateAccount: (id: string, patch: Partial<Account>) => void;
  setTier: (id: string, tier: Tier) => void;
  addCompetitor: (id: string, competitor: Competitor) => void;
  updateCompetitor: (id: string, competitorId: string, patch: Partial<Competitor>) => void;
  removeCompetitor: (id: string, competitorId: string) => void;
  addSignal: (id: string, signal: Signal) => void;
  setSignalStatus: (id: string, signalId: string, status: SignalStatus) => void;
  togglePin: (id: string, signalId: string) => void;
  removeSignal: (id: string, signalId: string) => void;
  setPresence: (id: string, dimId: string, score: number, note?: string) => void;
  cycleAction: (id: string, actionId: string) => void;
  createAccount: (input: {
    name: string;
    sector: string;
    city: string;
    objective: string;
    competitorNames: string[];
    tier: Tier;
  }) => void;
  removeAccount: (id: string) => void;
  restoreExamples: () => void;
}

function mapAccount(accounts: Account[], id: string, fn: (account: Account) => Account): Account[] {
  return accounts.map((account) => (account.id === id ? fn(account) : account));
}

function blockPaid(
  get: () => RadarState,
  set: (partial: Partial<RadarState>) => void,
): boolean {
  const id = get().activeId;
  if (get().access[id] === "owner" || get().premium) return false;
  set({ premiumOpen: true });
  return true;
}

function planFlags(plan: Account["plan"]) {
  return {
    premium: plan === "premium" || plan === "pro",
    pro: plan === "pro",
  };
}

export const useRadar = create<RadarState>()(
  persist(
    (set, get) => ({
      accounts: SEED,
      activeId: SEED[0]?.id ?? "",
      view: "sala",
      showInternal: true,
      premium: false,
      pro: false,
      staff: false,
      access: {},
      codes: {},
      pendingPlan: {},
      pay: { alias: "", mpPremium: "", mpPro: "" },
      premiumOpen: false,
      setView: (view) => set({ view }),
      setActive: (id) => {
        const account = get().accounts.find((item) => item.id === id);
        set({
          activeId: id,
          view: "sala",
          staff: get().access[id] === "owner",
          ...planFlags(account?.plan),
        });
      },
      setShowInternal: (value) => set({ showInternal: value }),
      openPremium: () => set({ premiumOpen: true }),
      closePremium: () => set({ premiumOpen: false }),
      setPremium: (value) => {
        const id = get().activeId;
        const plan = value ? (get().pro ? "pro" : "premium") : "free";
        set({
          ...planFlags(plan),
          premiumOpen: false,
          accounts: mapAccount(get().accounts, id, (account) => ({ ...account, plan })),
        });
      },
      setPro: (value) => {
        const id = get().activeId;
        const plan = value ? "pro" : get().premium ? "premium" : "free";
        set({
          ...planFlags(plan),
          premiumOpen: false,
          accounts: mapAccount(get().accounts, id, (account) => ({ ...account, plan })),
        });
      },
      sendToDesk: (id, text) => {
        const clean = text.trim();
        if (clean.length < 3) return;
        if (!get().pro && get().access[id] !== "owner") {
          set({ premiumOpen: true });
          return;
        }
        const note = { id: crypto.randomUUID(), from: "cliente" as const, text: clean, date: todayISO() };
        const receipt = {
          id: crypto.randomUUID(),
          from: "mesa" as const,
          text: "Recibido. La mesa lo anota y lo mira en fuentes abiertas. La lectura vuelve a esta sala.",
          date: todayISO(),
        };
        set((state) => ({
          accounts: mapAccount(state.accounts, id, (account) => ({
            ...account,
            desk: [...(account.desk ?? DESK_SEED[account.id] ?? []), note, receipt],
          })),
        }));
      },
      replyAsDesk: (id, text) => {
        const clean = text.trim();
        if (clean.length < 3) return;
        if (!get().pro && get().access[id] !== "owner") {
          set({ premiumOpen: true });
          return;
        }
        const note = { id: crypto.randomUUID(), from: "mesa" as const, text: clean, date: todayISO() };
        set((state) => ({
          accounts: mapAccount(state.accounts, id, (account) => ({
            ...account,
            desk: [...(account.desk ?? DESK_SEED[account.id] ?? []), note],
          })),
        }));
      },
      updateAccount: (id, patch) => {
        if (blockPaid(get, set)) return;
        set((state) => ({
          accounts: mapAccount(state.accounts, id, (account) => ({ ...account, ...patch })),
        }));
      },
      setTier: (id, tier) => {
        if (blockPaid(get, set)) return;
        set((state) => ({
          accounts: mapAccount(state.accounts, id, (account) => ({ ...account, tier })),
        }));
      },
      addCompetitor: (id, competitor) => {
        if (blockPaid(get, set)) return;
        set((state) => ({
          accounts: mapAccount(state.accounts, id, (account) => ({
            ...account,
            competitors: [...account.competitors, competitor],
          })),
        }));
      },
      updateCompetitor: (id, competitorId, patch) => {
        if (blockPaid(get, set)) return;
        set((state) => ({
          accounts: mapAccount(state.accounts, id, (account) => ({
            ...account,
            competitors: account.competitors.map((competitor) =>
              competitor.id === competitorId ? { ...competitor, ...patch } : competitor,
            ),
          })),
        }));
      },
      removeCompetitor: (id, competitorId) => {
        if (blockPaid(get, set)) return;
        set((state) => ({
          accounts: mapAccount(state.accounts, id, (account) => ({
            ...account,
            competitors: account.competitors.filter((competitor) => competitor.id !== competitorId),
            signals: account.signals.map((signal) =>
              signal.competitorId === competitorId ? { ...signal, competitorId: null } : signal,
            ),
          })),
        }));
      },
      addSignal: (id, signal) => {
        if (blockPaid(get, set)) return;
        set((state) => ({
          accounts: mapAccount(state.accounts, id, (account) => ({
            ...account,
            signals: [signal, ...account.signals],
          })),
        }));
      },
      setSignalStatus: (id, signalId, status) => {
        if (blockPaid(get, set)) return;
        set((state) => ({
          accounts: mapAccount(state.accounts, id, (account) => ({
            ...account,
            signals: account.signals.map((signal) =>
              signal.id === signalId ? { ...signal, status } : signal,
            ),
          })),
        }));
      },
      togglePin: (id, signalId) => {
        if (blockPaid(get, set)) return;
        set((state) => ({
          accounts: mapAccount(state.accounts, id, (account) => ({
            ...account,
            signals: account.signals.map((signal) =>
              signal.id === signalId ? { ...signal, pinned: !signal.pinned } : signal,
            ),
          })),
        }));
      },
      removeSignal: (id, signalId) => {
        if (blockPaid(get, set)) return;
        set((state) => ({
          accounts: mapAccount(state.accounts, id, (account) => ({
            ...account,
            signals: account.signals.filter((signal) => signal.id !== signalId),
          })),
        }));
      },
      setPresence: (id, dimId, score, note) => {
        if (blockPaid(get, set)) return;
        set((state) => ({
          accounts: mapAccount(state.accounts, id, (account) => ({
            ...account,
            presence: account.presence.map((dim) =>
              dim.id === dimId
                ? { ...dim, score, note: note === undefined ? dim.note : note }
                : dim,
            ),
          })),
        }));
      },
      cycleAction: (id, actionId) => {
        if (blockPaid(get, set)) return;
        set((state) => ({
          accounts: mapAccount(state.accounts, id, (account) => ({
            ...account,
            actions: account.actions.map((action) =>
              action.id === actionId ? { ...action, status: NEXT_STATUS[action.status] } : action,
            ),
          })),
        }));
      },
      createAccount: (input) => {
        if (blockPaid(get, set)) return;
        const account = buildAccount(input);
        set((state) => ({
          accounts: [{ ...account, plan: "free" as const }, ...state.accounts],
          activeId: account.id,
          view: "sala",
          staff: true,
          access: { ...state.access, [account.id]: "owner" as const },
          ...planFlags("free"),
        }));
      },
      removeAccount: (id) =>
        set((state) => {
          if (SEED_IDS.has(id)) return state;
          const accounts = state.accounts.filter((account) => account.id !== id);
          if (accounts.length === 0) return state;
          const activeId = state.activeId === id ? accounts[0].id : state.activeId;
          return { accounts, activeId };
        }),
      restoreExamples: () =>
        set((state) => {
          const custom = state.accounts.filter((account) => !SEED_IDS.has(account.id));
          const accounts = [...SEED, ...custom];
          return { accounts, activeId: SEED[0].id, view: "sala" };
        }),
    }),
    {
      name: "sif-radar-v1",
      skipHydration: true,
      partialize: (state) => ({
        accounts: state.accounts,
        activeId: state.activeId,
        view: state.view,
        showInternal: state.showInternal,
        premium: state.premium,
        pro: state.pro,
        staff: state.staff,
      }),
    },
  ),
);

export function blankCompetitor(): Competitor {
  return {
    id: crypto.randomUUID(),
    name: "",
    offer: "",
    position: "par" as Position,
    threat: 3 as Heat,
    channel: "",
    note: "",
  };
}

export function blankSignal(competitorId: string | null): Signal {
  const day = new Date();
  const m = String(day.getMonth() + 1).padStart(2, "0");
  const d = String(day.getDate()).padStart(2, "0");
  return {
    id: crypto.randomUUID(),
    competitorId,
    lane: "precio",
    title: "",
    detail: "",
    source: "",
    date: `${day.getFullYear()}-${m}-${d}`,
    heat: 3,
    status: "nueva",
    pinned: false,
  };
}
