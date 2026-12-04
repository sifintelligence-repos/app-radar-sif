import type { Account, DeskNote } from "@/lib/radar/types";

export const DESK_SEED: Record<string, DeskNote[]> = {
  "casa-vertice": [
    {
      id: "cv-d1",
      from: "cliente",
      text: "Quiero que miren si Madera Viva sigue con la mesa más barata o si ya volvió al precio anterior. Y si Línea Quiet sacó medidas nuevas.",
      date: "2026-11-25",
    },
    {
      id: "cv-d2",
      from: "mesa",
      text: "Pedido anotado. Vamos a la ficha pública y a la línea de 40 m². La lectura queda en el informe de este mes, no en otro canal.",
      date: "2026-11-26",
    },
  ],
  logisur: [
    {
      id: "ls-d1",
      from: "cliente",
      text: "Necesito ver si Ruta 9 sigue publicando la ventana de 4 horas y en qué ciudades.",
      date: "2026-11-24",
    },
    {
      id: "ls-d2",
      from: "mesa",
      text: "Lo miramos en la home pública. Si cambia el fraseo, entra como señal en la sala.",
      date: "2026-11-25",
    },
  ],
  "cafe-orilla": [
    {
      id: "co-d1",
      from: "cliente",
      text: "Quiero saber si Grano Alto sigue regalando la segunda taza antes de las 11.",
      date: "2026-11-27",
    },
    {
      id: "co-d2",
      from: "mesa",
      text: "Lo vemos en lo que dejaron público. El resultado vuelve a esta sala.",
      date: "2026-11-28",
    },
  ],
};

export function deskOf(account: Account): DeskNote[] {
  return account.desk ?? DESK_SEED[account.id] ?? [];
}
