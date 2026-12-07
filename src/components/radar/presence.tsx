import { Kicker, Meter } from "@/components/radar/bits";
import { HorizontalBars } from "@/components/radar/chart";
import { presenceScore } from "@/lib/radar/metrics";
import { useRadar } from "@/lib/radar/store";
import type { Account } from "@/lib/radar/types";

export function Presence({ account }: { account: Account }) {
  const setPresence = useRadar((s) => s.setPresence);
  const premiumOn = useRadar((s) => s.premium);
  const staff = useRadar((s) => s.staff);
  const premium = premiumOn || staff;
  const openPremium = useRadar((s) => s.openPremium);
  const score = presenceScore(account);
  const bars = account.presence.map((dim) => ({ name: dim.label, value: dim.score }));

  return (
    <div className="enter flex flex-col gap-8">
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Kicker>Lectura pública</Kicker>
          <h2 className="mt-2 font-serif text-4xl">Presencia digital</h2>
          <p className="mt-3 max-w-md text-sm text-muted">
            Cinco miradas, de 0 a 100. No es un ranking de Google. Es qué tan lista está la cuenta para la pelea que muestra el radar.
          </p>
          <p className="mt-6 font-serif text-7xl leading-none text-sky tabular-nums">{score}</p>
          <p className="mt-2 text-sm text-muted">Promedio de la lectura</p>
          {premium ? null : (
            <button type="button" className="mt-4 min-h-11 text-sm text-brass" onClick={() => openPremium()}>
              Ajustar los puntajes es Premium
            </button>
          )}
        </div>
        <div className="lg:col-span-7">
          <HorizontalBars data={bars} valueKey="Puntaje" max={100} />
        </div>
      </div>

      <ul className="stagger flex flex-col gap-4">
        {account.presence.map((dim) => (
          <li key={dim.id} className="border border-line bg-surface px-4 py-4">
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="font-serif text-2xl">{dim.label}</h3>
              <p className="font-serif text-3xl text-sky tabular-nums">{dim.score}</p>
            </div>
            <Meter value={dim.score} />
            {premium ? (
              <>
                <label className="mt-4 block">
                  <span className="text-xs tracking-widest text-muted uppercase">Puntaje</span>
                  <input
                    className="mt-2 w-full"
                    type="range"
                    min={0}
                    max={100}
                    value={dim.score}
                    onChange={(event) => setPresence(account.id, dim.id, Number(event.target.value))}
                  />
                </label>
                <label className="mt-3 block">
                  <span className="text-xs tracking-widest text-muted uppercase">Nota</span>
                  <textarea
                    className="mt-2 min-h-11 w-full resize-y border border-line bg-bg px-3 py-3 text-sm text-fg outline-none"
                    rows={2}
                    value={dim.note}
                    onChange={(event) => setPresence(account.id, dim.id, dim.score, event.target.value)}
                  />
                </label>
              </>
            ) : (
              <p className="mt-3 text-sm text-muted">{dim.note}</p>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
