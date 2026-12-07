import { useEffect, useRef } from "react";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { SEED } from "@/lib/radar/seed";
import { loadRoom, removeRoomAccount, saveAccount } from "@/lib/radar/sync-api";
import { useRadar } from "@/lib/radar/store";
import type { Account } from "@/lib/radar/types";

let applying = false;

export function RoomSync() {
  const { user } = useCurrentUserState();
  const claimed = useRef(false);

  useEffect(() => {
    if (!user?.id) return;
    let stop = false;
    const dirty = new Set<string>();
    let flushTimer = 0;

    async function pull() {
      const room = await loadRoom();
      if (stop) return;
      if (room.accounts.length === 0 && !claimed.current) {
        claimed.current = true;
        for (const account of SEED) {
          await saveAccount({ data: { account: { ...account, plan: "free" }, plan: "free" } });
        }
        if (!stop) await pull();
        return;
      }
      applying = true;
      const local = useRadar.getState();
      const fromServer = room.accounts.map((row) =>
        dirty.has(row.account.id) ? (local.accounts.find((item) => item.id === row.account.id) ?? withPlan(row.account, row.plan)) : withPlan(row.account, row.plan),
      );
      const extras = local.accounts.filter((account) => dirty.has(account.id) && !room.accounts.some((row) => row.account.id === account.id));
      const access = { ...local.access };
      const codes = { ...local.codes };
      const pendingPlan = { ...local.pendingPlan };
      for (const row of room.accounts) {
        access[row.account.id] = row.role;
        if (row.joinCode) codes[row.account.id] = row.joinCode;
        if (row.pendingPlan === "premium" || row.pendingPlan === "pro") pendingPlan[row.account.id] = row.pendingPlan;
        else delete pendingPlan[row.account.id];
      }
      const accounts = [...extras, ...fromServer];
      const active = accounts.find((account) => account.id === local.activeId) ?? accounts[0];
      useRadar.setState({
        accounts: accounts.length ? accounts : local.accounts,
        access,
        codes,
        pendingPlan,
        pay: room.accounts.find((row) => row.role === "owner")?.pay ?? room.accounts[0]?.pay ?? local.pay,
        activeId: active?.id ?? local.activeId,
        staff: active ? access[active.id] === "owner" : false,
        premium: active?.plan === "premium" || active?.plan === "pro",
        pro: active?.plan === "pro",
      });
      applying = false;
    }

    function schedule() {
      window.clearTimeout(flushTimer);
      flushTimer = window.setTimeout(() => {
        void flush(dirty);
      }, 700);
    }

    void pull();
    const poll = window.setInterval(() => {
      void pull().catch(() => undefined);
    }, 4000);
    const unsub = useRadar.subscribe((state, prev) => {
      if (applying || state.accounts === prev.accounts) return;
      for (const account of state.accounts) {
        const before = prev.accounts.find((item) => item.id === account.id);
        if (!before || JSON.stringify(before) !== JSON.stringify(account)) dirty.add(account.id);
      }
      for (const before of prev.accounts) {
        if (!state.accounts.some((account) => account.id === before.id)) dirty.add(before.id);
      }
      schedule();
    });

    return () => {
      stop = true;
      window.clearInterval(poll);
      window.clearTimeout(flushTimer);
      unsub();
    };
  }, [user?.id]);

  return null;
}

function withPlan(account: Account, plan: Account["plan"]): Account {
  return { ...account, plan };
}

async function flush(dirty: Set<string>) {
  const { accounts, access } = useRadar.getState();
  for (const id of [...dirty]) {
    const account = accounts.find((item) => item.id === id);
    try {
      if (!account) {
        if (access[id] === "owner") await removeRoomAccount({ data: { id } });
      } else {
        const saved = await saveAccount({ data: { account, plan: account.plan ?? "free" } });
        if (saved.role === "owner") {
          applying = true;
          useRadar.setState((state) => ({
            access: { ...state.access, [id]: "owner" },
            codes: saved.joinCode ? { ...state.codes, [id]: saved.joinCode } : state.codes,
            staff: state.activeId === id ? true : state.staff,
          }));
          applying = false;
        }
      }
      dirty.delete(id);
    } catch {
      // Se reintenta en el próximo cambio.
    }
  }
}
