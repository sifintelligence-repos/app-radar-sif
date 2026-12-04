import { Button, Kicker } from "@/components/radar/bits";
import { PREMIUM_FEATURES, PREMIUM_PRICE, PRO_FEATURES, PRO_PRICE, ars } from "@/lib/radar/copy";
import { useRadar } from "@/lib/radar/store";

export function PremiumSheet() {
  const open = useRadar((s) => s.premiumOpen);
  const premium = useRadar((s) => s.premium);
  const pro = useRadar((s) => s.pro);
  const closePremium = useRadar((s) => s.closePremium);
  const setPremium = useRadar((s) => s.setPremium);
  const setPro = useRadar((s) => s.setPro);
  if (!open) return null;

  return (
    <div className="sheet-veil no-print fixed inset-0 z-40 flex items-end justify-center bg-ink/80 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="premium-title">
      <div className="sheet-panel max-h-[90vh] w-full max-w-3xl overflow-y-auto border border-brass bg-bg px-5 py-5 text-fg">
        <Kicker>Por mes</Kicker>
        <h2 id="premium-title" className="mt-2 font-serif text-4xl">
          Planes
        </h2>
        <p className="mt-2 max-w-xl text-sm text-muted">
          Sin plan se lee el ejemplo. Premium abre la sala. Plan Pro suma el hilo con los analistas.
        </p>
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          <section className="border border-line px-4 py-4">
            <p className="text-xs tracking-widest text-muted uppercase">Premium</p>
            <p className="mt-2 font-serif text-3xl text-sky tabular-nums">{ars(PREMIUM_PRICE)}</p>
            <ul className="mt-4 flex flex-col gap-3">
              {PREMIUM_FEATURES.map((feature) => (
                <li key={feature.title}>
                  <p className="text-sm text-fg">{feature.title}</p>
                  <p className="text-sm text-muted">{feature.detail}</p>
                </li>
              ))}
            </ul>
            <Button
              type="button"
              tone={premium && !pro ? "ghost" : "brass"}
              className="mt-4"
              disabled={pro}
              onClick={() => setPremium(!premium)}
            >
              {pro ? "Incluido en Plan Pro" : premium ? "Cerrar Premium" : `Activar Premium · ${ars(PREMIUM_PRICE)}`}
            </Button>
          </section>
          <section className="border border-brass px-4 py-4">
            <p className="text-xs tracking-widest text-sun uppercase">Plan Pro</p>
            <p className="mt-2 font-serif text-3xl text-sun tabular-nums">{ars(PRO_PRICE)}</p>
            <ul className="mt-4 flex flex-col gap-3">
              {PRO_FEATURES.map((feature) => (
                <li key={feature.title}>
                  <p className="text-sm text-fg">{feature.title}</p>
                  <p className="text-sm text-muted">{feature.detail}</p>
                </li>
              ))}
            </ul>
            <Button type="button" tone="brass" className="mt-4" onClick={() => setPro(!pro)}>
              {pro ? "Cerrar Plan Pro" : `Activar Plan Pro · ${ars(PRO_PRICE)}`}
            </Button>
          </section>
        </div>
        <p className="mt-4 text-sm text-muted">
          El cobro lo registrás vos. Acá se abre o se cierra el mes en esta sala. No se descuenta de una tarjeta.
        </p>
        <Button type="button" className="mt-3" onClick={() => closePremium()}>
          Volver
        </Button>
      </div>
    </div>
  );
}
