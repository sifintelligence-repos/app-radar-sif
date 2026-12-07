export type View = "sala" | "radar" | "senales" | "presencia" | "informe" | "mesa" | "retainer";

export type Tier = "vigilancia" | "sala" | "comando";

export type Lane = "precio" | "producto" | "talento" | "prensa" | "digital" | "marco";

export type SignalStatus = "nueva" | "informe" | "descartada";

export type Position = "premium" | "par" | "descuento";

export type Heat = 1 | 2 | 3 | 4 | 5;

export type ActionStatus = "abierta" | "en-curso" | "hecha";

export interface Competitor {
  id: string;
  name: string;
  offer: string;
  position: Position;
  threat: Heat;
  channel: string;
  note: string;
}

export interface Signal {
  id: string;
  competitorId: string | null;
  lane: Lane;
  title: string;
  detail: string;
  source: string;
  date: string;
  heat: Heat;
  status: SignalStatus;
  pinned: boolean;
}

export interface PresenceDim {
  id: string;
  label: string;
  score: number;
  note: string;
}

export interface ActionItem {
  id: string;
  title: string;
  why: string;
  owner: string;
  horizon: "7d" | "30d";
  status: ActionStatus;
}

export interface DeskNote {
  id: string;
  from: "cliente" | "mesa";
  text: string;
  date: string;
}

export interface Account {
  id: string;
  code: string;
  name: string;
  sector: string;
  city: string;
  period: string;
  nextBriefing: string;
  objective: string;
  thesis: string;
  tier: Tier;
  analyst: string;
  competitors: Competitor[];
  signals: Signal[];
  presence: PresenceDim[];
  actions: ActionItem[];
  desk?: DeskNote[];
  plan?: "free" | "premium" | "pro";
  example: boolean;
}
