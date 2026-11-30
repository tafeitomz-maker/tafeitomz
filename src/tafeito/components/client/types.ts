export type ClientTabId = "home" | "pedidos" | "mensagens" | "perfil";

export type RequestStepId = "category" | "details" | "location" | "price";

export interface ClientProfileState {
  name: string;
  phone: string;
  email: string;
  notificationsEnabled: boolean;
  savedAddress: string;
}

export interface ClientOrder {
  id: string;
  categoryName: string;
  description: string;
  address: string;
  whenLabel: string;
  urgent: boolean;
  paymentMethod: "Dinheiro" | "M-Pesa";
  estimatedTotalMt: number;
  status:
    | "A procurar profissional"
    | "Profissional atribuído"
    | "Profissional a caminho"
    | "Serviço em curso"
    | "Concluído"
    | "Cancelado";
  proName?: string;
  createdAt: string;
}

export interface ClientMessageThread {
  id: string;
  proName: string;
  category: string;
  lastMessage: string;
  time: string;
  messages: { sender: "pro" | "client"; text: string; time: string }[];
}

export interface RequestDraft {
  categoryId: string;
  isSpecialRequest: boolean;
  quantity: number;
  description: string;
  specialProposalMt: string;
  photos: string[];
  extraDuration: string;
  complexity: "Simples" | "Médio" | "Complexo";
  materialsBy: "Cliente" | "Profissional" | "A combinar";
  mapX: number;
  mapY: number;
  zoneName: string;
  outsideRadius: boolean;
  address: string;
  timing: "Agora" | "Agendar";
  scheduledDate: string;
  scheduledTime: string;
  urgent: boolean;
  paymentMethod: "Dinheiro" | "M-Pesa";
  /** GPS real (quando o cliente usa «A minha localização»). */
  lat?: number;
  lng?: number;
  gpsAccuracyM?: number;
}

// Estado vazio enquanto os dados reais carregam do Supabase (sem dados fictícios).
export const INITIAL_CLIENT_PROFILE: ClientProfileState = {
  name: "",
  phone: "",
  email: "",
  notificationsEnabled: false,
  savedAddress: "",
};

export const INITIAL_CLIENT_ORDERS: ClientOrder[] = [];
export const INITIAL_CLIENT_THREADS: ClientMessageThread[] = [];

export const MAPUTO_ZONES = [
  { name: "Polana Cimento", x: 64, y: 42, outsideRadius: false, addressHint: "Av. Julius Nyerere, Polana Cimento" },
  { name: "Sommerschield", x: 74, y: 26, outsideRadius: false, addressHint: "Rua do Craveiro Lopes, Sommerschield" },
  { name: "Baixa de Maputo", x: 38, y: 74, outsideRadius: false, addressHint: "Av. 25 de Setembro, Baixa" },
  { name: "Costa do Sol", x: 84, y: 18, outsideRadius: false, addressHint: "Av. Marginal, Costa do Sol" },
  { name: "Matola", x: 16, y: 44, outsideRadius: false, addressHint: "Av. das Indústrias, Matola" },
  { name: "Manhiça (> 60 km)", x: 12, y: 12, outsideRadius: true, addressHint: "EN1, Manhiça (fora do raio de 60 km)" },
] as const;

export function createDefaultDraft(): RequestDraft {
  return {
    categoryId: "limpeza-domestica",
    isSpecialRequest: false,
    quantity: 2,
    description: "",
    specialProposalMt: "",
    photos: [],
    extraDuration: "Normal",
    complexity: "Simples",
    materialsBy: "A combinar",
    mapX: 64,
    mapY: 42,
    zoneName: "Polana Cimento",
    outsideRadius: false,
    address: "Av. Julius Nyerere, Polana Cimento",
    timing: "Agora",
    scheduledDate: "2026-11-30",
    scheduledTime: "09:00",
    urgent: false,
    paymentMethod: "Dinheiro",
  };
}
