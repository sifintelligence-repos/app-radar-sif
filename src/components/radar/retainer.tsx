import { useState } from "react";
import { Cobro } from "@/components/radar/cobro";
import { Button, Kicker } from "@/components/radar/bits";
import { TIERS, ars, proposalText, shortMessage } from "@/lib/radar/copy";
import { useRadar } from "@/lib/radar/store";
import type { Account, Tier } from "@/lib/radar/types";
import { cn } from "@/lib/cn";

const SCENES: { label: string; detail: string; mrr: number }[] = [
  { label: "Cuatro salas", detail: "Techo creíble de una mesa chica este mes", mrr: 4 * 380000 },
  { label: "Ocho salas", detail: "El número para pasar los tres millones", mrr: 8 * 380000 },
  { label: "Seis comandos", detail: "Menos cuentas, más profundidad", mrr: 6 * 560000 },
];

export function Retainer({ account }: { account: Account }) {
  const setTier = useRadar((s) => s.setTier);
  const showInternal = useRadar((s) => s.showInternal);
  const setShowInternal = useRadar((s) => s.setShowInternal);
  const premiumOn = useRadar((s) => s.premium);
  const staff = useRadar((s) => s.staff);
  const premium = premiumOn || staff;
  const openPremium = useRadar((s) => s.openPremium);
  const [copied, setCopied] = useState<"short" | "full" | null>(null);

  async function copy(kind: "short" | "full") {
    if (!premium) {
      openPremium();
      return;
    }
    const text = kind === "short" ? shortMessage(account) : proposalText(account);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(kind);
      window.setTimeout(() => setCopied(null), 1800);
    } catch {
      setCopied(null);
    }
  }

  function whatsapp() {
    if (!premium) {
      openPremium();
      return;
    }
    const url = `https://wa.me/?text=${encodeURIComponent(shortMessage(account))}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="enter flex flex-col gap-8">
      <Cobro account={account} />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Kicker>Producto mensual</Kicker>
          <h2 className="mt-2 font-serif text-4xl">El retainer</h2>
          <p className="mt-2 max-w-xl text-sm text-muted">
            Está dentro de la banda publicada de seguimiento mensual: $200.000 a $600.000. Elegí el alcance de {account.name} y leé la propuesta sin armarla de cero.
          </p>
        </div>
        <Button type="button" onClick={() => setShowInternal(!showInternal)}>
          {showInternal ? "Ocultar nota interna" : "Mostrar nota interna"}
        </Button>
      </div>

      <div className="grid gap-3 lg:grid-cols-3">
        {(Object.keys(TIERS) as Tier[]).map((id) => {
          const tier = TIERS[id];
          const active = account.tier === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTier(account.id, id)}
              className={cn(
                "flex min-h-11 flex-col border px-4 py-4 text-left",
                active ? "border-brass bg-raised" : "border-line bg-surface",
              )}
            >
              <span className="text-xs tracking-widest text-brass uppercase">{active ? "Alcance activo" : "Elegir"}</span>
              <span className="mt-2 font-serif text-3xl">{tier.name}</span>
              <span className="mt-2 font-serif text-2xl text-fg tabular-nums">{ars(tier.price)}</span>
              <span className="text-sm text-muted">por mes · {tier.hours}</span>
              <span className="mt-3 text-sm text-fg">{tier.line}</span>
              <ul className="mt-4 flex flex-col gap-2 text-sm text-muted">
                {tier.includes.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </button>
          );
        })}
      </div>

      <section className="border border-line bg-surface px-4 py-5 sm:px-6">
        <h3 className="font-serif text-2xl">Cómo se cobra este mes</h3>
        <ol className="mt-4 grid gap-4 sm:grid-cols-3">
          <li>
            <p className="font-serif text-3xl text-brass">1</p>
            <p className="mt-2 text-sm text-fg">Diagnóstico de entrada, una vez.</p>
            <p className="mt-1 text-sm text-muted">$180.000 a $350.000. La entrega es esta misma sala, no un deck aparte.</p>
          </li>
          <li>
            <p className="font-serif text-3xl text-brass">2</p>
            <p className="mt-2 text-sm text-fg">Se lee la tesis en la reunión.</p>
            <p className="mt-1 text-sm text-muted">Si la decisión del mes está clara, el retainer se entiende solo.</p>
          </li>
          <li>
            <p className="font-serif text-3xl text-brass">3</p>
            <p className="mt-2 text-sm text-fg">El mes siguiente ya es recurrente.</p>
            <p className="mt-1 text-sm text-muted">Briefing de {account.name}: {account.nextBriefing}.</p>
          </li>
        </ol>
      </section>

      <section className="bg-paper px-4 py-5 text-paper-ink sm:px-6">
        <p className="text-xs tracking-widest text-brass-deep uppercase">Para leer o mandar</p>
        <pre className="mt-4 font-sans text-sm leading-relaxed whitespace-pre-wrap">{proposalText(account)}</pre>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button type="button" tone="solid" onClick={() => void copy("short")}>
            {copied === "short" ? "Mensaje copiado" : "Copiar mensaje corto"}
          </Button>
          <Button type="button" tone="solid" onClick={() => void copy("full")}>
            {copied === "full" ? "Propuesta copiada" : "Copiar propuesta"}
          </Button>
          <Button type="button" tone="ghost" className="border-paper-line text-paper-ink hover:border-brass-deep hover:text-brass-deep" onClick={whatsapp}>
            Abrir WhatsApp
          </Button>
        </div>
      </section>

      {showInternal ? (
        <section className="border border-brass bg-raised px-4 py-5 sm:px-6">
          <Kicker>Nota interna · no se muestra como facturación</Kicker>
          <h3 className="mt-2 font-serif text-2xl">Mapa para llegar a MRR</h3>
          <p className="mt-2 max-w-2xl text-sm text-muted">
            Ocho salas son cerca de 64 horas de mesa. Si hay una sola persona, el techo honesto de este mes está más cerca de cuatro salas. El sistema es el mismo en todas: no se rearma el entregable.
          </p>
          <ul className="mt-4 grid gap-3 sm:grid-cols-3">
            {SCENES.map((scene) => (
              <li key={scene.label} className="border border-line px-3 py-3">
                <p className="text-sm text-fg">{scene.label}</p>
                <p className="mt-1 font-serif text-2xl text-sun tabular-nums">{ars(scene.mrr)}</p>
                <p className="mt-1 text-sm text-muted">{scene.detail}</p>
              </li>
            ))}
          </ul>
          <ol className="mt-5 flex flex-col gap-2 text-sm text-fg">
            <li>1. Abrí una cuenta con el nombre del prospecto antes de la llamada.</li>
            <li>2. En Sala, leé la tesis. Si no está, escribila con lo que digan.</li>
            <li>3. Pasá a Informe. Eso es el entregable, no una promesa.</li>
            <li>4. Cerrá con Sala, salvo que pidan menos ruido (Vigilancia) o la dirección adentro (Comando).</li>
          </ol>
        </section>
      ) : null}
    </div>
  );
}
