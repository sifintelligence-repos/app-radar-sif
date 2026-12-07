import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import type { Account } from "@/lib/radar/types";

export type RoomRole = "owner" | "client";
export type RoomPlan = "free" | "premium" | "pro";

export type RoomAccount = {
  account: Account;
  role: RoomRole;
  plan: RoomPlan;
  pendingPlan: RoomPlan | null;
  joinCode: string | null;
  pay: { alias: string; mpPremium: string; mpPro: string };
};

function asPlan(value: string | null | undefined): RoomPlan {
  if (value === "premium" || value === "pro") return value;
  return "free";
}

function httpsUrl(value: string): string {
  const clean = value.trim();
  if (!clean) return "";
  let url: URL;
  try {
    url = new URL(clean);
  } catch {
    throw new Error("El link de pago no es válido.");
  }
  if (url.protocol !== "https:") throw new Error("El link de pago tiene que ser https.");
  return url.toString();
}

function code() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return Array.from(bytes, (n) => alphabet[n % alphabet.length]).join("");
}

export const loadRoom = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const userId = context.userId;
    const rows = await sql<{
      id: string;
      owner_id: string;
      join_code: string;
      plan: string;
      pending_plan: string | null;
      payload: Account | string;
      role: string;
      alias: string | null;
      mp_premium: string | null;
      mp_pro: string | null;
    }>`
      select a.id, a.owner_id, a.join_code, a.plan, a.pending_plan, a.payload, m.role,
             p.alias, p.mp_premium, p.mp_pro
      from radar_account a
      join radar_member m on m.account_id = a.id
      left join firm_pay p on p.user_id = a.owner_id
      where m.user_id = ${userId}
      order by a.updated_at desc
    `;
    const accounts: RoomAccount[] = rows.map((row) => {
      const payload = typeof row.payload === "string" ? (JSON.parse(row.payload) as Account) : row.payload;
      const role: RoomRole = row.role === "owner" ? "owner" : "client";
      return {
        account: { ...payload, id: row.id, plan: asPlan(row.plan) },
        role,
        plan: asPlan(row.plan),
        pendingPlan: row.pending_plan ? asPlan(row.pending_plan) : null,
        joinCode: role === "owner" ? row.join_code : null,
        pay: {
          alias: row.alias ?? "",
          mpPremium: row.mp_premium ?? "",
          mpPro: row.mp_pro ?? "",
        },
      };
    });
    return { accounts };
  });

export const saveAccount = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { account: Account; plan?: RoomPlan }) => {
    if (!input?.account?.id || !input.account.name) throw new Error("Falta la cuenta.");
    return input;
  })
  .handler(async ({ data, context }) => {
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const userId = context.userId;
    const plan = asPlan(data.plan ?? data.account.plan);
    const existing = await sql<{ owner_id: string; role: string }>`
      select a.owner_id, m.role
      from radar_account a
      join radar_member m on m.account_id = a.id and m.user_id = ${userId}
      where a.id = ${data.account.id}
    `;
    const payload = JSON.stringify({ ...data.account, plan });
    if (existing.length === 0) {
      const join = code();
      await sql`
        insert into radar_account (id, owner_id, join_code, plan, payload)
        values (${data.account.id}, ${userId}, ${join}, ${plan}, ${payload}::jsonb)
      `;
      await sql`
        insert into radar_member (account_id, user_id, role)
        values (${data.account.id}, ${userId}, 'owner')
      `;
      return { joinCode: join, role: "owner" as const };
    }
    const isOwner = existing[0].owner_id === userId;
    if (isOwner) {
      await sql`
        update radar_account
        set payload = ${payload}::jsonb, plan = ${plan}, updated_at = now()
        where id = ${data.account.id} and owner_id = ${userId}
      `;
      return { joinCode: null, role: "owner" as const };
    }
    await sql`
      update radar_account
      set payload = ${payload}::jsonb, updated_at = now()
      where id = ${data.account.id}
        and exists (
          select 1 from radar_member
          where account_id = ${data.account.id} and user_id = ${userId}
        )
    `;
    return { joinCode: null, role: "client" as const };
  });

export const removeRoomAccount = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: string }) => {
    if (!input?.id) throw new Error("Falta la cuenta.");
    return input;
  })
  .handler(async ({ data, context }) => {
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    await sql`
      delete from radar_account
      where id = ${data.id} and owner_id = ${context.userId}
    `;
    return { ok: true };
  });

export const joinRoom = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { code: string }) => {
    const clean = input?.code?.trim().toUpperCase() ?? "";
    if (clean.length < 4) throw new Error("El código es corto.");
    return { code: clean };
  })
  .handler(async ({ data, context }) => {
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const found = await sql<{ id: string }>`
      select id from radar_account where join_code = ${data.code}
    `;
    if (found.length === 0) throw new Error("Ese código no abre ninguna sala.");
    await sql`
      insert into radar_member (account_id, user_id, role)
      values (${found[0].id}, ${context.userId}, 'client')
      on conflict (account_id, user_id) do nothing
    `;
    return { id: found[0].id };
  });

export const savePay = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { alias: string; mpPremium: string; mpPro: string }) => ({
    alias: (input?.alias ?? "").trim().slice(0, 40),
    mpPremium: httpsUrl(input?.mpPremium ?? ""),
    mpPro: httpsUrl(input?.mpPro ?? ""),
  }))
  .handler(async ({ data, context }) => {
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    await sql`
      insert into firm_pay (user_id, alias, mp_premium, mp_pro)
      values (${context.userId}, ${data.alias}, ${data.mpPremium}, ${data.mpPro})
      on conflict (user_id) do update
      set alias = excluded.alias,
          mp_premium = excluded.mp_premium,
          mp_pro = excluded.mp_pro
    `;
    return data;
  });

export const notifyPayment = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: string; plan: RoomPlan }) => {
    if (!input?.id) throw new Error("Falta la cuenta.");
    if (input.plan !== "premium" && input.plan !== "pro") throw new Error("Elegí un plan.");
    return input;
  })
  .handler(async ({ data, context }) => {
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const rows = await sql<{ payload: Account | string }>`
      select a.payload
      from radar_account a
      join radar_member m on m.account_id = a.id and m.user_id = ${context.userId}
      where a.id = ${data.id}
    `;
    if (rows.length === 0) throw new Error("No estás en esta sala.");
    const account = typeof rows[0].payload === "string" ? (JSON.parse(rows[0].payload) as Account) : rows[0].payload;
    const note = {
      id: crypto.randomUUID(),
      from: "cliente" as const,
      text: data.plan === "pro" ? "Ya pagué el Plan Pro. ¿Lo abren?" : "Ya pagué Premium. ¿Lo abren?",
      date: new Date().toISOString().slice(0, 10),
    };
    const next = { ...account, desk: [...(account.desk ?? []), note] };
    await sql`
      update radar_account
      set payload = ${JSON.stringify(next)}::jsonb,
          pending_plan = ${data.plan},
          updated_at = now()
      where id = ${data.id}
    `;
    return { ok: true };
  });

export const confirmPlan = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: string; plan: RoomPlan }) => {
    if (!input?.id) throw new Error("Falta la cuenta.");
    return { id: input.id, plan: asPlan(input.plan) };
  })
  .handler(async ({ data, context }) => {
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    await sql`
      update radar_account
      set plan = ${data.plan}, pending_plan = null, updated_at = now()
      where id = ${data.id} and owner_id = ${context.userId}
    `;
    return { ok: true };
  });
