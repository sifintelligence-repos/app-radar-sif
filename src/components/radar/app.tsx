import { useEffect, useState } from "react";
import { Crosshair, FileText, Gauge, Gem, LayoutDashboard, MessagesSquare, Radio } from "lucide-react";
import { GROK_PROVIDERS, authEnabled, signIn } from "@/lib/auth/client";
import { UserButton } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { Entrance } from "@/components/radar/entrance";
import { Mesa } from "@/components/radar/mesa";
import { NewAccount } from "@/components/radar/new-account";
import { PremiumSheet } from "@/components/radar/premium-sheet";
import { Presence } from "@/components/radar/presence";
import { Radar } from "@/components/radar/radar";
import { Report } from "@/components/radar/report";
import { Retainer } from "@/components/radar/retainer";
import { RoomSync } from "@/components/radar/room-sync";
import { Sala } from "@/components/radar/sala";
import { Signals } from "@/components/radar/signals";
import { cn } from "@/lib/cn";
import { PREMIUM_PRICE, TIERS, ars } from "@/lib/radar/copy";
import { joinRoom } from "@/lib/radar/sync-api";
import { useRadar } from "@/lib/radar/store";
import type { View } from "@/lib/radar/types";

const NAV: { id: View; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "sala", label: "Sala", icon: LayoutDashboard },
  { id: "radar", label: "Competidores", icon: Crosshair },
  { id: "senales", label: "Señales", icon: Radio },
  { id: "presencia", label: "Presencia", icon: Gauge },
  { id: "informe", label: "Informe", icon: FileText },
  { id: "mesa", label: "Mesa", icon: MessagesSquare },
  { id: "retainer", label: "Retainer", icon: Gem },
];

export function RadarApp() {
  const [ready, setReady] = useState(false);
  const [intro, setIntro] = useState(true);
  const [creating, setCreating] = useState(false);
  const [motion, setMotion] = useState<"forward" | "back" | "swap">("swap");
  const accounts = useRadar((s) => s.accounts);
  const activeId = useRadar((s) => s.activeId);
  const view = useRadar((s) => s.view);
  const setView = useRadar((s) => s.setView);
  const setActive = useRadar((s) => s.setActive);
  const restoreExamples = useRadar((s) => s.restoreExamples);
  const removeAccount = useRadar((s) => s.removeAccount);
  const [code, setCode] = useState("");
  const [joinNote, setJoinNote] = useState("");
  const { user, isPending } = useCurrentUserState();
  const premium = useRadar((s) => s.premium);
  const staff = useRadar((s) => s.staff);
  const pro = useRadar((s) => s.pro);
  const openPremium = useRadar((s) => s.openPremium);

  useEffect(() => {
    void Promise.resolve(useRadar.persist.rehydrate()).finally(() => setReady(true));
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setIntro(false);
      return;
    }
    const timer = window.setTimeout(() => setIntro(false), 3600);
    return () => window.clearTimeout(timer);
  }, []);

  const account = accounts.find((item) => item.id === activeId) ?? accounts[0];

  if (!ready || intro || isPending) {
    return <Entrance name={ready ? account?.name : undefined} />;
  }

  if (!user) {
    return (
      <main className="grid min-h-screen place-items-center bg-bg px-6 text-fg">
        <div className="w-full max-w-sm">
          <p className="text-xs font-medium tracking-widest text-sky uppercase">SIF Radar</p>
          <h1 className="mt-3 font-serif text-5xl">Entrá a la sala</h1>
          <p className="mt-3 text-sm text-muted">La mesa y el cliente quedan en la misma cuenta. Los mensajes y el plan se guardan de los dos lados.</p>
          <div className="mt-6 flex flex-col gap-2">
            {authEnabled ? (
              GROK_PROVIDERS.map((provider) => (
                <button
                  key={provider.providerId}
                  type="button"
                  className="min-h-11 border border-line px-4 text-sm text-fg"
                  onClick={() => signIn(provider.providerId, { callbackURL: "/" })}
                >
                  Continuar con {provider.label}
                </button>
              ))
            ) : (
              <p className="text-sm text-muted">El ingreso está apagado.</p>
            )}
          </div>
        </div>
      </main>
    );
  }

  if (!account) {
    return (
      <main className="min-h-screen bg-bg px-4 py-8 text-fg">
        <RoomSync />
        <NewAccount onClose={() => restoreExamples()} />
      </main>
    );
  }

  const nuevas = account.signals.filter((signal) => signal.status === "nueva").length;

  return (
    <div className="min-h-screen bg-bg text-fg">
      <RoomSync />
      <header className="no-print sticky top-0 z-20 border-b border-line bg-bg">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium tracking-widest text-sky uppercase">SIF Radar</p>
              <p key={account.id} className="name-swap font-serif text-xl leading-tight">
                {account.name}
              </p>
              {joinNote ? <p className="text-xs text-muted">{joinNote}</p> : null}
            </div>
            <div className="flex flex-wrap items-center justify-end gap-2">
              <UserButton />
              <form
                className="flex items-center gap-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  void joinRoom({ data: { code } })
                    .then((result) => {
                      setActive(result.id);
                      setJoinNote("Entraste. Si no aparece, esperá un momento.");
                      setCode("");
                    })
                    .catch((error: unknown) => {
                      setJoinNote(error instanceof Error ? error.message : "Ese código no abre una sala.");
                    });
                }}
              >
                <input
                  className="min-h-11 w-28 border border-line bg-bg px-3 text-sm"
                  value={code}
                  onChange={(event) => setCode(event.target.value.toUpperCase())}
                  placeholder="Código"
                  aria-label="Código de la sala"
                />
                <button type="submit" className="min-h-11 border border-line px-3 text-sm text-fg">
                  Unirme
                </button>
              </form>
              <button
                type="button"
                className="min-h-11 border border-brass px-3 text-sm text-brass"
                onClick={() => openPremium()}
              >
                {pro ? "Plan Pro activo" : premium ? `Premium · ${ars(PREMIUM_PRICE)}` : `Planes · desde ${ars(PREMIUM_PRICE)}`}
              </button>
              <button
                type="button"
                className="min-h-11 border border-line px-3 text-sm text-fg"
                onClick={() => {
                  if (!premium && !staff) {
                    openPremium();
                    return;
                  }
                  setMotion("swap");
                  setCreating(true);
                }}
              >
                Nueva cuenta
              </button>
              <button
                type="button"
                className="hidden min-h-11 border border-line px-3 text-sm text-muted sm:inline-flex sm:items-center"
                onClick={() => restoreExamples()}
              >
                Restaurar ejemplos
              </button>
            </div>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {accounts.map((item) => {
              const active = item.id === account.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setMotion("swap");
                    setCreating(false);
                    setActive(item.id);
                  }}
                  className={cn(
                    "chip min-h-11 shrink-0 border px-3 py-2 text-left",
                    active ? "border-sky bg-raised" : "border-line",
                  )}
                >
                  <span className={cn("block text-sm", active ? "text-fg" : "text-muted")}>{item.name}</span>
                  <span className="block text-xs text-faint tabular-nums">
                    {TIERS[item.tier].name} · {ars(TIERS[item.tier].price)}
                  </span>
                </button>
              );
            })}
          </div>
          <nav className="flex flex-wrap gap-1" aria-label="Secciones">
            {NAV.map((item) => {
              const Icon = item.icon;
              const active = !creating && view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={active ? "page" : undefined}
                  onClick={() => {
                    const next = NAV.findIndex((nav) => nav.id === item.id);
                    const prev = NAV.findIndex((nav) => nav.id === view);
                    setMotion(creating || next === prev ? "swap" : next > prev ? "forward" : "back");
                    setCreating(false);
                    setView(item.id);
                  }}
                  className={cn(
                    "nav-item inline-flex min-h-11 shrink-0 items-center gap-2 px-3 text-sm",
                    active ? "bg-raised text-sky" : "text-muted",
                  )}
                >
                  <Icon className="size-4" aria-hidden="true" />
                  {item.label}
                  {item.id === "senales" && nuevas > 0 ? (
                    <span className="tabular-nums text-sun">{nuevas}</span>
                  ) : null}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <PremiumSheet />

      <main className="mx-auto max-w-6xl overflow-x-clip px-4 py-6 sm:py-8">
        <div key={`${creating ? "nueva" : account.id}-${creating ? "nueva" : view}`} className="stage" data-motion={motion}>
        {creating ? (
          <NewAccount onClose={() => setCreating(false)} />
        ) : view === "sala" ? (
          <Sala account={account} />
        ) : view === "radar" ? (
          <Radar account={account} />
        ) : view === "senales" ? (
          <Signals account={account} />
        ) : view === "presencia" ? (
          <Presence account={account} />
        ) : view === "informe" ? (
          <Report account={account} />
        ) : view === "mesa" ? (
          <Mesa account={account} />
        ) : (
          <Retainer account={account} />
        )}
        {!account.example && !creating ? (
          <div className="no-print mt-10">
            <button type="button" className="min-h-11 text-sm text-faint" onClick={() => removeAccount(account.id)}>
              Quitar esta cuenta de la sala
            </button>
          </div>
        ) : null}
        </div>
      </main>
    </div>
  );
}
