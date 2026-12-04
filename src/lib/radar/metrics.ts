import type { Account } from "@/lib/radar/types";

export function pressureIndex(account: Account): number {
  if (account.competitors.length === 0) return 0;
  const threat =
    account.competitors.reduce((sum, c) => sum + c.threat, 0) / account.competitors.length;
  const live = account.signals.filter((s) => s.status !== "descartada");
  const heat = live.length ? live.reduce((sum, s) => sum + s.heat, 0) / live.length : 2;
  return Math.round((threat / 5) * 62 + (heat / 5) * 38);
}

export function presenceScore(account: Account): number {
  if (account.presence.length === 0) return 0;
  const avg = account.presence.reduce((sum, d) => sum + d.score, 0) / account.presence.length;
  return Math.round(avg);
}

export function signalsInReport(account: Account): number {
  return account.signals.filter((s) => s.status === "informe").length;
}

export function openActions(account: Account): number {
  return account.actions.filter((a) => a.status !== "hecha").length;
}

export function competitorName(account: Account, id: string | null): string {
  if (!id) return "Mercado";
  return account.competitors.find((c) => c.id === id)?.name ?? "Mercado";
}
