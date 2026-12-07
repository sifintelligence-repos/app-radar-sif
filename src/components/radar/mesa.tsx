import { useState } from "react";
import { Button, Kicker, controlClass } from "@/components/radar/bits";
import { PRO_PRICE, ars, formatDay } from "@/lib/radar/copy";
import { deskOf } from "@/lib/radar/desk";
import { useRadar } from "@/lib/radar/store";
import type { Account } from "@/lib/radar/types";

export function Mesa({ account }: { account: Account }) {
  const proOn = useRadar((s) => s.pro);
  const staff = useRadar((s) => s.staff);
  const pro = proOn || staff;
  const openPremium = useRadar((s) => s.openPremium);
  const sendToDesk = useRadar((s) => s.sendToDesk);
  const replyAsDesk = useRadar((s) => s.replyAsDesk);
  const [ask, setAsk] = useState("");
  const [reply, setReply] = useState("");
  const [asDesk, setAsDesk] = useState(false);
  const notes = deskOf(account);

  return (
    <div className="enter flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Kicker>Plan Pro · {ars(PRO_PRICE)} por mes</Kicker>
          <h2 className="mt-2 font-serif text-4xl">Mesa de analistas</h2>
          <p className="mt-2 max-w-xl text-sm text-muted">
            Escribís qué querés que miren. El equipo responde en esta sala, con fuentes abiertas. No es un chat aparte.
          </p>
        </div>
        {pro ? null : (
          <Button type="button" tone="brass" onClick={() => openPremium()}>
            Activar Plan Pro
          </Button>
        )}
      </div>

      <ul className="stagger flex flex-col gap-3">
        {notes.length === 0 ? (
          <li className="border border-line px-4 py-6 text-sm text-muted">Todavía no hay pedidos en esta cuenta.</li>
        ) : (
          notes.map((note) => (
            <li
              key={note.id}
              className={note.from === "mesa" ? "border border-sky bg-surface px-4 py-4" : "border border-line px-4 py-4"}
            >
              <p className="text-xs tracking-widest text-muted uppercase">
                {note.from === "mesa" ? "Mesa SIF" : "Cliente"} · {formatDay(note.date)}
              </p>
              <p className="mt-2 text-base text-fg">{note.text}</p>
            </li>
          ))
        )}
      </ul>

      {pro ? (
        <form
          className="border border-line bg-surface px-4 py-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (asDesk) {
              replyAsDesk(account.id, reply);
              setReply("");
              return;
            }
            sendToDesk(account.id, ask);
            setAsk("");
          }}
        >
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className={asDesk ? "min-h-11 border border-line px-3 text-sm text-muted" : "min-h-11 border border-brass px-3 text-sm text-brass"}
              onClick={() => setAsDesk(false)}
            >
              Pedido del cliente
            </button>
            <button
              type="button"
              className={asDesk ? "min-h-11 border border-brass px-3 text-sm text-brass" : "min-h-11 border border-line px-3 text-sm text-muted"}
              onClick={() => setAsDesk(true)}
            >
              Responder como mesa
            </button>
          </div>
          <label className="mt-4 block">
            <span className="text-xs tracking-widest text-muted uppercase">
              {asDesk ? "Respuesta del equipo" : "Qué querés que miren"}
            </span>
            <textarea
              className={`${controlClass} mt-2`}
              rows={3}
              value={asDesk ? reply : ask}
              onChange={(event) => (asDesk ? setReply(event.target.value) : setAsk(event.target.value))}
              placeholder={asDesk ? "La lectura, con la fuente." : "Por ejemplo: el precio publicado de un competidor."}
            />
          </label>
          <Button type="submit" tone="brass" className="mt-3">
            {asDesk ? "Publicar respuesta" : "Enviar a la mesa"}
          </Button>
        </form>
      ) : (
        <div className="border border-brass bg-raised px-4 py-4">
          <p className="text-sm text-fg">Para pedirles algo a los analistas hace falta el Plan Pro.</p>
          <p className="mt-2 text-sm text-muted">
            Premium abre la sala. Plan Pro suma este hilo: escribís qué querés ver y la mesa lo trabaja.
          </p>
          <Button type="button" tone="brass" className="mt-3" onClick={() => openPremium()}>
            Ver Plan Pro · {ars(PRO_PRICE)}
          </Button>
        </div>
      )}
    </div>
  );
}
