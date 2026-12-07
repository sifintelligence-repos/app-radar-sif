import { Button, Kicker } from "@/components/radar/bits";
import { TIERS, ars, laneLabel, positionLabel, pressureWord } from "@/lib/radar/copy";
import { competitorName, presenceScore, pressureIndex } from "@/lib/radar/metrics";
import { useRadar } from "@/lib/radar/store";
import type { Account } from "@/lib/radar/types";

export function Report({ account }: { account: Account }) {
  const pressure = pressureIndex(account);
  const presence = presenceScore(account);
  const tier = TIERS[account.tier];
  const premiumOn = useRadar((s) => s.premium);
  const staff = useRadar((s) => s.staff);
  const premium = premiumOn || staff;
  const openPremium = useRadar((s) => s.openPremium);
  const included = account.signals
    .filter((signal) => signal.status === "informe")
    .sort((a, b) => b.heat - a.heat || b.date.localeCompare(a.date));
  const pinnedOnly = account.signals.filter((signal) => signal.pinned && signal.status !== "informe" && signal.status !== "descartada");

  return (
    <div className="enter flex flex-col gap-4">
      <div className="no-print flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-xl text-sm text-muted">
          Esto es lo que se entrega. En la reunión se lee la tesis en voz alta. Después se imprime o se manda en PDF.
        </p>
        <Button
          type="button"
          tone="brass"
          onClick={() => {
            if (!premium) {
              openPremium();
              return;
            }
            window.print();
          }}
        >
          {premium ? "Imprimir informe" : "Imprimir · Premium"}
        </Button>
      </div>

      <article className="print-sheet bg-paper text-paper-ink">
        <header className="flex flex-col gap-4 border-b border-paper-line px-5 py-6 sm:flex-row sm:items-start sm:justify-between sm:px-10 sm:py-8">
          <div>
            <Kicker className="text-brass-deep">SIF · Informe de inteligencia</Kicker>
            <h2 className="mt-3 font-serif text-4xl sm:text-5xl">{account.name}</h2>
            <p className="mt-2 text-sm text-paper-muted">
              {account.period} · {account.city} · {account.code}
            </p>
          </div>
          <p className="text-xs tracking-widest text-paper-muted uppercase">
            Confidencial
            <br />
            Cliente
          </p>
        </header>

        <div className="grid gap-8 px-5 py-6 sm:px-10 sm:py-8">
          <section>
            <p className="text-xs tracking-widest text-paper-muted uppercase">Tesis del mes</p>
            <p className="mt-3 font-serif text-2xl leading-snug italic">{account.thesis}</p>
            <p className="mt-4 text-sm text-paper-muted">
              <span className="text-paper-ink">Decisión que ordena el mes. </span>
              {account.objective}
            </p>
          </section>

          <section className="grid grid-cols-2 gap-4 border-y border-paper-line py-5 sm:grid-cols-3">
            <div>
              <p className="text-xs tracking-widest text-paper-muted uppercase">Presión</p>
              <p className="mt-1 font-serif text-4xl text-brass-deep tabular-nums">{pressure}</p>
              <p className="text-sm text-paper-muted">{pressureWord(pressure)}</p>
            </div>
            <div>
              <p className="text-xs tracking-widest text-paper-muted uppercase">Presencia</p>
              <p className="mt-1 font-serif text-4xl tabular-nums">{presence}</p>
              <p className="text-sm text-paper-muted">de 100</p>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <p className="text-xs tracking-widest text-paper-muted uppercase">Retainer</p>
              <p className="mt-1 font-serif text-4xl">{tier.name}</p>
              <p className="text-sm text-paper-muted">{ars(tier.price)} / mes</p>
            </div>
          </section>

          <section className="break-inside-avoid">
            <h3 className="font-serif text-2xl">Movimientos incorporados</h3>
            {included.length === 0 ? (
              <p className="mt-3 text-sm text-paper-muted">
                Ninguna señal está marcada para el informe. Desde Señales, pasá al informe las que cambian la decisión.
              </p>
            ) : (
              <ol className="mt-4 flex flex-col gap-4">
                {included.map((signal, index) => (
                  <li key={signal.id} className="grid grid-cols-[2rem_1fr] gap-3">
                    <span className="font-serif text-xl text-brass-deep tabular-nums">{index + 1}</span>
                    <div>
                      <p className="text-xs tracking-widest text-paper-muted uppercase">
                        {laneLabel(signal.lane)} · {competitorName(account, signal.competitorId)}
                      </p>
                      <p className="mt-1 text-base">{signal.title}</p>
                      <p className="mt-1 text-sm text-paper-muted">{signal.detail}</p>
                      <p className="mt-1 text-xs tracking-widest text-paper-muted uppercase">{signal.source}</p>
                    </div>
                  </li>
                ))}
              </ol>
            )}
            {pinnedOnly.length > 0 ? (
              <p className="mt-4 text-sm text-paper-muted">
                En seguimiento, todavía fuera del informe: {pinnedOnly.map((signal) => signal.title).join(" · ")}
              </p>
            ) : null}
          </section>

          <section className="break-inside-avoid">
            <h3 className="font-serif text-2xl">Vigilancia</h3>
            <ul className="mt-4 divide-y divide-paper-line border-y border-paper-line">
              {account.competitors.map((competitor) => (
                <li key={competitor.id} className="grid gap-1 py-3 sm:grid-cols-[1fr_8rem]">
                  <div>
                    <p className="text-base">{competitor.name}</p>
                    <p className="text-sm text-paper-muted">
                      {positionLabel(competitor.position)} · {competitor.offer}
                    </p>
                  </div>
                  <p className="text-sm text-paper-muted sm:text-right">Amenaza {competitor.threat}/5</p>
                </li>
              ))}
            </ul>
          </section>

          <section className="break-inside-avoid">
            <h3 className="font-serif text-2xl">Plan recomendado</h3>
            <ul className="mt-4 flex flex-col gap-3">
              {account.actions.map((action) => (
                <li key={action.id}>
                  <p className="text-base">{action.title}</p>
                  <p className="text-sm text-paper-muted">
                    {action.owner} · {action.horizon === "7d" ? "7 días" : "30 días"}
                    {action.status === "hecha" ? " · hecha" : action.status === "en-curso" ? " · en curso" : ""}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <footer className="border-t border-paper-line pt-4 text-sm text-paper-muted">
            <p>
              Método: fuentes abiertas únicamente. Preparado por {account.analyst}. Próximo briefing {account.nextBriefing}.
            </p>
            <p className="mt-2">
              No es auditoría ni asesoramiento legal, contable o financiero regulado. El retainer {tier.name} cubre la vigilancia de este alcance, no una investigación sin límite.
            </p>
          </footer>
        </div>
      </article>
    </div>
  );
}
