import type { Account, Heat, Lane, Position, SignalStatus, Tier } from "@/lib/radar/types";
import { pressureIndex, presenceScore } from "@/lib/radar/metrics";

export const PREMIUM_PRICE = 49000;
export const PRO_PRICE = 96000;

export const PRO_FEATURES: { title: string; detail: string }[] = [
  { title: "Todo lo de Premium", detail: "Tesis, señales, competidores, plan, presencia, informe y cuentas." },
  { title: "Escribirle a la mesa", detail: "Un hilo por cuenta, con el equipo de analistas de SIF." },
  { title: "Pedir qué mirar", detail: "Un rival, un precio, un local o una señal. Ellos anotan el pedido." },
  { title: "La respuesta en la sala", detail: "No queda en un chat suelto. Vuelve al informe del mes." },
];

export const PREMIUM_FEATURES: { title: string; detail: string }[] = [
  { title: "Tesis editable", detail: "Se escribe y se corrige la decisión del mes." },
  { title: "Carga de señales", detail: "Se anota la fuente, la fecha y qué entra al informe." },
  { title: "Competidores", detail: "Se suman, se editan y se les pone amenaza." },
  { title: "Plan de 30 días", detail: "Se marca qué está abierto, en curso o hecho." },
  { title: "Presencia digital", detail: "Se mueve el puntaje y la nota de cada mirada." },
  { title: "Informe para entregar", detail: "Se imprime o se guarda para mandárselo al cliente." },
  { title: "Cuentas reales", detail: "Se abre la sala de un cliente, no solo los ejemplos." },
  { title: "Propuesta y WhatsApp", detail: "Se copia el texto de cierre y se manda." },
];

export const LANES: { id: Lane; label: string }[] = [
  { id: "precio", label: "Precio" },
  { id: "producto", label: "Producto" },
  { id: "talento", label: "Talento" },
  { id: "prensa", label: "Prensa" },
  { id: "digital", label: "Digital" },
  { id: "marco", label: "Marco" },
];

export const POSITIONS: { id: Position; label: string }[] = [
  { id: "premium", label: "Premium" },
  { id: "par", label: "En paridad" },
  { id: "descuento", label: "Por precio" },
];

export const TIERS: Record<
  Tier,
  { name: string; price: number; hours: string; line: string; includes: string[] }
> = {
  vigilancia: {
    name: "Vigilancia",
    price: 220000,
    hours: "cerca de 5 h de mesa",
    line: "Para no enterarse tarde.",
    includes: [
      "Hasta 3 competidores en vigilancia",
      "Señales de fuentes abiertas, ya clasificadas",
      "Un informe mensual de una página",
      "Índice de presión y lectura corta",
    ],
  },
  sala: {
    name: "Sala",
    price: 380000,
    hours: "cerca de 8 h de mesa",
    line: "Por dónde entra la mayoría de las cuentas.",
    includes: [
      "Hasta 6 competidores",
      "Tesis del mes escrita para decidir",
      "Lectura de presencia digital",
      "Plan de 30 días con dueño",
      "Briefing de cierre de mes",
    ],
  },
  comando: {
    name: "Comando",
    price: 560000,
    hours: "cerca de 14 h de mesa",
    line: "Cuando la dirección quiere la sala en la reunión, no solo el PDF.",
    includes: [
      "Set competitivo amplio",
      "Todo lo de Sala",
      "Una pieza de profundidad en el mes",
      "Dos puntos de contacto",
      "Prioridades listas para el equipo comercial",
    ],
  },
};

export const SECTORS = [
  "Comercio y retail",
  "Servicios profesionales",
  "Logística y operaciones",
  "Gastronomía",
  "Industria",
  "Educación",
] as const;

export function ars(n: number): string {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(n);
}

export function laneLabel(id: Lane): string {
  return LANES.find((l) => l.id === id)?.label ?? id;
}

export function positionLabel(id: Position): string {
  return POSITIONS.find((p) => p.id === id)?.label ?? id;
}

export function statusLabel(id: SignalStatus): string {
  if (id === "nueva") return "Nueva";
  if (id === "informe") return "En el informe";
  return "Descartada";
}

export function pressureWord(n: number): string {
  if (n >= 76) return "Asedio";
  if (n >= 56) return "Presión";
  if (n >= 36) return "Atención";
  return "Calma";
}

export function formatDay(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y || 2026, (m || 1) - 1, d || 1);
  return dt.toLocaleDateString("es-AR", { day: "numeric", month: "short" });
}

export function monthLabel(d = new Date()): string {
  const s = d.toLocaleDateString("es-AR", { month: "long", year: "numeric" });
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function plusDaysLabel(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString("es-AR", { day: "numeric", month: "long", year: "numeric" });
}

export function todayISO(): string {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

export function asHeat(n: number): Heat {
  const x = Math.min(5, Math.max(1, Math.round(n)));
  return x as Heat;
}

export function proposalText(account: Account): string {
  const tier = TIERS[account.tier];
  const pressure = pressureIndex(account);
  const presence = presenceScore(account);
  const lines = [
    `SIF · Propuesta de seguimiento mensual`,
    `Cuenta: ${account.name}`,
    `${account.sector} · ${account.city}`,
    ``,
    `Premium de la sala · ${ars(PREMIUM_PRICE)} por mes`,
    `Con el premium se edita, se carga y se entrega. Sin eso, la sala solo se lee.`,
    ``,
    `${tier.name} · ${ars(tier.price)} por mes`,
    tier.line,
    `Ese monto es la mesa de SIF, si además querés que carguemos los datos. El premium de la sala va aparte.`,
    ``,
    `Qué recibe con el premium`,
    ...PREMIUM_FEATURES.map((item) => `· ${item.title}: ${item.detail}`),
    ``,
    `Lectura de arranque`,
    `Presión competitiva ${pressure} (${pressureWord(pressure).toLowerCase()}). Presencia digital ${presence}/100.`,
    account.thesis.trim() ? account.thesis.trim() : "La tesis del mes se cierra con la línea base.",
    ``,
    `Método`,
    `Solo fuentes abiertas: sitios, redes públicas, marketplaces, prensa y reseñas. Sin acceso a sistemas ajenos. No es auditoría ni asesoramiento legal, contable o financiero regulado.`,
    ``,
    `Para empezar`,
    `El diagnóstico de entrada usa esta misma sala y se cotiza entre $180.000 y $350.000, una vez. El premium mensual arranca junto con el mes, con briefing el ${account.nextBriefing}.`,
    ``,
    `Preparado por ${account.analyst}. ${account.code}.`,
  ];
  return lines.join("\n");
}

export function shortMessage(account: Account): string {
  const tier = TIERS[account.tier];
  return [
    `Hola. Te dejo cómo trabaja SIF el seguimiento mensual de ${account.name}.`,
    ``,
    `La sala se puede mirar. Para editarla, cargar señales y entregar el informe está el Premium: ${ars(PREMIUM_PRICE)} por mes.`,
    ``,
    `Si además querés que la mesa cargue los datos, el retainer ${tier.name} es ${ars(tier.price)} por mes.`,
    `El diagnóstico de este mes, si preferís empezar por ahí, sale entre $180.000 y $350.000, una vez.`,
    ``,
    `¿Lo vemos 20 minutos?`,
  ].join("\n");
}
