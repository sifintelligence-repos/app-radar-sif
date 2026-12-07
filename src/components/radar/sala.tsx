import { Button, Kicker, Stat } from "@/components/radar/bits";
import { HorizontalBars } from "@/components/radar/chart";
import { formatDay, laneLabel, pressureWord } from "@/lib/radar/copy";
import { competitorName, openActions, presenceScore, pressureIndex, signalsInReport } from "@/lib/radar/metrics";
import { useRadar } from "@/lib/radar/store";
import type { Account } from "@/lib/radar/types";

export function Sala({ account }: { account: Account }) {
  const updateAccount = useRadar((s) => s.updateAccount);
  const setView = useRadar((s) => s.setView);
  const cycleAction = useRadar((s) => s.cycleAction);
  const premiumOn = useRadar((s) => s.premium);
  const staff = useRadar((s) => s.staff);
  const premium = premiumOn || staff;
  const openPremium = useRadar((s) => s.openPremium);
  const pressure = pressureIndex(account);
  const presence = presenceScore(account);
  const inReport = signalsInReport(account);
  const open = openActions(account);

  const moves = [...account.signals]
    .filter((signal) => signal.status !== "descartada")
    .sort((a, b) => b.heat - a.heat || b.date.localeCompare(a.date))
    .slice(0, 4);

  const bars = account.competitors.map((c) => ({ name: c.name, value: c.threat }));

  return (
    <div className="enter flex flex-col gap-8">
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Kicker>
            {account.sector} · {account.city}
          </Kicker>
          <h2 className="mt-3 font-serif text-4xl leading-none sm:text-5xl">{account.period}</h2>
          <p className="mt-3 text-sm text-muted">
            {account.code} · Próxima sala {account.nextBriefing}
          </p>
          <label className="mt-8 block border-l-2 border-sun pl-4">
            <span className="text-xs font-medium tracking-widest text-muted uppercase">Tesis del mes</span>
            {premium ? (
              <textarea
                value={account.thesis}
                onChange={(event) => updateAccount(account.id, { thesis: event.target.value })}
                rows={5}
                aria-label="Tesis del mes"
                className="mt-3 w-full resize-y bg-transparent font-serif text-2xl leading-snug text-fg italic outline-none"
              />
            ) : (
              <>
                <p className="mt-3 font-serif text-2xl leading-snug text-fg italic">{account.thesis}</p>
                <button type="button" className="mt-3 min-h-11 text-sm text-brass" onClick={() => openPremium()}>
                  Editar la tesis es Premium
                </button>
              </>
            )}
          </label>
          <p className="mt-4 max-w-xl text-sm text-muted">
            <span className="text-fg">Decisión. </span>
            {account.objective}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3 lg:col-span-5">
          <Stat label="Presión" value={pressure} hint={pressureWord(pressure)} accent />
          <Stat label="Presencia" value={presence} hint="de 100" />
          <Stat label="En el informe" value={inReport} hint={inReport === 1 ? "señal" : "señales"} />
          <Stat label="Abiertas" value={open} hint={open === 1 ? "acción" : "acciones"} />
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="flex items-end justify-between gap-3">
            <h3 className="font-serif text-2xl">Movimientos que importan</h3>
            <Button type="button" onClick={() => setView("senales")}>
              Ver señales
            </Button>
          </div>
          <ul className="stagger mt-4 divide-y divide-line border-y border-line">
            {moves.length === 0 ? (
              <li className="py-6 text-sm text-muted">Todavía no hay señales vivas. Cargá la primera en Señales.</li>
            ) : (
              moves.map((signal) => (
                <li key={signal.id} className="py-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-xs tracking-widest text-muted uppercase">
                      {laneLabel(signal.lane)} · {competitorName(account, signal.competitorId)} · {formatDay(signal.date)}
                    </p>
                    {signal.status === "informe" ? (
                      <span className="text-xs tracking-widest text-sun uppercase">En el informe</span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-base text-fg">{signal.title}</p>
                </li>
              ))
            )}
          </ul>
        </div>
        <div className="lg:col-span-5">
          <h3 className="font-serif text-2xl">Amenaza</h3>
          <p className="mt-1 text-sm text-muted">1 es ruido. 5 está cambiando la decisión del mes.</p>
          {bars.length > 0 ? (
            <HorizontalBars data={bars} valueKey="Amenaza" max={5} />
          ) : (
            <p className="mt-4 text-sm text-muted">Sin competidores cargados.</p>
          )}
        </div>
      </section>

      <section>
        <div className="flex items-end justify-between gap-3">
          <h3 className="font-serif text-2xl">Plan de 30 días</h3>
          <p className="text-sm text-muted">{premium ? "Tocá el estado para avanzarlo." : "Marcar el plan es Premium."}</p>
        </div>
        <ul className="stagger mt-4 grid gap-3">
          {account.actions.map((action) => (
            <li key={action.id} className="border border-line bg-surface px-4 py-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className={action.status === "hecha" ? "text-muted line-through" : "text-fg"}>{action.title}</p>
                  <p className="mt-1 text-sm text-muted">{action.why}</p>
                  <p className="mt-2 text-xs tracking-widest text-faint uppercase">
                    {action.owner} · {action.horizon === "7d" ? "7 días" : "30 días"}
                  </p>
                </div>
                <Button type="button" onClick={() => cycleAction(account.id, action.id)} className="shrink-0">
                  {action.status === "abierta" ? "Abierta" : action.status === "en-curso" ? "En curso" : "Hecha"}
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
