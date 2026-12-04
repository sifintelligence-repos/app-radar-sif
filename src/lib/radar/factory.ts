import { monthLabel, plusDaysLabel, todayISO } from "@/lib/radar/copy";
import type { Account, Competitor, Heat } from "@/lib/radar/types";

function uid(): string {
  return crypto.randomUUID();
}

function presence(): Account["presence"] {
  return [
    { id: uid(), label: "Sitio", score: 50, note: "Qué se entiende en el primer pantallazo, y qué tan rápido." },
    { id: uid(), label: "Redes", score: 50, note: "Si la oferta aparece o solo la estética." },
    { id: uid(), label: "Oferta", score: 50, note: "Se sabe qué venden, a quién y por qué ahora." },
    { id: uid(), label: "Prueba social", score: 50, note: "Reseñas, casos o prensa. Importa la recencia." },
    { id: uid(), label: "Camino al cierre", score: 50, note: "El próximo paso está al lado de la oferta." },
  ];
}

function actions(): Account["actions"] {
  return [
    {
      id: uid(),
      title: "Nombrar el movimiento que más duele y decidir si se responde este mes",
      why: "Sin esa frase, el informe describe y no decide.",
      owner: "Dueño",
      horizon: "7d",
      status: "abierta",
    },
    {
      id: uid(),
      title: "Relevar el ancla pública de cada competidor cargado",
      why: "Precio, carta o promesa visible. Sin estimación.",
      owner: "Mesa SIF",
      horizon: "7d",
      status: "abierta",
    },
    {
      id: uid(),
      title: "Mirar el primer pantallazo cinco segundos y anotar qué se entiende",
      why: "La presencia se corrige desde esa frase, no desde un rediseño.",
      owner: "Marketing",
      horizon: "30d",
      status: "abierta",
    },
    {
      id: uid(),
      title: "Elegir una acción comercial de siete días y ponerle dueño",
      why: "El retainer se renueva si el mes cierra con un movimiento, no con una carpeta.",
      owner: "Comercial",
      horizon: "7d",
      status: "abierta",
    },
  ];
}

export function buildAccount(input: {
  name: string;
  sector: string;
  city: string;
  objective: string;
  competitorNames: string[];
  tier: Account["tier"];
}): Account {
  const names = input.competitorNames.map((n) => n.trim()).filter(Boolean);
  const used = names.length > 0 ? names : ["Competidor principal"];
  const competitors: Competitor[] = used.slice(0, 6).map((name, index) => ({
    id: uid(),
    name,
    offer: "Oferta pública por relevar.",
    position: index === 0 ? "par" : "premium",
    threat: (index === 0 ? 4 : 3) as Heat,
    channel: "Fuente abierta por anotar",
    note: "Completar con lo que se ve, no con lo que se supone.",
  }));

  const first = competitors[0];
  const second = competitors[1];

  const accountId = uid();
  const code = `RAD-${accountId.slice(0, 4).toUpperCase()}`;

  return {
    id: accountId,
    code,
    name: input.name.trim(),
    sector: input.sector,
    city: input.city.trim() || "Sin ciudad",
    period: monthLabel(),
    nextBriefing: plusDaysLabel(14),
    objective:
      input.objective.trim() ||
      "Definir qué movimiento de la competencia merece una respuesta este mes.",
    thesis:
      "La línea base está abierta. La tesis se escribe cuando el ancla pública del primer competidor esté anotada: qué cambió, a quién le pega y qué se decide en los próximos 30 días.",
    tier: input.tier,
    analyst: "Mesa de inteligencia · SIF",
    example: false,
    competitors,
    signals: [
      {
        id: uid(),
        competitorId: first?.id ?? null,
        lane: "precio",
        title: first ? `Relevar el ancla pública de ${first.name}` : "Relevar el ancla pública",
        detail: "Anotar precio, carta o promesa tal como está publicada. Sin redondear a favor del relato.",
        source: "Fuente abierta por cargar",
        date: todayISO(),
        heat: 4,
        status: "nueva",
        pinned: true,
      },
      {
        id: uid(),
        competitorId: second?.id ?? first?.id ?? null,
        lane: "producto",
        title: "Anotar el lanzamiento o el menú que está más visible",
        detail: "Qué nombraron esta semana que el cliente todavía no nombra.",
        source: "Sitio o red pública",
        date: todayISO(),
        heat: 3,
        status: "nueva",
        pinned: false,
      },
      {
        id: uid(),
        competitorId: null,
        lane: "digital",
        title: "Leer el primer pantallazo del cliente y el del rival más ruidoso",
        detail: "Cinco segundos. Qué se entiende y qué camino al cierre aparece.",
        source: "Observación directa",
        date: todayISO(),
        heat: 3,
        status: "nueva",
        pinned: false,
      },
    ],
    presence: presence(),
    actions: actions(),
  };
}
