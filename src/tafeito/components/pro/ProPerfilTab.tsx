import { useState } from "react";
import {
  AlertTriangle,
  Award,
  BadgeCheck,
  Briefcase,
  Check,
  ChevronRight,
  Clock,
  DollarSign,
  Edit3,
  FileCheck,
  FileText,
  HelpCircle,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Phone,
  Shield,
  SlidersHorizontal,
  Sparkles,
  Star,
  Trash2,
  TrendingUp,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { Button } from "../ui/button";
import { LegalDocType, LegalModal } from "../auth/LegalModals";
import { ALL_PRO_SERVICES, ProProfileState } from "./types";

type SheetType =
  | null
  | "edit-main"
  | "switch-client"
  | "indicators"
  | "services"
  | "about"
  | "identity"
  | "certs"
  | "special"
  | "prices"
  | "zone"
  | "schedule"
  | "earnings"
  | "support"
  | "privacy-info"
  | "switch-account"
  | "logout"
  | "delete-account";

interface ProPerfilTabProps {
  profile: ProProfileState;
  onUpdateProfile: (updater: (prev: ProProfileState) => ProProfileState) => void;
  onLogout: () => void | Promise<void>;
  onAccountDeleted: () => Promise<void>;
  onSwitchAccount: () => Promise<void>;
  onSubmitIdentity: (docType: "BI" | "Passaporte" | "DIRE", docNumber: string, file: File) => Promise<void>;
  onAddCertificate: (title: string, type: "CV" | "Certificado", file: File | null) => Promise<void>;
  onRemoveCertificate: (id: string) => Promise<void>;
  onSwitchToClientMode?: () => void;
}

export function ProPerfilTab({
  profile,
  onUpdateProfile,
  onLogout,
  onAccountDeleted,
  onSwitchAccount,
  onSubmitIdentity,
  onAddCertificate,
  onRemoveCertificate,
  onSwitchToClientMode,
}: ProPerfilTabProps) {
  const [sheet, setSheet] = useState<SheetType>(null);
  const [legalDoc, setLegalDoc] = useState<LegalDocType>(null);
  const [clientModeToast, setClientModeToast] = useState<string | null>(null);

  // Edit main state
  const [editName, setEditName] = useState(profile.name);
  const [editPhone, setEditPhone] = useState(profile.phone);
  const [editEmail, setEditEmail] = useState(profile.email);

  // Services temp state
  const [tempServices, setTempServices] = useState<string[]>(profile.selectedServices);
  const [serviceSearch, setServiceSearch] = useState("");

  // About temp state
  const [tempAbout, setTempAbout] = useState(profile.aboutMe);

  // Identity temp state
  const [docType, setDocType] = useState<"BI" | "Passaporte" | "DIRE">(profile.identityDocType);
  const [docNumber, setDocNumber] = useState(profile.identityDocNumber);
  const [docFileName, setDocFileName] = useState("");
  const [docFile, setDocFile] = useState<File | null>(null);
  const [certFile, setCertFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [sheetError, setSheetError] = useState<string | null>(null);
  const errMsg = (err: unknown) => (err instanceof Error ? err.message : "Ocorreu um erro. Tente novamente.");

  // Certs temp state
  const [newCertTitle, setNewCertTitle] = useState("");
  const [newCertType, setNewCertType] = useState<"CV" | "Certificado">("Certificado");

  // Special requests temp state
  const [tempSpecialEnabled, setTempSpecialEnabled] = useState(profile.specialRequestsEnabled);
  const [tempSpecialCats, setTempSpecialCats] = useState<string[]>(profile.specialCategories);

  // Prices temp state
  const [tempPrices, setTempPrices] = useState<Record<string, string>>(profile.pricesByService);

  // Zone temp state
  const [tempRadius, setTempRadius] = useState(profile.workRadiusKm);
  const [tempZoneLabel, setTempZoneLabel] = useState(profile.workZoneLabel);

  // Schedule temp state
  const [tempSchedule, setTempSchedule] = useState(profile.schedule);

  // Support state
  const [supportMsg, setSupportMsg] = useState("");
  const [supportSent, setSupportSent] = useState(false);

  // Switch account state

  // Delete account confirm
  const [deleteConfirmText, setDeleteConfirmText] = useState("");

  const openSheet = (target: SheetType) => {
    setEditName(profile.name);
    setEditPhone(profile.phone);
    setEditEmail(profile.email);
    setTempServices(profile.selectedServices);
    setTempAbout(profile.aboutMe);
    setDocType(profile.identityDocType);
    setDocNumber(profile.identityDocNumber);
    setTempSpecialEnabled(profile.specialRequestsEnabled);
    setTempSpecialCats(profile.specialCategories);
    setTempPrices(profile.pricesByService);
    setTempRadius(profile.workRadiusKm);
    setTempZoneLabel(profile.workZoneLabel);
    setTempSchedule(profile.schedule);
    setSupportSent(false);
    setSupportMsg("");
    setDeleteConfirmText("");
    setDocFile(null);
    setDocFileName("");
    setCertFile(null);
    setSheetError(null);
    setBusy(false);
    setSheet(target);
  };

  const verificationBadgeColor =
    profile.identityStatus === "Verificado"
      ? "bg-amber-50 text-amber-hover border border-amber-200"
      : profile.identityStatus === "Em verificação"
        ? "bg-amber-100 text-amber-hover"
        : "bg-amber-50/70 text-amber-hover";

  const specialOptions = ["Urgência 24h", "Fim de semana", "Feriados", "Deslocação fora do raio"];

  return (
    <div className="space-y-6 pb-8">
      {clientModeToast && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-primary/30 bg-accent/60 px-4 py-3 text-xs font-medium text-foreground">
          <span>{clientModeToast}</span>
          <button
            type="button"
            onClick={() => setClientModeToast(null)}
            className="font-bold text-primary hover:underline cursor-pointer"
          >
            Fechar
          </button>
        </div>
      )}

      {/* 1. Dados Principais */}
      <section className="rounded-3xl border bg-card p-5 shadow-xs">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary text-lg font-extrabold text-primary-foreground">
              {profile.name
                .split(" ")
                .slice(0, 2)
                .map((p) => p[0])
                .join("")
                .toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-primary">Dados Principais</p>
              <h2 className="truncate text-lg font-extrabold tracking-tight">{profile.name}</h2>
            </div>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={() => openSheet("edit-main")}>
            <Edit3 className="size-3.5" />
            Editar
          </Button>
        </div>

        <dl className="mt-4 grid gap-2.5 border-t pt-4 text-sm">
          <div className="flex items-center gap-2.5 text-muted-foreground">
            <Phone className="size-4 shrink-0 text-primary" />
            <dt className="sr-only">Telefone</dt>
            <dd className="font-medium text-foreground">{profile.phone}</dd>
          </div>
          <div className="flex items-center gap-2.5 text-muted-foreground">
            <Mail className="size-4 shrink-0 text-primary" />
            <dt className="sr-only">Email</dt>
            <dd className="truncate font-medium text-foreground">{profile.email || "Sem email associado"}</dd>
          </div>
        </dl>
      </section>

      {/* 2. Modo da App */}
      <section className="rounded-3xl border bg-card p-5 shadow-xs">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Modo da App</p>
        <button
          type="button"
          onClick={() => openSheet("switch-client")}
          className="mt-3 flex w-full items-center justify-between gap-4 rounded-2xl border bg-muted/40 p-4 text-left transition-colors hover:bg-muted cursor-pointer"
        >
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
              <Users className="size-5" />
            </span>
            <div>
              <p className="font-bold text-foreground">Mudar para modo cliente</p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                Pedir um serviço com a mesma conta. Continua a receber pedidos se estiver disponível
              </p>
            </div>
          </div>
          <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
        </button>
      </section>

      {/* 3. Confiança e Reputação */}
      <section className="rounded-3xl border bg-card p-5 shadow-xs">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Confiança e Reputação</p>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${verificationBadgeColor}`}>
            <FileCheck className="size-3.5" />
            Estado: {profile.identityStatus === "Não submetido" ? "Em verificação / pendente" : profile.identityStatus}
          </span>

          {profile.phoneVerified && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
              <BadgeCheck className="size-3.5 text-primary" />
              Telefone verificado
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => openSheet("indicators")}
          className="mt-4 block w-full rounded-2xl border bg-muted/35 p-4 text-left transition-colors hover:bg-muted/70 cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-foreground">Os meus indicadores</span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
              Ver avaliações <ChevronRight className="size-3.5" />
            </span>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-card p-2.5 border">
              <p className="flex items-center justify-center gap-1 text-base font-extrabold">
                <Star className="size-4 fill-amber text-amber" />
                {profile.rating.toFixed(1)}
              </p>
              <p className="text-[11px] text-muted-foreground">Avaliação média</p>
            </div>
            <div className="rounded-xl bg-card p-2.5 border">
              <p className="text-base font-extrabold">{profile.reviewCount}</p>
              <p className="text-[11px] text-muted-foreground">Avaliações</p>
            </div>
            <div className="rounded-xl bg-card p-2.5 border">
              <p className="text-base font-extrabold">{profile.completedCount}</p>
              <p className="text-[11px] text-muted-foreground">Serviços feitos</p>
            </div>
          </div>
        </button>
      </section>

      {/* 4. Serviços que presto */}
      <section className="rounded-3xl border bg-card p-5 shadow-xs">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Serviços que presto</p>
            <p className="mt-0.5 text-sm font-bold text-primary">
              {profile.selectedServices.length} de {ALL_PRO_SERVICES.length} serviços selecionados
            </p>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={() => openSheet("services")}>
            Alterar
          </Button>
        </div>

        <div className="mt-3.5 flex flex-wrap gap-2">
          {profile.selectedServices.length > 0 ? (
            profile.selectedServices.map((cat) => (
              <span
                key={cat}
                className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-3 py-1.5 text-xs font-semibold text-accent-foreground"
              >
                <Check className="size-3.5 text-primary" />
                {cat}
              </span>
            ))
          ) : (
            <p className="text-xs text-muted-foreground">Nenhuma categoria selecionada.</p>
          )}
        </div>
      </section>

      {/* 5. Sobre mim */}
      <section className="rounded-3xl border bg-card p-5 shadow-xs">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Sobre mim</p>
          <Button type="button" variant="outline" size="sm" onClick={() => openSheet("about")}>
            <Edit3 className="size-3.5" />
            Escrever
          </Button>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          {profile.aboutMe.trim()
            ? profile.aboutMe
            : "Apresente a sua experiência, ferramentas e cuidado no atendimento aos clientes."}
        </p>
      </section>

      {/* 6. Secção Trabalho */}
      <section className="rounded-3xl border bg-card p-5 shadow-xs">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Trabalho</p>
        <div className="mt-3 divide-y">
          <MenuRow
            icon={<FileCheck className="size-4 text-primary" />}
            title="Verificação de identidade"
            subtitle="BI, passaporte ou DIRE para receber pedidos"
            badge={profile.identityStatus}
            onClick={() => openSheet("identity")}
          />
          <MenuRow
            icon={<Award className="size-4 text-primary" />}
            title="CV e certificações"
            subtitle="Documentos que alguns serviços exigem"
            badge={`${profile.certs.length}`}
            onClick={() => openSheet("certs")}
          />
          <MenuRow
            icon={<Sparkles className="size-4 text-primary" />}
            title="Pedidos especiais"
            subtitle="Ativar/desativar e gerir categorias"
            badge={profile.specialRequestsEnabled ? "Ativo" : "Desativado"}
            onClick={() => openSheet("special")}
          />
          <MenuRow
            icon={<DollarSign className="size-4 text-primary" />}
            title="Preços"
            subtitle="Definir o que cobra em cada serviço"
            onClick={() => openSheet("prices")}
          />
          <MenuRow
            icon={<MapPin className="size-4 text-primary" />}
            title="Zona de trabalho"
            subtitle={`Até ${profile.workRadiusKm} km · ${profile.workZoneLabel}`}
            onClick={() => openSheet("zone")}
          />
          <MenuRow
            icon={<Clock className="size-4 text-primary" />}
            title="Horário"
            subtitle="Definir disponibilidade de horário"
            onClick={() => openSheet("schedule")}
          />
          <MenuRow
            icon={<TrendingUp className="size-4 text-primary" />}
            title="Ganhos"
            subtitle="Resumo de ganhos e desempenho"
            badge={`${profile.monthEarningsMt.toLocaleString("pt-PT")} MT`}
            onClick={() => openSheet("earnings")}
          />
        </div>
      </section>

      {/* 7. Secção Conta */}
      <section className="rounded-3xl border bg-card p-5 shadow-xs">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Conta</p>
        <div className="mt-3 divide-y">
          <MenuRow
            icon={<HelpCircle className="size-4 text-primary" />}
            title="Ajuda e suporte"
            subtitle="Fale com a equipa TáFeito"
            onClick={() => openSheet("support")}
          />
          <MenuRow
            icon={<Shield className="size-4 text-primary" />}
            title="Privacidade"
            subtitle="Informação sobre partilha de localização durante o serviço"
            onClick={() => openSheet("privacy-info")}
          />
          <MenuRow
            icon={<FileText className="size-4 text-primary" />}
            title="Termos de utilização"
            subtitle="Regras de utilização da plataforma"
            onClick={() => setLegalDoc("terms")}
          />
          <MenuRow
            icon={<UserPlus className="size-4 text-primary" />}
            title="Mudar de conta"
            subtitle="Adicionar outra conta"
            onClick={() => openSheet("switch-account")}
          />
          <MenuRow
            icon={<LogOut className="size-4 text-foreground" />}
            title="Terminar sessão"
            onClick={() => openSheet("logout")}
          />
          <MenuRow
            icon={<Trash2 className="size-4 text-destructive" />}
            title="Eliminar conta"
            danger
            onClick={() => openSheet("delete-account")}
          />
        </div>
      </section>

      {/* Modais das ações de Perfil */}
      {sheet && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/55 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setSheet(null)}
        >
          <div
            className="max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border bg-card p-6 text-card-foreground shadow-2xl sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            {sheet === "edit-main" && (
              <form
                className="space-y-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  onUpdateProfile((prev) => ({
                    ...prev,
                    name: editName.trim() || prev.name,
                    phone: editPhone.trim() || prev.phone,
                    email: editEmail.trim(),
                  }));
                  setSheet(null);
                }}
              >
                <ModalHeader title="Editar Dados Principais" onClose={() => setSheet(null)} />
                <label className="block text-sm font-medium">
                  Nome completo
                  <input
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-lg border bg-card px-3 text-sm"
                  />
                </label>
                <label className="block text-sm font-medium">
                  Telefone
                  <input
                    required
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-lg border bg-card px-3 text-sm"
                  />
                </label>
                <label className="block text-sm font-medium">
                  Email
                  <input
                    type="email"
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-lg border bg-card px-3 text-sm"
                  />
                </label>
                <div className="flex justify-end gap-2 pt-2">
                  <Button type="button" variant="outline" onClick={() => setSheet(null)}>
                    Cancelar
                  </Button>
                  <Button type="submit">Guardar alterações</Button>
                </div>
              </form>
            )}

            {sheet === "switch-client" && (
              <div className="space-y-4">
                <ModalHeader title="Mudar para modo cliente" onClose={() => setSheet(null)} />
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Pedir um serviço com a mesma conta. Continua a receber pedidos se estiver disponível.
                </p>
                <div className="rounded-2xl bg-muted/60 p-4 text-xs text-muted-foreground">
                  <p className="font-semibold text-foreground">Perfil 2: Profissional isolado</p>
                  <p className="mt-1">
                    O fluxo exclusivo do Profissional permanece ativo nesta sessão. Quando pretender pedir um serviço, utilize o acesso de Cliente na página principal.
                  </p>
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setSheet(null)}>
                    Ficar em Profissional
                  </Button>
                  <Button
                    type="button"
                    onClick={() => {
                      setSheet(null);
                      if (onSwitchToClientMode) {
                        onSwitchToClientMode();
                      } else {
                        setClientModeToast(
                          "Preferência registada: continua a receber pedidos enquanto estiver disponível.",
                        );
                      }
                    }}
                  >
                    Mudar para modo cliente
                  </Button>
                </div>
              </div>
            )}

            {sheet === "indicators" && (
              <div className="space-y-4">
                <ModalHeader title="Os meus indicadores" onClose={() => setSheet(null)} />
                <div className="grid grid-cols-3 gap-2.5 text-center">
                  <div className="rounded-2xl border p-3">
                    <p className="text-xl font-extrabold text-primary">{profile.metrics.qualidade.toFixed(1)}</p>
                    <p className="text-xs text-muted-foreground">Qualidade</p>
                  </div>
                  <div className="rounded-2xl border p-3">
                    <p className="text-xl font-extrabold text-primary">{profile.metrics.pontualidade.toFixed(1)}</p>
                    <p className="text-xs text-muted-foreground">Pontualidade</p>
                  </div>
                  <div className="rounded-2xl border p-3">
                    <p className="text-xl font-extrabold text-primary">{profile.metrics.atendimento.toFixed(1)}</p>
                    <p className="text-xs text-muted-foreground">Atendimento</p>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">
                  Os indicadores são calculados a partir de avaliações e serviços reais concluídos em Maputo.
                </p>
                <div className="space-y-2.5">
                  <div className="rounded-2xl border p-3.5 text-sm">
                    <div className="flex items-center justify-between font-bold">
                      <span>Mário Sitoe · Limpeza</span>
                      <span className="text-amber">5.0 ★</span>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">«Muito pontual e deixou tudo impecável.»</p>
                  </div>
                  <div className="rounded-2xl border p-3.5 text-sm">
                    <div className="flex items-center justify-between font-bold">
                      <span>Sara Tembe · Manutenção geral</span>
                      <span className="text-amber">5.0 ★</span>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">«Serviço rápido e preço justo.»</p>
                  </div>
                </div>
              </div>
            )}

            {sheet === "services" && (
              <div className="space-y-4">
                <ModalHeader title="Serviços que presto" onClose={() => setSheet(null)} />
                <p className="text-xs text-muted-foreground">
                  Só recebe pedidos próximos das categorias selecionadas abaixo ({tempServices.length} de {ALL_PRO_SERVICES.length} selecionados).
                </p>
                <input
                  type="search"
                  value={serviceSearch}
                  onChange={(e) => setServiceSearch(e.target.value)}
                  placeholder={`Pesquisar entre ${ALL_PRO_SERVICES.length} serviços...`}
                  className="h-10 w-full rounded-xl border bg-card px-3 text-sm"
                />
                <div className="grid max-h-64 grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2">
                  {ALL_PRO_SERVICES.filter((cat) =>
                    cat.toLowerCase().includes(serviceSearch.trim().toLowerCase()),
                  ).map((cat) => {
                    const active = tempServices.includes(cat);
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() =>
                          setTempServices((prev) =>
                            prev.includes(cat) ? prev.filter((item) => item !== cat) : [...prev, cat],
                          )
                        }
                        className={`flex items-center justify-between rounded-2xl border p-3 text-left text-xs font-semibold transition-colors cursor-pointer ${
                          active ? "border-primary bg-accent/50 text-foreground" : "bg-card text-muted-foreground"
                        }`}
                      >
                        <span className="truncate pr-2">{cat}</span>
                        {active && <Check className="size-4 shrink-0 text-primary" />}
                      </button>
                    );
                  })}
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <Button type="button" variant="outline" onClick={() => setSheet(null)}>
                    Cancelar
                  </Button>
                  <Button
                    type="button"
                    onClick={() => {
                      onUpdateProfile((prev) => ({ ...prev, selectedServices: tempServices }));
                      setSheet(null);
                    }}
                  >
                    Guardar ({tempServices.length})
                  </Button>
                </div>
              </div>
            )}

            {sheet === "about" && (
              <form
                className="space-y-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  onUpdateProfile((prev) => ({ ...prev, aboutMe: tempAbout }));
                  setSheet(null);
                }}
              >
                <ModalHeader title="Sobre mim" onClose={() => setSheet(null)} />
                <p className="text-xs text-muted-foreground">
                  Conte aos clientes a sua experiência, anos de trabalho e garantias do seu serviço.
                </p>
                <textarea
                  rows={5}
                  value={tempAbout}
                  onChange={(e) => setTempAbout(e.target.value)}
                  placeholder="Ex.: Técnico com 7 anos de experiência em canalização e eletricidade residencial em Maputo..."
                  className="w-full rounded-xl border bg-card p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setSheet(null)}>
                    Cancelar
                  </Button>
                  <Button type="submit">Guardar apresentação</Button>
                </div>
              </form>
            )}

            {sheet === "identity" && (
              <form
                className="space-y-4"
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!docFile) {
                    setSheetError("Anexe a fotografia ou o PDF do documento.");
                    return;
                  }
                  setBusy(true);
                  setSheetError(null);
                  try {
                    await onSubmitIdentity(docType, docNumber, docFile);
                    setSheet(null);
                  } catch (err) {
                    setSheetError(errMsg(err));
                  } finally {
                    setBusy(false);
                  }
                }}
              >
                <ModalHeader title="Verificação de identidade" onClose={() => setSheet(null)} />
                <div className="rounded-xl bg-muted/60 p-3 text-xs text-muted-foreground">
                  Estado atual: <b className="text-foreground">{profile.identityStatus}</b>. Os documentos ficam numa área privada dos servidores TáFeito e nunca são mostrados aos clientes.
                </div>
                <label className="block text-sm font-medium">
                  Tipo de documento
                  <select
                    value={docType}
                    onChange={(e) => setDocType(e.target.value as "BI" | "Passaporte" | "DIRE")}
                    className="mt-1.5 h-11 w-full rounded-lg border bg-card px-3 text-sm"
                  >
                    <option value="BI">Bilhete de Identidade (BI)</option>
                    <option value="Passaporte">Passaporte</option>
                    <option value="DIRE">DIRE</option>
                  </select>
                </label>
                <label className="block text-sm font-medium">
                  Número do documento
                  <input
                    required
                    value={docNumber}
                    onChange={(e) => setDocNumber(e.target.value)}
                    placeholder="Ex.: 110100123456A"
                    className="mt-1.5 h-11 w-full rounded-lg border bg-card px-3 text-sm"
                  />
                </label>
                <label className="block text-sm font-medium">
                  Fotografia do documento
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(e) => {
                      const f = e.target.files?.[0] ?? null;
                      setDocFile(f);
                      setDocFileName(f?.name ?? "");
                    }}
                    className="mt-1.5 block w-full text-xs text-muted-foreground file:mr-3 file:rounded-lg file:border-0 file:bg-accent file:px-3 file:py-2 file:text-xs file:font-semibold file:text-accent-foreground"
                  />
                  {docFileName && <span className="mt-1 block text-xs text-primary">Selecionado: {docFileName}</span>}
                </label>
                {sheetError && <p className="text-xs font-medium text-destructive">{sheetError}</p>}
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setSheet(null)}>
                    Cancelar
                  </Button>
                  <Button type="submit" disabled={busy}>
                    {busy ? "A enviar…" : "Submeter para verificação"}
                  </Button>
                </div>
              </form>
            )}

            {sheet === "certs" && (
              <div className="space-y-4">
                <ModalHeader title="CV e certificações" onClose={() => setSheet(null)} />
                <p className="text-xs text-muted-foreground">
                  Documentos que alguns serviços exigem para mostrar um selo no perfil.
                </p>
                <ul className="space-y-2">
                  {profile.certs.map((c) => (
                    <li key={c.id} className="flex items-center justify-between rounded-2xl border p-3 text-sm">
                      <div>
                        <p className="font-semibold">{c.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {c.type} · {c.status}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await onRemoveCertificate(c.id);
                          } catch (err) {
                            setSheetError(errMsg(err));
                          }
                        }}
                        className="text-xs font-semibold text-destructive hover:underline cursor-pointer"
                      >
                        Remover
                      </button>
                    </li>
                  ))}
                </ul>
                <form
                  className="space-y-3 border-t pt-4"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!newCertTitle.trim()) return;
                    setBusy(true);
                    setSheetError(null);
                    try {
                      await onAddCertificate(newCertTitle, newCertType, certFile);
                      setNewCertTitle("");
                      setCertFile(null);
                    } catch (err) {
                      setSheetError(errMsg(err));
                    } finally {
                      setBusy(false);
                    }
                  }}
                >
                  <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Adicionar documento</p>
                  <div className="grid grid-cols-3 gap-2">
                    <select
                      value={newCertType}
                      onChange={(e) => setNewCertType(e.target.value as "CV" | "Certificado")}
                      className="h-10 rounded-lg border bg-card px-2 text-xs font-medium"
                    >
                      <option value="Certificado">Certificado</option>
                      <option value="CV">CV</option>
                    </select>
                    <input
                      value={newCertTitle}
                      onChange={(e) => setNewCertTitle(e.target.value)}
                      placeholder="Nome do certificado ou CV"
                      className="col-span-2 h-10 rounded-lg border bg-card px-3 text-sm"
                    />
                  </div>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(e) => setCertFile(e.target.files?.[0] ?? null)}
                    className="block w-full text-xs text-muted-foreground file:mr-3 file:rounded-lg file:border-0 file:bg-accent file:px-3 file:py-2 file:text-xs file:font-semibold file:text-accent-foreground"
                  />
                  {sheetError && <p className="text-xs font-medium text-destructive">{sheetError}</p>}
                  <Button type="submit" size="sm" className="w-full" disabled={busy}>
                    {busy ? "A enviar…" : "Adicionar documento"}
                  </Button>
                </form>
              </div>
            )}

            {sheet === "special" && (
              <div className="space-y-4">
                <ModalHeader title="Pedidos especiais" onClose={() => setSheet(null)} />
                <div className="flex items-center justify-between rounded-2xl border p-4">
                  <div>
                    <p className="font-bold text-sm">Receber pedidos especiais</p>
                    <p className="text-xs text-muted-foreground">Urgências e horários diferenciados</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTempSpecialEnabled((v) => !v)}
                    aria-pressed={tempSpecialEnabled}
                    className={`h-7 w-12 rounded-full p-1 transition-colors cursor-pointer ${
                      tempSpecialEnabled ? "bg-primary" : "bg-muted"
                    }`}
                  >
                    <span
                      className={`block size-5 rounded-full bg-white shadow transition-transform ${
                        tempSpecialEnabled ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
                <div className="space-y-2">
                  {specialOptions.map((opt) => {
                    const active = tempSpecialCats.includes(opt);
                    return (
                      <label
                        key={opt}
                        className="flex items-center justify-between rounded-xl border p-3 text-sm cursor-pointer"
                      >
                        <span className="font-medium">{opt}</span>
                        <input
                          type="checkbox"
                          checked={active}
                          disabled={!tempSpecialEnabled}
                          onChange={() =>
                            setTempSpecialCats((prev) =>
                              prev.includes(opt) ? prev.filter((i) => i !== opt) : [...prev, opt],
                            )
                          }
                          className="size-4 accent-primary"
                        />
                      </label>
                    );
                  })}
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setSheet(null)}>
                    Cancelar
                  </Button>
                  <Button
                    type="button"
                    onClick={() => {
                      onUpdateProfile((prev) => ({
                        ...prev,
                        specialRequestsEnabled: tempSpecialEnabled,
                        specialCategories: tempSpecialCats,
                      }));
                      setSheet(null);
                    }}
                  >
                    Guardar
                  </Button>
                </div>
              </div>
            )}

            {sheet === "prices" && (
              <form
                className="space-y-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  onUpdateProfile((prev) => ({ ...prev, pricesByService: tempPrices }));
                  setSheet(null);
                }}
              >
                <ModalHeader title="Preços por serviço" onClose={() => setSheet(null)} />
                <p className="text-xs text-muted-foreground">
                  Defina uma referência do que cobra em cada serviço. O orçamento final é sempre combinado com o cliente.
                </p>
                <div className="space-y-3">
                  {profile.selectedServices.map((cat) => (
                    <label key={cat} className="block text-sm font-medium">
                      {cat}
                      <input
                        value={tempPrices[cat] ?? ""}
                        onChange={(e) => setTempPrices((prev) => ({ ...prev, [cat]: e.target.value }))}
                        placeholder="Ex.: 500 MT/hora ou A combinar"
                        className="mt-1 h-10 w-full rounded-lg border bg-card px-3 text-sm"
                      />
                    </label>
                  ))}
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setSheet(null)}>
                    Cancelar
                  </Button>
                  <Button type="submit">Guardar preços</Button>
                </div>
              </form>
            )}

            {sheet === "zone" && (
              <form
                className="space-y-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  onUpdateProfile((prev) => ({
                    ...prev,
                    workRadiusKm: tempRadius,
                    workZoneLabel: tempZoneLabel.trim() || prev.workZoneLabel,
                  }));
                  setSheet(null);
                }}
              >
                <ModalHeader title="Zona de trabalho" onClose={() => setSheet(null)} />
                <div>
                  <div className="flex items-center justify-between text-sm font-semibold">
                    <span>Raio de atuação</span>
                    <span className="text-primary">Até {tempRadius} km</span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={30}
                    step={1}
                    value={tempRadius}
                    onChange={(e) => setTempRadius(Number(e.target.value))}
                    className="mt-3 w-full accent-primary"
                  />
                  <div className="mt-1 flex justify-between text-[11px] text-muted-foreground">
                    <span>2 km</span>
                    <span>10 km</span>
                    <span>20 km</span>
                    <span>30 km</span>
                  </div>
                </div>
                <label className="block text-sm font-medium">
                  Zonas / Bairros principais
                  <input
                    value={tempZoneLabel}
                    onChange={(e) => setTempZoneLabel(e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-lg border bg-card px-3 text-sm"
                  />
                </label>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setSheet(null)}>
                    Cancelar
                  </Button>
                  <Button type="submit">Guardar zona</Button>
                </div>
              </form>
            )}

            {sheet === "schedule" && (
              <form
                className="space-y-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  onUpdateProfile((prev) => ({ ...prev, schedule: tempSchedule }));
                  setSheet(null);
                }}
              >
                <ModalHeader title="Horário de disponibilidade" onClose={() => setSheet(null)} />
                <div className="space-y-2.5">
                  {tempSchedule.map((item, idx) => (
                    <div key={item.day} className="flex items-center justify-between gap-2 rounded-xl border p-3 text-sm">
                      <label className="flex items-center gap-2.5 font-medium cursor-pointer">
                        <input
                          type="checkbox"
                          checked={item.enabled}
                          onChange={(e) =>
                            setTempSchedule((prev) =>
                              prev.map((d, i) => (i === idx ? { ...d, enabled: e.target.checked } : d)),
                            )
                          }
                          className="size-4 accent-primary"
                        />
                        <span>{item.label}</span>
                      </label>
                      {item.enabled ? (
                        <div className="flex items-center gap-1.5 text-xs">
                          <input
                            type="time"
                            value={item.start}
                            onChange={(e) =>
                              setTempSchedule((prev) =>
                                prev.map((d, i) => (i === idx ? { ...d, start: e.target.value } : d)),
                              )
                            }
                            className="rounded-md border px-1.5 py-1"
                          />
                          <span>–</span>
                          <input
                            type="time"
                            value={item.end}
                            onChange={(e) =>
                              setTempSchedule((prev) =>
                                prev.map((d, i) => (i === idx ? { ...d, end: e.target.value } : d)),
                              )
                            }
                            className="rounded-md border px-1.5 py-1"
                          />
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">Indisponível</span>
                      )}
                    </div>
                  ))}
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setSheet(null)}>
                    Cancelar
                  </Button>
                  <Button type="submit">Guardar horário</Button>
                </div>
              </form>
            )}

            {sheet === "earnings" && (
              <div className="space-y-4">
                <ModalHeader title="Ganhos e desempenho" onClose={() => setSheet(null)} />
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-primary p-4 text-primary-foreground">
                    <p className="text-xs opacity-85">Este mês</p>
                    <p className="mt-1 text-2xl font-extrabold">{profile.monthEarningsMt.toLocaleString("pt-PT")} MT</p>
                  </div>
                  <div className="rounded-2xl border bg-muted/40 p-4">
                    <p className="text-xs text-muted-foreground">Total acumulado</p>
                    <p className="mt-1 text-2xl font-extrabold">{profile.totalEarningsMt.toLocaleString("pt-PT")} MT</p>
                  </div>
                </div>
                <div className="rounded-2xl border p-4 text-sm space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Serviços concluídos</span>
                    <span className="font-bold">{profile.completedCount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Comissão cobrada sobre serviços</span>
                    <span className="font-bold text-primary">7,5% (92,5% para si)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Avaliação média</span>
                    <span className="font-bold">{profile.rating.toFixed(1)} ★</span>
                  </div>
                </div>
              </div>
            )}

            {sheet === "support" && (
              <div className="space-y-4">
                <ModalHeader title="Ajuda e suporte" onClose={() => setSheet(null)} />
                <p className="text-sm text-muted-foreground">
                  Fale com a equipa TáFeito para dúvidas sobre pedidos, carteira ou disputas.
                </p>
                <div className="rounded-2xl border p-4 text-sm">
                  <a href="mailto:tafeitomz@gmail.com" className="block font-bold text-primary hover:underline">
                    tafeitomz@gmail.com
                  </a>
                  <p className="mt-1 font-semibold">
                    <a href="tel:+258879251295" className="hover:text-primary">+258 879251295</a>
                    <span aria-hidden="true">/</span>
                    <a href="tel:+258852251295" className="hover:text-primary">852251295</a>
                  </p>
                </div>
                {supportSent ? (
                  <div className="rounded-2xl bg-accent/60 p-4 text-sm font-medium text-accent-foreground">
                    Mensagem enviada para a equipa TáFeito. Responderemos em breve ou através de{" "}
                    <a href="mailto:tafeitomz@gmail.com" className="font-bold hover:underline">tafeitomz@gmail.com</a>.
                  </div>
                ) : (
                  <form
                    className="space-y-3"
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (supportMsg.trim()) setSupportSent(true);
                    }}
                  >
                    <textarea
                      required
                      rows={4}
                      value={supportMsg}
                      onChange={(e) => setSupportMsg(e.target.value)}
                      placeholder="Descreva a sua dúvida ou problema..."
                      className="w-full rounded-xl border bg-card p-3 text-sm"
                    />
                    <Button type="submit" className="w-full">
                      Enviar à equipa TáFeito
                    </Button>
                  </form>
                )}
              </div>
            )}

            {sheet === "privacy-info" && (
              <div className="space-y-4">
                <ModalHeader title="Privacidade" onClose={() => setSheet(null)} />
                <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
                  <div className="flex items-start gap-3 rounded-2xl bg-muted/50 p-4">
                    <Lock className="mt-0.5 size-5 shrink-0 text-primary" />
                    <div>
                      <p className="font-bold text-foreground">Partilha de localização durante o serviço</p>
                      <p className="mt-1 text-xs">
                        Enquanto está disponível, usamos a localização para encontrar pedidos perto de si. Durante um serviço, desde que toca em «Estou a caminho» até chegar, a sua posição em tempo real é mostrada ao cliente e termina automaticamente à chegada. Os pontos do percurso são guardados por 30 dias para suporte e disputas e depois apagados.
                      </p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    onClick={() => {
                      setSheet(null);
                      setLegalDoc("privacy");
                    }}
                  >
                    Ler Política de Privacidade completa
                  </Button>
                </div>
              </div>
            )}

            {sheet === "switch-account" && (
              <div className="space-y-4">
                <ModalHeader title="Mudar de conta" onClose={() => setSheet(null)} />
                <p className="text-xs text-muted-foreground">
                  Vamos terminar a sessão desta conta para poder entrar com outra conta de profissional.
                </p>
                {sheetError && <p className="text-xs font-medium text-destructive">{sheetError}</p>}
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setSheet(null)}>
                    Cancelar
                  </Button>
                  <Button
                    type="button"
                    disabled={busy}
                    onClick={async () => {
                      setBusy(true);
                      try {
                        await onSwitchAccount();
                        setSheet(null);
                      } catch (err) {
                        setSheetError(errMsg(err));
                      } finally {
                        setBusy(false);
                      }
                    }}
                  >
                    Entrar com outra conta
                  </Button>
                </div>
              </div>
            )}

            {sheet === "logout" && (
              <div className="space-y-4">
                <ModalHeader title="Terminar sessão" onClose={() => setSheet(null)} />
                <p className="text-sm text-muted-foreground">
                  Tem a certeza que pretende terminar a sessão desta conta profissional?
                </p>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setSheet(null)}>
                    Cancelar
                  </Button>
                  <Button
                    type="button"
                    onClick={() => {
                      setSheet(null);
                      onLogout();
                    }}
                  >
                    Terminar sessão
                  </Button>
                </div>
              </div>
            )}

            {sheet === "delete-account" && (
              <div className="space-y-4">
                <ModalHeader title="Eliminar conta" onClose={() => setSheet(null)} />
                <div className="flex items-start gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-xs text-muted-foreground">
                  <AlertTriangle className="mt-0.5 size-5 shrink-0 text-destructive" />
                  <p>
                    Ao eliminar a sua conta, os dados pessoais, documento de identificação, CV e certificados são apagados (exceto registos financeiros exigidos por lei). Esta ação é permanente.
                  </p>
                </div>
                <label className="block text-xs font-medium text-muted-foreground">
                  Escreva <b className="text-foreground">ELIMINAR</b> para confirmar
                  <input
                    value={deleteConfirmText}
                    onChange={(e) => setDeleteConfirmText(e.target.value)}
                    className="mt-1.5 h-10 w-full rounded-lg border bg-card px-3 text-sm text-foreground"
                  />
                </label>
                {sheetError && <p className="text-xs font-medium text-destructive">{sheetError}</p>}
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setSheet(null)}>
                    Cancelar
                  </Button>
                  <Button
                    type="button"
                    variant="destructive"
                    disabled={busy || deleteConfirmText.trim().toUpperCase() !== "ELIMINAR"}
                    onClick={async () => {
                      setBusy(true);
                      setSheetError(null);
                      try {
                        await onAccountDeleted();
                        setSheet(null);
                      } catch (err) {
                        setSheetError(errMsg(err));
                      } finally {
                        setBusy(false);
                      }
                    }}
                  >
                    {busy ? "A eliminar…" : "Eliminar conta"}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <LegalModal doc={legalDoc} onClose={() => setLegalDoc(null)} />
    </div>
  );
}

function ModalHeader({ title, onClose }: { title: string; onClose: () => void }) {
  return (
    <div className="flex items-center justify-between border-b pb-3">
      <h3 className="text-lg font-extrabold tracking-tight">{title}</h3>
      <Button type="button" variant="ghost" size="icon" onClick={onClose} aria-label="Fechar">
        <X className="size-4" />
      </Button>
    </div>
  );
}

function MenuRow({
  icon,
  title,
  subtitle,
  badge,
  danger,
  onClick,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  badge?: string;
  danger?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center justify-between gap-3 py-3.5 text-left transition-colors hover:bg-muted/40 first:pt-2 last:pb-1 cursor-pointer"
    >
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-muted/70">{icon}</span>
        <div className="min-w-0">
          <p className={`truncate text-sm font-semibold ${danger ? "text-destructive" : "text-foreground"}`}>{title}</p>
          {subtitle && <p className="truncate text-xs text-muted-foreground">{subtitle}</p>}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {badge && (
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-semibold text-muted-foreground">
            {badge}
          </span>
        )}
        <ChevronRight className="size-4 text-muted-foreground" />
      </div>
    </button>
  );
}
