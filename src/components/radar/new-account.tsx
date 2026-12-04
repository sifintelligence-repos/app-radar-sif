import { useState } from "react";
import { Button, Field, Kicker, controlClass } from "@/components/radar/bits";
import { SECTORS, TIERS } from "@/lib/radar/copy";
import { useRadar } from "@/lib/radar/store";
import type { Tier } from "@/lib/radar/types";

export function NewAccount({ onClose }: { onClose: () => void }) {
  const createAccount = useRadar((s) => s.createAccount);
  const [name, setName] = useState("");
  const [sector, setSector] = useState<(typeof SECTORS)[number]>(SECTORS[0]);
  const [city, setCity] = useState("");
  const [objective, setObjective] = useState("");
  const [competitors, setCompetitors] = useState(["", "", ""]);
  const [tier, setTier] = useState<Tier>("sala");

  return (
    <form
      className="enter mx-auto flex max-w-2xl flex-col gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        if (name.trim().length < 2) return;
        createAccount({
          name,
          sector,
          city,
          objective,
          competitorNames: competitors,
          tier,
        });
        onClose();
      }}
    >
      <div>
        <Kicker>Nueva cuenta</Kicker>
        <h2 className="mt-2 font-serif text-4xl">Abrir una sala</h2>
        <p className="mt-2 text-sm text-muted">
          Quince minutos de reunión alcanzan. Los huecos se completan en la semana y el diagnóstico ya tiene forma de entregable.
        </p>
      </div>
      <Field label="Cuenta">
        <input className={controlClass} value={name} onChange={(event) => setName(event.target.value)} required placeholder="Nombre comercial" />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Rubro">
          <select className={controlClass} value={sector} onChange={(event) => setSector(event.target.value as (typeof SECTORS)[number])}>
            {SECTORS.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </Field>
        <Field label="Ciudad">
          <input className={controlClass} value={city} onChange={(event) => setCity(event.target.value)} placeholder="Córdoba" />
        </Field>
      </div>
      <Field label="Qué tienen que decidir este mes">
        <textarea className={controlClass} rows={3} value={objective} onChange={(event) => setObjective(event.target.value)} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-3">
        {competitors.map((value, index) => (
          <Field key={index} label={`Competidor ${index + 1}`}>
            <input
              className={controlClass}
              value={value}
              onChange={(event) => {
                const next = [...competitors];
                next[index] = event.target.value;
                setCompetitors(next);
              }}
            />
          </Field>
        ))}
      </div>
      <fieldset>
        <legend className="text-xs font-medium tracking-widest text-muted uppercase">Alcance de arranque</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          {(Object.keys(TIERS) as Tier[]).map((id) => (
            <label key={id} className={tier === id ? "border border-brass px-3 py-3" : "border border-line px-3 py-3"}>
              <input className="sr-only" type="radio" name="tier" checked={tier === id} onChange={() => setTier(id)} />
              <span className="block text-sm text-fg">{TIERS[id].name}</span>
              <span className="text-xs text-muted">por mes</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" tone="brass">
          Abrir sala
        </Button>
        <Button type="button" onClick={onClose}>
          Volver
        </Button>
      </div>
    </form>
  );
}
