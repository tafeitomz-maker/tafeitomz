import { useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Coins,
  FileWarning,
  Lock,
  MapPin,
  Navigation,
  Phone,
  ShieldCheck,
  Star,
  Unlock,
} from "lucide-react";
import { Button } from "../ui/button";
import { ProJobRequest, ProProfileState, ProTabId, ProWalletTx } from "./types";

const formatMt = (v: number) => `${v.toLocaleString("pt-PT", { maximumFractionDigits: 2 })} MT`;

export function ProInicioTab({
  profile,
  jobs,
  onToggleAvailable,
  onUnlockJob,
  onNavigateTab,
}: {
  profile: ProProfileState;
  jobs: ProJobRequest[];
  onToggleAvailable: () => void;
  onUnlockJob: (jobId: string) => void;
  onNavigateTab: (tab: ProTabId) => void;
}) {
  const nearby = jobs.filter((j) => j.status === "disponivel");

  return (
    <div className="space-y-5 pb-8">
      {/* Disponibilidade */}
      <section className="rounded-3xl border bg-card p-5 shadow-xs">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">Painel Profissional</p>
            <h2 className="mt-1 text-xl font-extrabold tracking-tight">
              {profile.available ? "Disponível para pedidos" : "Modo indisponível"}
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Raio ativo: até {profile.workRadiusKm} km · {profile.selectedServices.length} categorias
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleAvailable}
            aria-pressed={profile.available}
            className={`h-8 w-14 shrink-0 rounded-full p-1 transition-colors cursor-pointer ${
              profile.available ? "bg-primary" : "bg-muted"
            }`}
          >
            <span
              className={`block size-6 rounded-full bg-white shadow transition-transform ${
                profile.available ? "translate-x-6" : "translate-x-0"
              }`}
            />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 border-t pt-4">
          <button
            type="button"
            onClick={() => onNavigateTab("carteira")}
            className="rounded-2xl bg-muted/50 p-3 text-left transition-colors hover:bg-muted cursor-pointer"
          >
            <p className="text-xs text-muted-foreground">Carteira</p>
            <p className="mt-0.5 flex items-center gap-1.5 text-lg font-extrabold">
              <Coins className="size-4 text-primary" />
              {formatMt(profile.balanceMt)}
            </p>
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab("perfil")}
            className="rounded-2xl bg-muted/50 p-3 text-left transition-colors hover:bg-muted cursor-pointer"
          >
            <p className="text-xs text-muted-foreground">Avaliação</p>
            <p className="mt-0.5 flex items-center gap-1 text-lg font-extrabold">
              <Star className="size-4 fill-amber text-amber" />
              {profile.rating.toFixed(1)} ({profile.reviewCount})
            </p>
          </button>
        </div>
      </section>

      {profile.identityStatus === "Não submetido" && (
        <div className="flex items-start justify-between gap-3 rounded-2xl border border-amber/40 bg-amber-50 p-4 text-sm text-foreground">
          <div className="flex items-start gap-3">
            <FileWarning className="mt-0.5 size-5 shrink-0 text-amber" />
            <div>
              <p className="font-bold">Verificação de identidade pendente</p>
              <p className="mt-0.5 text-xs text-amber-hover">
                Submeta o seu BI, passaporte ou DIRE no Perfil para ativar o selo verificado e receber todos os pedidos.
              </p>
            </div>
          </div>
          <Button type="button" size="sm" variant="outline" onClick={() => onNavigateTab("perfil")}>
            Verificar
          </Button>
        </div>
      )}

      {/* Pedidos perto de si */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-extrabold tracking-tight">Pedidos perto de si</h3>
          <span className="text-xs font-semibold text-muted-foreground">{nearby.length} disponíveis</span>
        </div>

        {!profile.available ? (
          <div className="rounded-3xl border border-dashed bg-card p-8 text-center text-sm text-muted-foreground">
            Ative a disponibilidade acima para receber e aceitar pedidos na sua zona.
          </div>
        ) : nearby.length === 0 ? (
          <div className="rounded-3xl border border-dashed bg-card p-8 text-center text-sm text-muted-foreground">
            Sem novos pedidos neste momento. Veja os seus trabalhos ativos na aba Trabalhos.
          </div>
        ) : (
          nearby.map((job) => {
            const canAccept = profile.balanceMt >= 0;
            return (
              <article key={job.id} className="rounded-3xl border bg-card p-5 shadow-xs">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="inline-block rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-accent-foreground">
                      {job.category}
                    </span>
                    <h4 className="mt-2 text-base font-extrabold">{job.title}</h4>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-muted px-2.5 py-1 text-xs font-bold">
                    <Coins className="size-3.5 text-primary" />
                    {job.estimatedValueMt ? formatMt(job.estimatedValueMt) : "A combinar"}
                  </span>
                </div>

                <p className="mt-2 text-sm text-muted-foreground">{job.description}</p>

                <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="size-3.5 text-primary" />
                    {job.neighborhood} · {job.distanceKm} km
                  </span>
                  <span>• {job.when}</span>
                  <span className="inline-flex items-center gap-1">
                    <Lock className="size-3" /> Contacto bloqueado
                  </span>
                </div>

                <div className="mt-4 flex items-center justify-between gap-3 border-t pt-3">
                  <span className="text-xs text-muted-foreground">Comissão de 7,5 % sobre o valor final</span>
                  <Button
                    type="button"
                    size="sm"
                    disabled={!canAccept}
                    onClick={() => onUnlockJob(job.id)}
                  >
                    <Unlock className="size-3.5" />
                    {canAccept ? "Aceitar pedido" : "Saldo em dívida"}
                  </Button>
                </div>
              </article>
            );
          })
        )}
      </section>
    </div>
  );
}

export function ProTrabalhosTab({
  jobs,
  onAdvanceStatus,
}: {
  jobs: ProJobRequest[];
  onAdvanceStatus: (jobId: string, nextStatus: ProJobRequest["status"]) => void;
}) {
  const activeJobs = jobs.filter((j) => j.unlocked && j.status !== "concluido");

  return (
    <div className="space-y-4 pb-8">
      <div>
        <h2 className="text-xl font-extrabold tracking-tight">Trabalhos</h2>
        <p className="text-xs text-muted-foreground">
          Contactos de clientes e serviços em execução. A partilha em tempo real termina à chegada.
        </p>
      </div>

      {activeJobs.length === 0 ? (
        <div className="rounded-3xl border border-dashed bg-card p-8 text-center text-sm text-muted-foreground">
          Ainda não tem trabalhos ativos. Aceite um pedido na aba Início para falar com o cliente.
        </div>
      ) : (
        activeJobs.map((job) => (
          <article key={job.id} className="rounded-3xl border bg-card p-5 shadow-xs space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-block rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-accent-foreground">
                  {job.category}
                </span>
                <h3 className="mt-2 text-base font-extrabold">{job.title}</h3>
              </div>
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                  job.status === "em_curso" || job.status === "a_caminho"
                    ? "bg-amber-50 text-amber-hover border border-amber-200"
                    : "bg-accent text-primary"
                }`}
              >
                {job.status === "desbloqueado"
                  ? "Desbloqueado"
                  : job.status === "a_caminho"
                    ? "A caminho"
                    : "Em execução"}
              </span>
            </div>

            <p className="text-sm text-muted-foreground">{job.description}</p>

            <div className="rounded-2xl bg-muted/50 p-3.5 text-sm space-y-1">
              <p className="font-bold text-foreground">{job.clientName ?? "Cliente em Maputo"}</p>
              <p className="flex items-center gap-1.5 text-xs font-semibold text-primary">
                <Phone className="size-3.5" />
                {job.clientPhone ?? ""}
              </p>
              <p className="text-xs text-muted-foreground">
                {job.neighborhood} · {job.distanceKm} km · {job.when}
              </p>
            </div>

            {job.status === "a_caminho" && (
              <div className="flex items-center gap-2 rounded-xl bg-accent/60 px-3 py-2 text-xs font-medium text-accent-foreground">
                <Navigation className="size-3.5 text-primary" />
                A partilhar localização em tempo real com o cliente até à chegada.
              </div>
            )}

            <div className="flex flex-wrap gap-2 pt-1">
              {job.status === "desbloqueado" && (
                <Button type="button" size="sm" onClick={() => onAdvanceStatus(job.id, "a_caminho")}>
                  <Navigation className="size-3.5" />
                  Estou a caminho
                </Button>
              )}
              {job.status === "a_caminho" && (
                <Button type="button" size="sm" onClick={() => onAdvanceStatus(job.id, "em_curso")}>
                  Cheguei · Iniciar serviço
                </Button>
              )}
              {job.status === "em_curso" && (
                <Button type="button" size="sm" onClick={() => onAdvanceStatus(job.id, "concluido")}>
                  <CheckCircle2 className="size-3.5" />
                  Pedir conclusão
                </Button>
              )}
            </div>
          </article>
        ))
      )}
    </div>
  );
}

export function ProCarteiraTab({
  balanceMt,
  transactions,
  onTopUp,
}: {
  balanceMt: number;
  transactions: ProWalletTx[];
  onTopUp: (amountMt: number, mpesaNumber: string) => Promise<void>;
}) {
  const [mpesaNumber, setMpesaNumber] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  const packs = [
    { priceMt: 300, label: "Carregamento Básico" },
    { priceMt: 650, label: "Carregamento Padrão" },
    { priceMt: 1350, label: "Carregamento Pro" },
  ];

  return (
    <div className="space-y-5 pb-8">
      <section className="rounded-3xl bg-primary p-6 text-primary-foreground shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wide opacity-85">Carteira TáFeito</p>
        <p className="mt-2 flex items-center gap-2 text-4xl font-extrabold tracking-tight">
          <Coins className="size-8" />
          {formatMt(balanceMt)}
        </p>
        <p className="mt-2 text-xs opacity-90">
          O saldo cobre a comissão de 7,5 % dos serviços pagos em dinheiro. Nos pagamentos por M-Pesa, a comissão é descontada antes de creditar o valor.
        </p>
      </section>

      <section className="rounded-3xl border bg-card p-5 shadow-xs space-y-4">
        <div>
          <h3 className="text-base font-extrabold">Carregar via M-Pesa</h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Escolha o valor a carregar. O saldo é creditado quando o pagamento M-Pesa for confirmado.
          </p>
        </div>

        <label className="block text-xs font-semibold text-muted-foreground">
          Número M-Pesa
          <div className="mt-1.5 flex gap-2">
            <span className="flex h-10 items-center rounded-lg border bg-muted px-3 text-xs font-bold text-foreground">
              +258
            </span>
            <input
              value={mpesaNumber}
              onChange={(e) => setMpesaNumber(e.target.value)}
              placeholder="84 123 4567"
              className="h-10 w-full rounded-lg border bg-card px-3 text-sm text-foreground"
            />
          </div>
        </label>

        <div className="grid gap-2.5 sm:grid-cols-3">
          {packs.map((p) => (
            <button
              key={p.priceMt}
              type="button"
              onClick={async () => {
                try {
                  await onTopUp(p.priceMt, mpesaNumber);
                  setNotice(
                    `Pedido de carregamento de ${p.priceMt} MT registado. O saldo é creditado quando o pagamento M-Pesa de +258 ${mpesaNumber} for confirmado.`,
                  );
                } catch (err) {
                  setNotice(err instanceof Error ? err.message : "Não foi possível registar o carregamento.");
                }
              }}
              className="rounded-2xl border p-3.5 text-left transition-colors hover:border-primary hover:bg-accent/40 cursor-pointer"
            >
              <p className="text-xs font-semibold text-muted-foreground">{p.label}</p>
              <p className="mt-1 text-lg font-extrabold text-foreground">{p.priceMt} MT</p>
              <p className="mt-0.5 text-xs font-bold text-primary">Carregar saldo</p>
            </button>
          ))}
        </div>

        {notice && (
          <p className="rounded-xl bg-accent/60 px-3 py-2 text-xs font-medium text-accent-foreground">{notice}</p>
        )}
      </section>

      <section className="rounded-3xl border bg-card p-5 shadow-xs">
        <h3 className="text-base font-extrabold">Movimentos recentes</h3>
        <ul className="mt-3 divide-y">
          {transactions.map((tx) => (
            <li key={tx.id} className="flex items-center justify-between gap-3 py-3 text-sm">
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`flex size-8 shrink-0 items-center justify-center rounded-xl ${
                    tx.amountMt >= 0 ? "bg-accent text-primary" : "bg-muted text-muted-foreground"
                  }`}
                >
                  {tx.amountMt >= 0 ? <ArrowDownLeft className="size-4" /> : <ArrowUpRight className="size-4" />}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-semibold">{tx.label}</p>
                  <p className="text-xs text-muted-foreground">{tx.date}</p>
                </div>
              </div>
              <span className={`shrink-0 font-bold ${tx.amountMt >= 0 ? "text-primary" : "text-foreground"}`}>
                {tx.amountMt >= 0 ? `+${formatMt(tx.amountMt)}` : formatMt(tx.amountMt)}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export function ProHistoricoTab({ jobs }: { jobs: ProJobRequest[] }) {
  const completed = jobs.filter((j) => j.status === "concluido");

  return (
    <div className="space-y-4 pb-8">
      <div>
        <h2 className="text-xl font-extrabold tracking-tight">Histórico</h2>
        <p className="text-xs text-muted-foreground">Serviços concluídos e avaliações reais recebidas.</p>
      </div>

      {completed.length === 0 ? (
        <div className="rounded-3xl border border-dashed bg-card p-8 text-center text-sm text-muted-foreground">
          Ainda não existem serviços concluídos neste histórico.
        </div>
      ) : (
        completed.map((job) => (
          <article key={job.id} className="rounded-3xl border bg-card p-5 shadow-xs space-y-2.5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-block rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">
                  {job.category} · {job.dateLabel ?? "Recente"}
                </span>
                <h3 className="mt-1.5 text-base font-extrabold">{job.title}</h3>
              </div>
              {job.estimatedValueMt && (
                <span className="shrink-0 text-sm font-extrabold text-primary">
                  {job.estimatedValueMt.toLocaleString("pt-PT")} MT
                </span>
              )}
            </div>

            <p className="text-xs text-muted-foreground">
              {job.neighborhood} · Cliente: {job.clientName ?? "Verificado"}
            </p>

            {job.rating && (
              <div className="rounded-2xl bg-muted/50 p-3 text-xs">
                <p className="flex items-center gap-1 font-bold text-foreground">
                  <ShieldCheck className="size-3.5 text-primary" />
                  Avaliação: {job.rating.toFixed(1)} ★
                </p>
                {job.review && <p className="mt-1 text-muted-foreground">«{job.review}»</p>}
              </div>
            )}
          </article>
        ))
      )}
    </div>
  );
}
