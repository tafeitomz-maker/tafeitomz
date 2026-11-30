export type CompanyNavTab = "nova-vaga" | "candidatos" | "ver-vagas" | "perfil";

export type MozambiqueProvince =
  | "Maputo Cidade (Sul)"
  | "Maputo Província (Sul)"
  | "Gaza (Sul)"
  | "Inhambane (Sul)"
  | "Sofala (Centro)"
  | "Manica (Centro)"
  | "Tete (Centro)"
  | "Zambézia (Centro)"
  | "Nampula (Norte)"
  | "Cabo Delgado (Norte)"
  | "Niassa (Norte)";

export const MOZAMBIQUE_PROVINCES: MozambiqueProvince[] = [
  "Maputo Cidade (Sul)",
  "Maputo Província (Sul)",
  "Gaza (Sul)",
  "Inhambane (Sul)",
  "Sofala (Centro)",
  "Manica (Centro)",
  "Tete (Centro)",
  "Zambézia (Centro)",
  "Nampula (Norte)",
  "Cabo Delgado (Norte)",
  "Niassa (Norte)",
];

export const CONTRACT_TYPES = [
  "Tempo inteiro",
  "Meio período",
  "Contrato temporário",
  "Por projeto / Empreitada",
  "Estágio",
] as const;

export interface CompanyJobPosting {
  id: string;
  companyName: string;
  title: string;
  province: MozambiqueProvince;
  cityZone: string;
  duration: string;
  minExperience: string;
  contractType: string;
  salaryMt: number;
  description: string;
  status: "Aberta" | "Encerrada";
  createdAt: string;
  isOwnCompany: boolean;
}

export interface CompanyCandidate {
  id: string;
  jobId: string;
  jobTitle: string;
  candidateName: string;
  phone: string;
  province: MozambiqueProvince;
  experience: string;
  status: "Pendente" | "Entrevista" | "Contratado" | "Rejeitado";
  appliedAt: string;
}

export interface CompanyAccountProfile {
  userId?: string;
  contactName: string;
  companyName: string;
  phone: string;
  email: string;
  province: MozambiqueProvince;
}
