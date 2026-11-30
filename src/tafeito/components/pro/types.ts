import { ALL_61_CATEGORIES } from "../../data/categories61";

export type ProTabId = "inicio" | "trabalhos" | "carteira" | "historico" | "perfil";

export type VerificationStatus = "Não submetido" | "Em verificação" | "Verificado";

export type DayKey = "seg" | "ter" | "qua" | "qui" | "sex" | "sab" | "dom";

export interface ProScheduleDay {
  day: DayKey;
  label: string;
  enabled: boolean;
  start: string;
  end: string;
}

export interface ProJobRequest {
  id: string;
  category: string;
  title: string;
  neighborhood: string;
  distanceKm: number;
  description: string;
  when: string;
  unlocked: boolean;
  clientName?: string;
  clientPhone?: string;
  status: "disponivel" | "desbloqueado" | "a_caminho" | "em_curso" | "concluido";
  estimatedValueMt?: number;
  rating?: number;
  review?: string;
  dateLabel?: string;
}

export interface ProWalletTx {
  id: string;
  label: string;
  /** Movimento com sinal, em MT (positivo = crédito, negativo = débito). */
  amountMt: number;
  date: string;
}

export interface ProCertDoc {
  id: string;
  title: string;
  type: "CV" | "Certificado";
  status: "Em análise" | "Aprovado";
}

export interface ProProfileState {
  name: string;
  phone: string;
  email: string;
  available: boolean;
  identityStatus: VerificationStatus;
  identityDocType: "BI" | "Passaporte" | "DIRE";
  identityDocNumber: string;
  phoneVerified: boolean;
  rating: number;
  reviewCount: number;
  completedCount: number;
  metrics: {
    qualidade: number;
    pontualidade: number;
    atendimento: number;
  };
  selectedServices: string[];
  aboutMe: string;
  specialRequestsEnabled: boolean;
  specialCategories: string[];
  pricesByService: Record<string, string>;
  workRadiusKm: number;
  workZoneLabel: string;
  schedule: ProScheduleDay[];
  certs: ProCertDoc[];
  /** Saldo da carteira em MT (pode ficar negativo por comissões de serviços pagos em dinheiro). */
  balanceMt: number;
  totalEarningsMt: number;
  monthEarningsMt: number;
}

export const ALL_PRO_SERVICES: string[] = ALL_61_CATEGORIES.map((c) => c.name);

// Estado vazio enquanto os dados reais carregam do Supabase (sem dados fictícios).
export const INITIAL_PRO_STATE: ProProfileState = {
  name: "",
  phone: "",
  email: "",
  available: true,
  identityStatus: "Não submetido",
  identityDocType: "BI",
  identityDocNumber: "",
  phoneVerified: false,
  rating: 0,
  reviewCount: 0,
  completedCount: 0,
  metrics: { qualidade: 0, pontualidade: 0, atendimento: 0 },
  selectedServices: [],
  aboutMe: "",
  specialRequestsEnabled: false,
  specialCategories: [],
  pricesByService: {},
  workRadiusKm: 10,
  workZoneLabel: "",
  schedule: [
    { day: "seg", label: "Segunda-feira", enabled: true, start: "08:00", end: "18:00" },
    { day: "ter", label: "Terça-feira", enabled: true, start: "08:00", end: "18:00" },
    { day: "qua", label: "Quarta-feira", enabled: true, start: "08:00", end: "18:00" },
    { day: "qui", label: "Quinta-feira", enabled: true, start: "08:00", end: "18:00" },
    { day: "sex", label: "Sexta-feira", enabled: true, start: "08:00", end: "18:00" },
    { day: "sab", label: "Sábado", enabled: true, start: "09:00", end: "14:00" },
    { day: "dom", label: "Domingo", enabled: false, start: "09:00", end: "13:00" },
  ],
  certs: [],
  balanceMt: 0,
  totalEarningsMt: 0,
  monthEarningsMt: 0,
};

export const INITIAL_PRO_JOBS: ProJobRequest[] = [];
export const INITIAL_WALLET_TX: ProWalletTx[] = [];
