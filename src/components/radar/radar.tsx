import { useState } from "react";
import { Button, Field, HeatMarks, Kicker, controlClass } from "@/components/radar/bits";
import { POSITIONS, asHeat, positionLabel } from "@/lib/radar/copy";
import { blankCompetitor, useRadar } from "@/lib/radar/store";
import type { Account, Competitor, Heat, Position } from "@/lib/radar/types";

export function Radar({ account }: { account: Account }) {
  const addCompetitor = useRadar((s) => s.addCompetitor);
  const updateCompetitor = useRadar((s) => s.updateCompetitor);
  const removeCompetitor = useRadar((s) => s.removeCompetitor);
  const premiumOn = useRadar((s) => s.premium);
  const staff = useRadar((s) => s.staff);
  const premium = premiumOn || staff;
  const openPremium = useRadar((s) => s.openPremium);
  const [draft, setDraft] = useState<Competitor | null>(null);
  const [editing, setEditing] = useState<string | null>(null);

  function saveNew() {
    if (!draft || draft.name.trim().length < 2) return;
    addCompetitor(account.id, { ...draft, name: draft.name.trim() });
    setDraft(null);
  }

  return (
    <div className="enter flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Kicker>Set competitivo</Kicker>
          <h2 className="mt-2 font-serif text-4xl">A quién se mira</h2>
          <p className="mt-2 max-w-xl text-sm text-muted">
            Solo lo que está publicado. La amenaza es qué tanto ese jugador puede cambiar la decisión de este mes.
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
            setEditing(null);
            setDraft(blankCompetitor());
          }}
        >
          Sumar competidor
        </Button>
      </div>

      {draft ? (
        <CompetitorForm
          value={draft}
          onChange={setDraft}
          onCancel={() => setDraft(null)}
          onSave={saveNew}
          saveLabel="Agregar a la sala"
        />
      ) : null}

      <ul className="stagger flex flex-col gap-3">
        {account.competitors.map((competitor) =>
          editing === competitor.id ? (
            <li key={competitor.id}>
              <CompetitorForm
                value={competitor}
                onChange={(next) => updateCompetitor(account.id, competitor.id, next)}
                onCancel={() => setEditing(null)}
                onSave={() => setEditing(null)}
                saveLabel="Listo"
                onRemove={() => {
                  removeCompetitor(account.id, competitor.id);
                  setEditing(null);
                }}
              />
            </li>
          ) : (
            <li key={competitor.id} className="border border-line bg-surface px-4 py-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="font-serif text-2xl">{competitor.name}</h3>
                    <HeatMarks value={competitor.threat} />
                  </div>
                  <p className="mt-1 text-xs tracking-widest text-muted uppercase">
                    {positionLabel(competitor.position)} · {competitor.channel || "Canal sin anotar"}
                  </p>
                  <p className="mt-3 text-sm text-fg">{competitor.offer}</p>
                  <p className="mt-2 text-sm text-muted">{competitor.note}</p>
                </div>
                <Button
                  type="button"
                  onClick={() => {
                    if (!premium) {
                      openPremium();
                      return;
                    }
                    setEditing(competitor.id);
                  }}
                >
                  {premium ? "Editar" : "Editar · Premium"}
                </Button>
              </div>
            </li>
          ),
        )}
      </ul>
    </div>
  );
}

function CompetitorForm({
  value,
  onChange,
  onSave,
  onCancel,
  onRemove,
  saveLabel,
}: {
  value: Competitor;
  onChange: (next: Competitor) => void;
  onSave: () => void;
  onCancel: () => void;
  onRemove?: () => void;
  saveLabel: string;
}) {
  return (
    <form
      className="grid gap-4 border border-brass bg-raised p-4"
      onSubmit={(event) => {
        event.preventDefault();
        onSave();
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nombre">
          <input
            className={controlClass}
            value={value.name}
            onChange={(event) => onChange({ ...value, name: event.target.value })}
            required
          />
        </Field>
        <Field label="Dónde se lo ve">
          <input
            className={controlClass}
            value={value.channel}
            onChange={(event) => onChange({ ...value, channel: event.target.value })}
          />
        </Field>
      </div>
      <Field label="Oferta pública">
        <input
          className={controlClass}
          value={value.offer}
          onChange={(event) => onChange({ ...value, offer: event.target.value })}
        />
      </Field>
      <Field label="Nota de la mesa">
        <textarea
          className={controlClass}
          rows={3}
          value={value.note}
          onChange={(event) => onChange({ ...value, note: event.target.value })}
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Posición">
          <select
            className={controlClass}
            value={value.position}
            onChange={(event) => onChange({ ...value, position: event.target.value as Position })}
          >
            {POSITIONS.map((position) => (
              <option key={position.id} value={position.id}>
                {position.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Amenaza">
          <div className="flex gap-2">
            {([1, 2, 3, 4, 5] as Heat[]).map((n) => (
              <button
                key={n}
                type="button"
                aria-label={`Amenaza ${n}`}
                onClick={() => onChange({ ...value, threat: asHeat(n) })}
                className={
                  n <= value.threat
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
          {saveLabel}
        </Button>
        <Button type="button" onClick={onCancel}>
          Cerrar
        </Button>
        {onRemove ? (
          <Button type="button" onClick={onRemove}>
            Quitar
          </Button>
        ) : null}
      </div>
    </form>
  );
}
