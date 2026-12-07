import { useEffect, useState } from "react";
import { Button, Kicker } from "@/components/radar/bits";
import { PREMIUM_PRICE, PRO_PRICE, ars } from "@/lib/radar/copy";
import { confirmPlan, notifyPayment, savePay } from "@/lib/radar/sync-api";
import { useRadar } from "@/lib/radar/store";
import type { Account } from "@/lib/radar/types";

export function Cobro({ account }: { account: Account }) {
  const staff = useRadar((s) => s.access[account.id] === "owner");
  const code = useRadar((s) => s.codes[account.id]);
  const pay = useRadar((s) => s.pay);
  const pending = useRadar((s) => s.pendingPlan[account.id]);
  const setState = useRadar.setState;
  const [alias, setAlias] = useState(pay.alias);
  const [mpPremium, setMpPremium] = useState(pay.mpPremium);
  const [mpPro, setMpPro] = useState(pay.mpPro);
  const [note, setNote] = useState("");

  useEffect(() => {
    setAlias(pay.alias);
    setMpPremium(pay.mpPremium);
    setMpPro(pay.mpPro);
  }, [pay.alias, pay.mpPremium, pay.mpPro]);

  async function save() {
    try {
      const saved = await savePay({ data: { alias, mpPremium, mpPro } });
      setState({ pay: saved });
      setNote("Quedó guardado. El cliente ve estos datos en su sala.");
    } catch (error) {
      setNote(error instanceof Error ? error.message : "No se pudo guardar.");
    }
  }

  async function avisame(plan: "premium" | "pro") {
    await notifyPayment({ data: { id: account.id, plan } });
    setState((state) => ({
      pendingPlan: { ...state.pendingPlan, [account.id]: plan },
    }));
    setNote("El aviso quedó en Mesa. La firma lo confirma cuando ve el pago.");
  }

  async function confirmar(plan: "free" | "premium" | "pro") {
    await confirmPlan({ data: { id: account.id, plan } });
    setState((state) => {
      const pendingPlan = { ...state.pendingPlan };
      delete pendingPlan[account.id];
      return {
        accounts: state.accounts.map((item) => (item.id === account.id ? { ...item, plan } : item)),
        pendingPlan,
        premium: state.activeId === account.id ? plan !== "free" : state.premium,
        pro: state.activeId === account.id ? plan === "pro" : state.pro,
      };
    });
  }

  return (
    <section className="border border-sky bg-surface px-4 py-5 sm:px-6">
      <Kicker>Cobro y mensajes</Kicker>
      <h3 className="mt-2 font-serif text-3xl">La misma sala, en los dos lados</h3>
      <p className="mt-2 max-w-xl text-sm text-muted">
        Los datos y Mesa se guardan para esta cuenta. El cliente entra con el código. El pago se hace por transferencia o por el link, y la mesa lo confirma.
      </p>
      {staff && code ? (
        <p className="mt-4 text-sm text-fg">
          Código de la sala: <span className="text-sun">{code}</span>
        </p>
      ) : null}
      <p className="mt-2 text-sm text-muted">
        Plan de esta cuenta: {account.plan === "pro" ? "Plan Pro" : account.plan === "premium" ? "Premium" : "Sin plan"}
        {pending ? ` · pago avisado (${pending === "pro" ? "Plan Pro" : "Premium"})` : ""}
      </p>
      {staff ? (
        <div className="mt-4 grid gap-3">
          <label className="block text-sm">
            <span className="text-xs tracking-widest text-muted uppercase">Alias</span>
            <input className="mt-2 min-h-11 w-full border border-line bg-bg px-3" value={alias} onChange={(event) => setAlias(event.target.value)} placeholder="sif.radar" />
          </label>
          <label className="block text-sm">
            <span className="text-xs tracking-widest text-muted uppercase">Link Premium · {ars(PREMIUM_PRICE)}</span>
            <input className="mt-2 min-h-11 w-full border border-line bg-bg px-3" value={mpPremium} onChange={(event) => setMpPremium(event.target.value)} placeholder="https://mpago.la/..." />
          </label>
          <label className="block text-sm">
            <span className="text-xs tracking-widest text-muted uppercase">Link Plan Pro · {ars(PRO_PRICE)}</span>
            <input className="mt-2 min-h-11 w-full border border-line bg-bg px-3" value={mpPro} onChange={(event) => setMpPro(event.target.value)} placeholder="https://mpago.la/..." />
          </label>
          <div className="flex flex-wrap gap-2">
            <Button type="button" tone="brass" onClick={() => void save()}>
              Guardar cobro
            </Button>
            {pending ? (
              <Button type="button" onClick={() => void confirmar(pending)}>
                Confirmar pago
              </Button>
            ) : null}
          </div>
        </div>
      ) : (
        <div className="mt-4 flex flex-col gap-3">
          {pay.alias ? <p className="text-sm text-fg">Transferencia: {pay.alias}</p> : <p className="text-sm text-muted">La mesa todavía no cargó el alias.</p>}
          <div className="flex flex-wrap gap-2">
            {pay.mpPremium ? (
              <a className="inline-flex min-h-11 items-center border border-line px-3 text-sm text-fg" href={pay.mpPremium} target="_blank" rel="noreferrer">
                Pagar Premium
              </a>
            ) : null}
            {pay.mpPro ? (
              <a className="inline-flex min-h-11 items-center border border-sun px-3 text-sm text-sun" href={pay.mpPro} target="_blank" rel="noreferrer">
                Pagar Plan Pro
              </a>
            ) : null}
            <Button type="button" onClick={() => void avisame("premium")}>
              Ya pagué Premium
            </Button>
            <Button type="button" tone="brass" onClick={() => void avisame("pro")}>
              Ya pagué Plan Pro
            </Button>
          </div>
        </div>
      )}
      {note ? <p className="mt-3 text-sm text-muted">{note}</p> : null}
    </section>
  );
}
