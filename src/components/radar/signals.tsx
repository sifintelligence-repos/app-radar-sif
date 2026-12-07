import { useState } from "react";
import { Button, Field, HeatMarks, Kicker, controlClass } from "@/components/radar/bits";
import { LANES, asHeat, formatDay, laneLabel, statusLabel } from "@/lib/radar/copy";
import { competitorName } from "@/lib/radar/metrics";
import { blankSignal, useRadar } from "@/lib/radar/store";
import type { Account, Heat, Lane, Signal, SignalStatus } from "@/lib/radar/types";
import { cn } from "@/lib/cn";

const FILTERS: { id: "todas" | Lane; label: string }[] = [{ id: "todas", label: "Todas" }, ...LANES];

export function Signals({ account }: { account: Account }) {
  const addSignal = useRadar((s) => s.addSignal);
  const setSignalStatus = useRadar((s) => s.setSignalStatus);
  const togglePin = useRadar((s) => s.togglePin);
  const removeSignal = useRadar((s) => s.removeSignal);
  const premiumOn = useRadar((s) => s.premium);
  const staff = useRadar((s) => s.staff);
  const premium = premiumOn || staff;
  const openPremium = useRadar((s) => s.openPremium);
  const [lane, setLane] = useState<(typeof FILTERS)[number]["id"]>("todas");
  const [draft, setDraft] = useState<Signal | null>(null);

  const rows = account.signals
    .filter((signal) => lane === "todas" || signal.lane === lane)
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.heat - a.heat || b.date.localeCompare(a.date));

  return (
    <div className="enter flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Kicker>Fuentes abiertas</Kicker>
          <h2 className="mt-2 font-serif text-4xl">Señales del mes</h2>
          <p className="mt-2 max-w-xl text-sm text-muted">
            Lo que entra al informe es una decisión. El resto se guarda para no perder el hilo, o se descarta.
          </p>
        </div>
        <Button
          type="button"
          tone="brass"
          onClick={() => {
            if (!premium) {
              openPremium();
              return;
            }
            setDraft(blankSignal(account.competitors[0]?.id ?? null));
          }}
        >
          Cargar señal
        </Button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {FILTERS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setLane(item.id)}
            className={cn(
              "min-h-11 shrink-0 border px-3 text-sm",
              lane === item.id ? "border-brass text-brass" : "border-line text-muted",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {draft ? (
        <form
          className="grid gap-4 border border-brass bg-raised p-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (draft.title.trim().length < 3) return;
            addSignal(account.id, { ...draft, title: draft.title.trim() });
            setDraft(null);
          }}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Título">
              <input
                className={controlClass}
                value={draft.title}
                onChange={(event) => setDraft({ ...draft, title: event.target.value })}
                required
              />
            </Field>
            <Field label="Fuente">
              <input
                className={controlClass}
                value={draft.source}
                placeholder="Sitio, red pública, mapa, prensa"
                onChange={(event) => setDraft({ ...draft, source: event.target.value })}
              />
            </Field>
          </div>
          <Field label="Qué se vio">
            <textarea
              className={controlClass}
              rows={3}
              value={draft.detail}
              onChange={(event) => setDraft({ ...draft, detail: event.target.value })}
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Carril">
              <select
                className={controlClass}
                value={draft.lane}
                onChange={(event) => setDraft({ ...draft, lane: event.target.value as Lane })}
              >
                {LANES.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Sobre">
              <select
                className={controlClass}
                value={draft.competitorId ?? ""}
                onChange={(event) =>
                  setDraft({ ...draft, competitorId: event.target.value || null })
                }
              >
                <option value="">Mercado</option>
                {account.competitors.map((competitor) => (
                  <option key={competitor.id} value={competitor.id}>
                    {competitor.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Intensidad">
              <div className="flex gap-2">
                {([1, 2, 3, 4, 5] as Heat[]).map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setDraft({ ...draft, heat: asHeat(n) })}
                    className={
                      n <= draft.heat
                        ? "min-h-11 min-w-11 border border-brass bg-brass text-ink"
                        : "min-h-11 min-w-11 border border-line text-muted"
                    }
                  >
                    {n}
                  </button>
                ))}
              </div>
            </Field>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" tone="brass">
              Guardar señal
            </Button>
            <Button type="button" onClick={() => setDraft(null)}>
              Cancelar
            </Button>
          </div>
        </form>
      ) : null}

      <ul className="stagger flex flex-col gap-3">
        {rows.length === 0 ? (
          <li className="border border-line px-4 py-8 text-sm text-muted">No hay señales en este carril.</li>
        ) : (
          rows.map((signal) => (
            <li
              key={signal.id}
              className={cn(
                "border border-line bg-surface px-4 py-4",
                signal.status === "descartada" && "opacity-60",
              )}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs tracking-widest text-muted uppercase">
                  {laneLabel(signal.lane)} · {competitorName(account, signal.competitorId)} · {formatDay(signal.date)}
                </p>
                <HeatMarks value={signal.heat} />
              </div>
              <h3 className={cn("mt-2 text-lg", signal.status === "descartada" && "line-through")}>{signal.title}</h3>
              <p className="mt-2 text-sm text-muted">{signal.detail}</p>
              <p className="mt-2 text-xs tracking-widest text-faint uppercase">{signal.source || "Fuente sin anotar"}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {(["nueva", "informe", "descartada"] as SignalStatus[]).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setSignalStatus(account.id, signal.id, status)}
                    className={cn(
                      "min-h-11 border px-3 text-sm",
                      signal.status === status ? "border-brass text-brass" : "border-line text-muted",
                    )}
                  >
                    {statusLabel(status)}
                  </button>
                ))}
                <Button type="button" onClick={() => togglePin(account.id, signal.id)}>
                  {signal.pinned ? "Fijada en la sala" : "Fijar en la sala"}
                </Button>
                <Button type="button" onClick={() => removeSignal(account.id, signal.id)}>
                    Quitar
                  </Button>
              </div>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
