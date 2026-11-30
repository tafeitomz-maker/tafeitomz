import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  Edit3,
  Globe2,
  LogOut,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  Search,
  Smartphone,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { DeleteAccountModal } from "../auth/DeleteAccountModal";
import { LegalDocType, LegalModal } from "../auth/LegalModals";
import {
  createJob,
  deleteMyAccount,
  fetchCandidates,
  fetchMarketJobs,
  fetchOwnJobs,
  saveCompanyAccount,
  setCandidateStatus,
  setJobStatus,
  signOut,
  subscribeToChanges,
} from "../../lib/api";
import { Logo } from "../landing/Logo";
import { Button } from "../ui/button";
import {
  CompanyAccountProfile,
  CompanyCandidate,
  CompanyJobPosting,
  CompanyNavTab,
  CONTRACT_TYPES,
  MOZAMBIQUE_PROVINCES,
  MozambiqueProvince,
} from "./types";

interface CompanyPortalProps {
  account: CompanyAccountProfile;
  onUpdateAccount: (updater: (prev: CompanyAccountProfile) => CompanyAccountProfile) => void;
  onSwitchToClientPortal: () => void;
  onSwitchToProPortal: () => void;
  onLogout: () => void;
  onExitToSite: () => void;
}

function getGreeting(): string {
  const h = new Date().getHours();
  if (h >= 5 && h < 12) return "Bom dia";
  if (h >= 12 && h < 19) return "Boa tarde";
  return "Boa noite";
}

export function CompanyPortal({
  account,
  onUpdateAccount,
  onSwitchToClientPortal,
  onSwitchToProPortal,
  onLogout,
  onExitToSite,
}: CompanyPortalProps) {
  const [activeTab, setActiveTab] = useState<CompanyNavTab>("nova-vaga");
  const [companyJobs, setCompanyJobs] = useState<CompanyJobPosting[]>([]);
  const [candidates, setCandidates] = useState<CompanyCandidate[]>([]);
  const [marketJobs, setMarketJobs] = useState<CompanyJobPosting[]>([]);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const showError = (err: unknown) => setToast(err instanceof Error ? err.message : "Ocorreu um erro. Tente novamente.");

  const refreshData = useCallback(async () => {
    try {
      const [own, market, cands] = await Promise.all([fetchOwnJobs(), fetchMarketJobs(), fetchCandidates()]);
      setCompanyJobs(own);
      setMarketJobs(market);
      setCandidates(cands);
    } catch (err) {
      showError(err);
    }
  }, []);

  useEffect(() => {
    void refreshData();
    const off = subscribeToChanges(["company_jobs", "job_applications"], () => void refreshData());
    return off;
  }, [refreshData]);

  useEffect(() => {
    if (!toast) return undefined;
    const t = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(t);
  }, [toast]);
  const [legalDoc, setLegalDoc] = useState<LegalDocType>(null);
  const [pwaNotice, setPwaNotice] = useState(false);

  // Form "Publicar nova oportunidade"
  const formRef = useRef<HTMLFormElement | null>(null);
  const [formCompanyName, setFormCompanyName] = useState(account.companyName || "");
  const [formTitle, setFormTitle] = useState("");
  const [formProvince, setFormProvince] = useState<MozambiqueProvince>(account.province || "Maputo Cidade (Sul)");
  const [formCityZone, setFormCityZone] = useState("");
  const [formDuration, setFormDuration] = useState("");
  const [formExperience, setFormExperience] = useState("");
  const [formContractType, setFormContractType] = useState<string>(CONTRACT_TYPES[0]);
  const [formSalary, setFormSalary] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [publishSuccess, setPublishSuccess] = useState<string | null>(null);

  // Ver Vagas filter
  const [marketSearch, setMarketSearch] = useState("");
  const [marketProvince, setMarketProvince] = useState<"Todas" | MozambiqueProvince>("Todas");

  // Perfil edit modal
  const [editingProfile, setEditingProfile] = useState(false);
  const [editContact, setEditContact] = useState(account.contactName);
  const [editCompany, setEditCompany] = useState(account.companyName);
  const [editPhone, setEditPhone] = useState(account.phone);
  const [editEmail, setEditEmail] = useState(account.email);
  const [editProvince, setEditProvince] = useState<MozambiqueProvince>(account.province);

  const openJobsCount = useMemo(
    () => companyJobs.filter((j) => j.status === "Aberta").length,
    [companyJobs],
  );
  const pendingCandidatesCount = useMemo(
    () => candidates.filter((c) => c.status === "Pendente").length,
    [candidates],
  );

  const allActiveMarketJobs = useMemo(() => {
    const ownOpen = companyJobs.filter((j) => j.status === "Aberta");
    return [...ownOpen, ...marketJobs];
  }, [companyJobs, marketJobs]);

  const filteredMarketJobs = useMemo(() => {
    const q = marketSearch.trim().toLowerCase();
    return allActiveMarketJobs.filter((job) => {
      const matchProv = marketProvince === "Todas" || job.province === marketProvince;
      const matchQ =
        !q ||
        job.title.toLowerCase().includes(q) ||
        job.companyName.toLowerCase().includes(q) ||
        job.cityZone.toLowerCase().includes(q);
      return matchProv && matchQ;
    });
  }, [allActiveMarketJobs, marketSearch, marketProvince]);

  const handlePublishJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formCompanyName.trim() || !formTitle.trim()) return;

    try {
      const newJob = await createJob({
        companyName: formCompanyName.trim(),
        title: formTitle.trim(),
        province: formProvince,
        cityZone: formCityZone.trim() || "Centro",
        duration: formDuration.trim() || "6 meses",
        minExperience: formExperience.trim() || "1 ano",
        contractType: formContractType,
        salaryMt: Number(formSalary.replace(/[^\d]/g, "")) || 0,
        description: formDescription.trim(),
      });

      setCompanyJobs((prev) => [newJob, ...prev]);
      setFormTitle("");
      setFormCityZone("");
      setFormDuration("");
      setFormExperience("");
      setFormSalary("");
      setFormDescription("");
      setPublishSuccess(`Vaga «${newJob.title}» publicada em tempo real para ${newJob.province}!`);
    } catch (err) {
      showError(err);
    }
  };

  const toggleJobStatus = async (jobId: string) => {
    const job = companyJobs.find((j) => j.id === jobId);
    if (!job) return;
    try {
      await setJobStatus(jobId, job.status !== "Aberta");
      setCompanyJobs((prev) =>
        prev.map((j) => (j.id === jobId ? { ...j, status: j.status === "Aberta" ? "Encerrada" : "Aberta" } : j)),
      );
    } catch (err) {
      showError(err);
    }
  };

  const jumpToPublishForm = () => {
    setActiveTab("nova-vaga");
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  };

  const navItems: { id: CompanyNavTab; label: string }[] = [
    { id: "nova-vaga", label: "Nova vaga" },
    { id: "candidatos", label: "Candidatos" },
    { id: "ver-vagas", label: "Ver Vagas" },
    { id: "perfil", label: "Perfil" },
  ];

  const inputCls =
    "mt-1.5 h-11 w-full rounded-xl border bg-card px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary";

  return (
    <div className="flex min-h-screen flex-col bg-muted font-sans text-foreground">
      {/* Menu de Navegação Superior exclusivo */}
      <header className="sticky top-0 z-40 border-b bg-card/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-3">
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={onExitToSite}
              className="flex items-center gap-2 cursor-pointer"
              title="Voltar à página inicial"
            >
              <Logo />
              <span className="rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-bold text-primary">
                Empresas
              </span>
            </button>

            <nav aria-label="Menu da Empresa" className="hidden items-center gap-1 md:flex">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`rounded-lg px-3 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                    activeTab === item.id
                      ? "bg-accent text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  {item.label}
                </button>
              ))}
              <button
                type="button"
                onClick={onSwitchToClientPortal}
                className="rounded-lg px-3 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
              >
                Área do Cliente
              </button>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-2 rounded-full border bg-muted px-3 py-1.5 text-xs font-bold sm:inline-flex">
              <Building2 className="size-3.5 text-primary" />
              {account.contactName}
            </span>
            <button
              type="button"
              onClick={jumpToPublishForm}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary-hover cursor-pointer"
            >
              Publicar vaga
            </button>
          </div>
        </div>

        {/* Mobile top sub-nav */}
        <div className="flex items-center gap-1 overflow-x-auto border-t px-4 py-2 md:hidden">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                activeTab === item.id ? "bg-accent text-primary" : "text-muted-foreground"
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={onSwitchToClientPortal}
            className="shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold text-muted-foreground cursor-pointer"
          >
            Área do Cliente
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-5 py-8">
        {/* 1. Cabeçalho e Ações Rápidas */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-6">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-accent px-3 py-1 text-xs font-bold text-primary">
              <Briefcase className="size-3.5" />
              Modo Empresa · Recrutamento &amp; Vagas em Moçambique
            </span>
            <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight md:text-3xl">
              {getGreeting()}, {account.contactName}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              type="button"
              variant="outline"
              onClick={() => setActiveTab("candidatos")}
              className="h-10"
            >
              <Users className="size-4 text-amber" />
              Candidatos ({pendingCandidatesCount} pendentes)
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onSwitchToClientPortal}
              className="h-10"
            >
              Modo Cliente
            </Button>
          </div>
        </div>

        {/* 2. Indicadores (Cards de Resumo) */}
        <section className="mt-6 grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border bg-card p-5 shadow-2xs">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Vagas publicadas pela empresa
            </p>
            <p className="mt-2 text-2xl font-extrabold tracking-tight">
              {openJobsCount} {openJobsCount === 1 ? "aberta" : "abertas"} / {companyJobs.length} no total
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              Gira as suas oportunidades nas 11 províncias em tempo real.
            </p>
          </div>

          <div className="rounded-2xl border bg-card p-5 shadow-2xs">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Candidaturas recebidas
            </p>
            <p className="mt-2 text-2xl font-extrabold tracking-tight">{candidates.length}</p>
            <button
              type="button"
              onClick={() => setActiveTab("candidatos")}
              className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-primary hover:text-primary-hover hover:underline cursor-pointer"
            >
              Gerir entrevistas e contratações →
            </button>
          </div>

          <div className="rounded-2xl border bg-card p-5 shadow-2xs">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Mercado nacional TáFeito
            </p>
            <p className="mt-2 text-2xl font-extrabold tracking-tight">
              {allActiveMarketJobs.length} vagas ativas
            </p>
            <button
              type="button"
              onClick={() => setActiveTab("ver-vagas")}
              className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-primary hover:text-primary-hover hover:underline cursor-pointer"
            >
              Ver vagas &amp; Candidatar-se →
            </button>
          </div>
        </section>

        {/* Conteúdo da Aba Selecionada */}
        {activeTab === "nova-vaga" && (
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            {/* 3. Formulário "Publicar nova oportunidade" */}
            <section className="lg:col-span-7">
              <form
                ref={formRef}
                onSubmit={handlePublishJob}
                className="rounded-3xl border bg-card p-6 shadow-xs space-y-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b pb-4">
                  <div>
                    <h2 className="text-xl font-extrabold tracking-tight">Publicar nova oportunidade</h2>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Visível em tempo real nas 11 províncias de Moçambique.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-hover">
                    <Globe2 className="size-3.5 text-amber" /> 11 províncias
                  </span>
                </div>

                {publishSuccess && (
                  <div className="flex items-center justify-between gap-2 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-hover">
                    <span className="flex items-center gap-2">
                      <CheckCircle2 className="size-4 text-amber" />
                      {publishSuccess}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPublishSuccess(null)}
                      className="text-primary hover:underline cursor-pointer"
                    >
                      Fechar
                    </button>
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="text-sm font-medium">
                    Nome da empresa
                    <input
                      type="text"
                      required
                      value={formCompanyName}
                      onChange={(e) => setFormCompanyName(e.target.value)}
                      placeholder="Construções Maputo Lda"
                      className={inputCls}
                    />
                  </label>

                  <label className="text-sm font-medium">
                    Título da vaga
                    <input
                      type="text"
                      required
                      value={formTitle}
                      onChange={(e) => setFormTitle(e.target.value)}
                      placeholder="Eletricista Industrial / Auxiliar"
                      className={inputCls}
                    />
                  </label>

                  <label className="text-sm font-medium">
                    Província (11 províncias)
                    <select
                      value={formProvince}
                      onChange={(e) => setFormProvince(e.target.value as MozambiqueProvince)}
                      className={inputCls}
                    >
                      {MOZAMBIQUE_PROVINCES.map((prov) => (
                        <option key={prov} value={prov}>
                          {prov}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="text-sm font-medium">
                    Cidade / Zona
                    <input
                      type="text"
                      required
                      value={formCityZone}
                      onChange={(e) => setFormCityZone(e.target.value)}
                      placeholder="Polana Cimento"
                      className={inputCls}
                    />
                  </label>

                  <label className="text-sm font-medium">
                    Duração
                    <input
                      type="text"
                      required
                      value={formDuration}
                      onChange={(e) => setFormDuration(e.target.value)}
                      placeholder="6 meses"
                      className={inputCls}
                    />
                  </label>

                  <label className="text-sm font-medium">
                    Experiência mínima
                    <input
                      type="text"
                      required
                      value={formExperience}
                      onChange={(e) => setFormExperience(e.target.value)}
                      placeholder="1 ano"
                      className={inputCls}
                    />
                  </label>

                  <label className="text-sm font-medium">
                    Tipo de contratação
                    <select
                      value={formContractType}
                      onChange={(e) => setFormContractType(e.target.value)}
                      className={inputCls}
                    >
                      {CONTRACT_TYPES.map((ct) => (
                        <option key={ct} value={ct}>
                          {ct}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="text-sm font-medium">
                    Salário / Remuneração (MT)
                    <input
                      type="number"
                      min={0}
                      required
                      value={formSalary}
                      onChange={(e) => setFormSalary(e.target.value)}
                      placeholder="18000"
                      className={inputCls}
                    />
                  </label>
                </div>

                <label className="block text-sm font-medium">
                  Descrição da vaga e requisitos
                  <textarea
                    rows={4}
                    required
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    placeholder="Descreva as responsabilidades, horário, local exato e benefícios..."
                    className="mt-1.5 w-full rounded-xl border bg-card p-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </label>

                <button
                  type="submit"
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-bold text-primary-foreground shadow-sm transition-colors hover:bg-primary-hover cursor-pointer"
                >
                  <Plus className="size-4" />
                  Publicar vaga
                </button>
              </form>
            </section>

            {/* 4. Gestão "As suas vagas publicadas" */}
            <aside className="lg:col-span-5">
              <div className="rounded-3xl border bg-card p-6 shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b pb-3">
                  <h2 className="text-lg font-extrabold tracking-tight">As suas vagas publicadas</h2>
                  <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-bold">
                    {companyJobs.length}
                  </span>
                </div>

                {companyJobs.length === 0 ? (
                  <div className="rounded-2xl border border-dashed bg-muted/30 px-4 py-12 text-center">
                    <Briefcase className="mx-auto size-8 text-muted-foreground/60" />
                    <p className="mt-3 text-sm font-bold text-foreground">Ainda não publicou vagas</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Preencha o formulário ao lado para publicar a sua primeira oportunidade nas 11 províncias.
                    </p>
                  </div>
                ) : (
                  <ul className="space-y-3">
                    {companyJobs.map((job) => (
                      <li key={job.id} className="rounded-2xl border p-4 space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="text-sm font-extrabold text-foreground">{job.title}</h3>
                            <p className="text-xs text-muted-foreground">
                              {job.companyName} · {job.province} ({job.cityZone})
                            </p>
                          </div>
                          <span
                            className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                              job.status === "Aberta"
                                ? "border border-amber-200 bg-amber-50 text-amber-hover"
                                : "bg-muted text-muted-foreground"
                            }`}
                          >
                            {job.status}
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-2 text-[11px] text-muted-foreground">
                          <span className="rounded-md bg-muted px-2 py-0.5 font-medium">{job.contractType}</span>
                          <span className="rounded-md bg-muted px-2 py-0.5 font-medium">{job.duration}</span>
                          <span className="rounded-md bg-muted px-2 py-0.5 font-medium">
                            Exp.: {job.minExperience}
                          </span>
                          <span className="rounded-md bg-accent px-2 py-0.5 font-bold text-primary">
                            {job.salaryMt.toLocaleString("pt-PT")} MT
                          </span>
                        </div>

                        <p className="line-clamp-2 text-xs text-muted-foreground">{job.description}</p>

                        <div className="flex items-center justify-between border-t pt-2.5">
                          <span className="text-[11px] text-muted-foreground">Publicada {job.createdAt}</span>
                          <button
                            type="button"
                            onClick={() => toggleJobStatus(job.id)}
                            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                              job.status === "Aberta"
                                ? "border border-destructive/30 text-destructive hover:bg-destructive/5"
                                : "bg-primary text-primary-foreground hover:bg-primary-hover"
                            }`}
                          >
                            {job.status === "Aberta" ? "Encerrar vaga" : "Reabrir vaga"}
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </aside>
          </div>
        )}

        {/* Tab: Candidatos */}
        {activeTab === "candidatos" && (
          <section className="mt-8 rounded-3xl border bg-card p-6 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
              <div>
                <h2 className="text-xl font-extrabold tracking-tight">Candidatos</h2>
                <p className="text-xs text-muted-foreground">
                  Gerir entrevistas e contratações para as vagas publicadas pela sua empresa.
                </p>
              </div>
            </div>

            {candidates.length === 0 ? (
              <div className="rounded-2xl border border-dashed bg-muted/30 p-10 text-center">
                <Users className="mx-auto size-8 text-muted-foreground/60" />
                <p className="mt-3 text-sm font-bold">0 candidaturas pendentes</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Assim que os candidatos se inscreverem nas suas vagas, poderá agendar entrevistas e contratar aqui.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {candidates.map((cand) => (
                  <div
                    key={cand.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-4"
                  >
                    <div>
                      <p className="text-sm font-extrabold">{cand.candidateName}</p>
                      <p className="text-xs text-muted-foreground">
                        Vaga: <b className="text-foreground">{cand.jobTitle}</b> · {cand.province} · Exp.:{" "}
                        {cand.experience}
                      </p>
                      <p className="mt-1 text-xs font-semibold text-primary">{cand.phone}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-hover">
                        {cand.status}
                      </span>
                      <select
                        value={cand.status}
                        onChange={async (e) => {
                          const status = e.target.value as CompanyCandidate["status"];
                          try {
                            await setCandidateStatus(cand.id, status);
                            setCandidates((prev) => prev.map((c) => (c.id === cand.id ? { ...c, status } : c)));
                          } catch (err) {
                            showError(err);
                          }
                        }}
                        className="h-9 rounded-lg border bg-card px-2.5 text-xs font-semibold"
                      >
                        <option value="Pendente">Pendente</option>
                        <option value="Entrevista">Entrevista</option>
                        <option value="Contratado">Contratado</option>
                        <option value="Rejeitado">Rejeitado</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Tab: Ver Vagas (Mercado nacional TáFeito) */}
        {activeTab === "ver-vagas" && (
          <section className="mt-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold tracking-tight">Mercado nacional TáFeito</h2>
                <p className="text-xs text-muted-foreground">
                  Vagas ativas em tempo real nas 11 províncias de Moçambique.
                </p>
              </div>
              <Button type="button" size="sm" onClick={jumpToPublishForm}>
                + Publicar vaga
              </Button>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="relative sm:col-span-2">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="search"
                  value={marketSearch}
                  onChange={(e) => setMarketSearch(e.target.value)}
                  placeholder="Pesquisar vaga, empresa ou zona..."
                  className="h-11 w-full rounded-xl border bg-card pr-4 pl-10 text-sm"
                />
              </div>
              <select
                value={marketProvince}
                onChange={(e) => setMarketProvince(e.target.value as "Todas" | MozambiqueProvince)}
                className="h-11 rounded-xl border bg-card px-3 text-sm"
              >
                <option value="Todas">Todas as 11 províncias</option>
                {MOZAMBIQUE_PROVINCES.map((prov) => (
                  <option key={prov} value={prov}>
                    {prov}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {filteredMarketJobs.map((job) => (
                <article key={job.id} className="rounded-3xl border bg-card p-5 shadow-2xs space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="inline-block rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-bold text-primary">
                        {job.contractType}
                      </span>
                      <h3 className="mt-2 text-base font-extrabold">{job.title}</h3>
                      <p className="text-xs font-semibold text-muted-foreground">{job.companyName}</p>
                    </div>
                    <span className="shrink-0 text-sm font-extrabold text-primary">
                      {job.salaryMt.toLocaleString("pt-PT")} MT
                    </span>
                  </div>

                  <p className="text-xs leading-relaxed text-muted-foreground">{job.description}</p>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="size-3.5 text-primary" />
                      {job.province} · {job.cityZone}
                    </span>
                    <span>
                      {job.duration} · Exp.: {job.minExperience}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Tab: Perfil da Empresa */}
        {activeTab === "perfil" && (
          <section className="mt-8 max-w-2xl space-y-5">
            <div className="rounded-3xl border bg-card p-6 shadow-xs">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <div className="flex size-14 items-center justify-center rounded-2xl bg-primary text-lg font-extrabold text-primary-foreground">
                    {account.companyName.slice(0, 2).toUpperCase() || "EM"}
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-primary">Conta Empresa</p>
                    <h2 className="text-lg font-extrabold">{account.companyName}</h2>
                    <p className="text-xs text-muted-foreground">Responsável: {account.contactName}</p>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setEditContact(account.contactName);
                    setEditCompany(account.companyName);
                    setEditPhone(account.phone);
                    setEditEmail(account.email);
                    setEditProvince(account.province);
                    setEditingProfile(true);
                  }}
                >
                  <Edit3 className="size-3.5" /> Editar
                </Button>
              </div>

              <dl className="mt-5 space-y-2.5 border-t pt-4 text-sm">
                <div className="flex items-center gap-2.5">
                  <Phone className="size-4 text-primary" />
                  <dd>{account.phone}</dd>
                </div>
                <div className="flex items-center gap-2.5">
                  <Mail className="size-4 text-primary" />
                  <dd>{account.email || "Sem email"}</dd>
                </div>
                <div className="flex items-center gap-2.5">
                  <MapPin className="size-4 text-primary" />
                  <dd>{account.province}</dd>
                </div>
              </dl>
            </div>

            <div className="rounded-3xl border bg-card p-5 shadow-xs divide-y text-sm font-semibold">
              <button
                type="button"
                onClick={() => setLegalDoc("terms")}
                className="flex w-full items-center justify-between py-3 text-left cursor-pointer"
              >
                <span>Termos de utilização</span>
                <ArrowRight className="size-4 text-muted-foreground" />
              </button>
              <button
                type="button"
                onClick={() => setLegalDoc("privacy")}
                className="flex w-full items-center justify-between py-3 text-left cursor-pointer"
              >
                <span>Política de privacidade</span>
                <ArrowRight className="size-4 text-muted-foreground" />
              </button>
              <button
                type="button"
                onClick={async () => {
                  await signOut();
                  onLogout();
                }}
                className="flex w-full items-center justify-between py-3 text-left text-destructive cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <LogOut className="size-4" /> Terminar sessão
                </span>
                <ArrowRight className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => setDeleteOpen(true)}
                className="flex w-full items-center justify-between py-3 text-left text-destructive cursor-pointer"
              >
                <span className="inline-flex items-center gap-2">
                  <Trash2 className="size-4" /> Eliminar conta
                </span>
                <ArrowRight className="size-4" />
              </button>
            </div>
          </section>
        )}
      </main>

      {/* 5. Rodapé da Plataforma */}
      <footer className="mt-16 border-t bg-card text-foreground">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 md:grid-cols-4">
          {/* Descrição institucional & contactos */}
          <div className="space-y-4 md:col-span-2">
            <Logo />
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              Serviços domésticos, manutenção técnica e vagas profissionais nas 11 províncias de Moçambique.
            </p>
            <div className="flex flex-wrap gap-3 text-xs font-semibold">
              <div className="inline-flex items-center gap-1.5 rounded-xl border bg-muted/40 px-3 py-2">
                <Phone className="size-3.5 text-primary" />
                <a href="tel:+258879251295" className="hover:text-primary">+258 879251295</a>/
                <a href="tel:+258852251295" className="hover:text-primary">852251295</a>
              </div>
              <a
                href="mailto:tafeitomz@gmail.com"
                className="inline-flex items-center rounded-xl border bg-muted/40 px-3 py-2 hover:bg-muted"
              >
                tafeitomz@gmail.com
              </a>
              <a
                href="#whatsapp"
                onClick={(e) => {
                  e.preventDefault();
                  setPwaNotice(false);
                  setActiveTab("perfil");
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border bg-muted px-3 py-2 hover:bg-accent"
              >
                <MessageCircle className="size-3.5 text-amber" />
                WhatsApp de Apoio
              </a>
            </div>
          </div>

          {/* SERVIÇOS & CONTA */}
          <div className="space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
              SERVIÇOS &amp; CONTA
            </h3>
            <ul className="space-y-2 text-sm font-medium">
              <li>
                <button
                  type="button"
                  onClick={jumpToPublishForm}
                  className="hover:text-primary cursor-pointer"
                >
                  Nova vaga
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setActiveTab("ver-vagas")}
                  className="hover:text-primary cursor-pointer"
                >
                  Ver Vagas
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setActiveTab("perfil")}
                  className="hover:text-primary cursor-pointer"
                >
                  Ajuda &amp; Perfil
                </button>
              </li>
              <li className="pt-1 text-xs text-muted-foreground">
                Logotipo &amp; Redes Sociais · TáFeito Moçambique
              </li>
            </ul>
          </div>

          {/* PORTAIS TÁFEITO */}
          <div className="space-y-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
              PORTAIS TÁFEITO
            </h3>
            <ul className="space-y-2 text-sm font-medium">
              <li>
                <button
                  type="button"
                  onClick={onSwitchToClientPortal}
                  className="text-left hover:text-primary cursor-pointer"
                >
                  Portal do Cliente · Pedir Serviço
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onSwitchToProPortal}
                  className="text-left hover:text-primary cursor-pointer"
                >
                  Portal Profissional · Receber Clientes
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setActiveTab("nova-vaga")}
                  className="text-left font-bold text-primary hover:text-primary-hover hover:underline cursor-pointer"
                >
                  Portal de Empresas &amp; Vagas
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setPwaNotice(true)}
                  className="inline-flex items-center gap-1.5 text-left text-xs font-semibold text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <Smartphone className="size-3.5" />
                  Fixar no ecrã inicial
                </button>
              </li>
            </ul>
            {pwaNotice && (
              <p className="rounded-xl bg-accent px-3 py-2 text-[11px] text-primary">
                No menu do navegador, toque em «Adicionar ao ecrã principal» para fixar o Portal.
              </p>
            )}
          </div>
        </div>
        <div className="border-t py-5 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} TáFeito · Moçambique (11 Províncias)
        </div>
      </footer>

      {/* Modal Editar Perfil Empresa */}
      {editingProfile && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/55 p-4 backdrop-blur-xs"
          onClick={() => setEditingProfile(false)}
        >
          <form
            className="w-full max-w-md space-y-4 rounded-3xl border bg-card p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
            onSubmit={async (e) => {
              e.preventDefault();
              const next: CompanyAccountProfile = {
                ...account,
                contactName: editContact.trim() || account.contactName,
                companyName: editCompany.trim() || account.companyName,
                phone: editPhone.trim() || account.phone,
                email: editEmail.trim(),
                province: editProvince,
              };
              try {
                await saveCompanyAccount(next);
                onUpdateAccount(() => next);
                setEditingProfile(false);
              } catch (err) {
                showError(err);
              }
            }}
          >
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-lg font-extrabold">Editar conta Empresa</h3>
              <Button type="button" variant="ghost" size="icon" onClick={() => setEditingProfile(false)}>
                <X className="size-4" />
              </Button>
            </div>
            <label className="block text-sm font-medium">
              Nome da empresa
              <input
                required
                value={editCompany}
                onChange={(e) => setEditCompany(e.target.value)}
                className={inputCls}
              />
            </label>
            <label className="block text-sm font-medium">
              Nome do responsável
              <input
                required
                value={editContact}
                onChange={(e) => setEditContact(e.target.value)}
                className={inputCls}
              />
            </label>
            <label className="block text-sm font-medium">
              Telefone
              <input
                required
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                className={inputCls}
              />
            </label>
            <label className="block text-sm font-medium">
              Email
              <input
                type="email"
                value={editEmail}
                onChange={(e) => setEditEmail(e.target.value)}
                className={inputCls}
              />
            </label>
            <label className="block text-sm font-medium">
              Província
              <select
                value={editProvince}
                onChange={(e) => setEditProvince(e.target.value as MozambiqueProvince)}
                className={inputCls}
              >
                {MOZAMBIQUE_PROVINCES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setEditingProfile(false)}>
                Cancelar
              </Button>
              <Button type="submit">
                Guardar
              </Button>
            </div>
          </form>
        </div>
      )}

      <DeleteAccountModal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={async () => {
          await deleteMyAccount();
          onLogout();
        }}
      />
      {toast && (
        <div
          role="status"
          className="fixed inset-x-4 bottom-6 z-50 mx-auto max-w-md rounded-xl bg-foreground px-4 py-3 text-center text-xs font-semibold text-background shadow-lg"
        >
          {toast}
        </div>
      )}
      <LegalModal doc={legalDoc} onClose={() => setLegalDoc(null)} />
    </div>
  );
}
