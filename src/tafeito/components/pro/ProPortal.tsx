import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Briefcase, Clock, Coins, Home, User } from "lucide-react";
import { Logo } from "../landing/Logo";
import { Button } from "../ui/button";
import {
  acceptRequest,
  addCertificate,
  advanceJob,
  deleteMyAccount,
  fetchProJobs,
  fetchProState,
  fetchWallet,
  removeCertificate,
  requestTopUp,
  saveProState,
  signOut,
  submitIdentity,
} from "../../lib/api";
import { ProPerfilTab } from "./ProPerfilTab";
import { ProCarteiraTab, ProHistoricoTab, ProInicioTab, ProTrabalhosTab } from "./ProTabs";
import {
  INITIAL_PRO_JOBS,
  INITIAL_PRO_STATE,
  INITIAL_WALLET_TX,
  ProJobRequest,
  ProProfileState,
  ProTabId,
  ProWalletTx,
} from "./types";

interface ProPortalProps {
  initialTab?: ProTabId;
  initialUser?: { name: string; phone: string; email: string };
  onExitToSite: () => void;
  onSessionCleared?: () => void;
  onRequestReauth?: () => void;
  onSwitchToClientMode?: () => void;
}

const PRO_TABS: { id: ProTabId; label: string; route: string; icon: typeof Home }[] = [
  { id: "inicio", label: "Início", route: "/profissional/inicio", icon: Home },
  { id: "trabalhos", label: "Trabalhos", route: "/profissional/trabalhos", icon: Briefcase },
  { id: "carteira", label: "Carteira", route: "/profissional/carteira", icon: Coins },
  { id: "historico", label: "Histórico", route: "/profissional/historico", icon: Clock },
  { id: "perfil", label: "Perfil", route: "/profissional/perfil", icon: User },
];

export function ProPortal({
  initialTab = "perfil",
  initialUser,
  onExitToSite,
  onSessionCleared,
  onRequestReauth,
  onSwitchToClientMode,
}: ProPortalProps) {
  const [activeTab, setActiveTab] = useState<ProTabId>(initialTab);
  const [profile, setProfile] = useState<ProProfileState>(() => ({
    ...INITIAL_PRO_STATE,
    ...(initialUser
      ? {
          name: initialUser.name || INITIAL_PRO_STATE.name,
          phone: initialUser.phone || INITIAL_PRO_STATE.phone,
          email: initialUser.email || INITIAL_PRO_STATE.email,
        }
      : {}),
  }));
  const [jobs, setJobs] = useState<ProJobRequest[]>(INITIAL_PRO_JOBS);
  const [transactions, setTransactions] = useState<ProWalletTx[]>(INITIAL_WALLET_TX);
  const [loggedOut, setLoggedOut] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showError = (err: unknown) => setToast(err instanceof Error ? err.message : "Ocorreu um erro. Tente novamente.");

  const refreshAll = useCallback(async () => {
    try {
      const [state, jobList, wallet] = await Promise.all([fetchProState(), fetchProJobs(), fetchWallet()]);
      setProfile({ ...state, balanceMt: wallet.balanceMt });
      setJobs(jobList);
      setTransactions(wallet.transactions);
    } catch (err) {
      showError(err);
    }
  }, []);

  // Carrega os dados reais e volta a atualizar a cada 30 s (os pedidos abertos só chegam ao profissional pela vista segura).
  useEffect(() => {
    void refreshAll();
    const timer = window.setInterval(() => void refreshAll(), 30000);
    const onFocus = () => void refreshAll();
    window.addEventListener("focus", onFocus);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", onFocus);
    };
  }, [refreshAll]);

  useEffect(() => {
    if (!toast) return undefined;
    const t = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Sincroniza a rota interna do profissional.
  useEffect(() => {
    const current = PRO_TABS.find((t) => t.id === activeTab);
    if (current && window.location.pathname !== current.route) {
      window.history.pushState({ proTab: activeTab }, "", current.route);
    }
  }, [activeTab]);

  const handleUpdateProfile = (updater: (prev: ProProfileState) => ProProfileState) => {
    const next = updater(profile);
    setProfile(next);
    saveProState(next).catch((err) => {
      showError(err);
      void refreshAll();
    });
  };

  const handleUnlockJob = async (jobId: string) => {
    try {
      await acceptRequest(jobId);
      await refreshAll();
      setActiveTab("trabalhos");
    } catch (err) {
      showError(err);
      await refreshAll();
    }
  };

  const handleAdvanceStatus = async (jobId: string, nextStatus: ProJobRequest["status"]) => {
    try {
      await advanceJob(jobId, nextStatus);
      await refreshAll();
    } catch (err) {
      showError(err);
      await refreshAll();
    }
  };

  const handleTopUp = (amountMt: number, mpesaNumber: string) => requestTopUp(amountMt, mpesaNumber);

  if (loggedOut) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-muted/40 p-5">
        <div className="w-full max-w-md rounded-3xl border bg-card p-8 text-center shadow-lg">
          <div className="flex justify-center">
            <Logo />
          </div>
          <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-primary">TáFeito é Maningue Nice · Profissional</p>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight">Sessão terminada</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Esta área é exclusiva do Perfil 2 (Profissional). Pode voltar a entrar ou regressar à página inicial.
          </p>
          <div className="mt-6 space-y-2.5">
            <Button
              type="button"
              className="h-11 w-full"
              onClick={() => {
                if (onRequestReauth) {
                  onRequestReauth();
                } else {
                  setLoggedOut(false);
                }
              }}
            >
              Entrar novamente como Profissional
            </Button>
            <Button type="button" variant="outline" className="h-11 w-full" onClick={onExitToSite}>
              Voltar à página inicial
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/40 font-sans text-foreground">
      {/* Cabeçalho exclusivo Profissional */}
      <header className="sticky top-0 z-30 border-b bg-card/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-2xl items-center justify-between gap-3 px-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onExitToSite}
              className="inline-flex size-9 items-center justify-center rounded-xl border bg-card text-muted-foreground hover:text-foreground cursor-pointer"
              aria-label="Voltar ao site"
            >
              <ArrowLeft className="size-4" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <Logo />
                <span className="rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-bold text-accent-foreground">
                  Profissional
                </span>
              </div>
              <p className="text-[11px] font-medium text-muted-foreground">TáFeito é Maningue Nice</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab("carteira")}
            className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3 py-1.5 text-xs font-bold shadow-2xs hover:bg-muted cursor-pointer"
          >
            <Coins className="size-3.5 text-primary" />
            <span>{profile.balanceMt.toLocaleString("pt-PT", { maximumFractionDigits: 2 })} MT</span>
          </button>
        </div>
      </header>

      {/* Conteúdo exclusivo do Perfil 2 */}
      <main className="mx-auto max-w-2xl px-4 pt-5 pb-24">
        {activeTab === "inicio" && (
          <ProInicioTab
            profile={profile}
            jobs={jobs}
            onToggleAvailable={() => setProfile((prev) => ({ ...prev, available: !prev.available }))}
            onUnlockJob={handleUnlockJob}
            onNavigateTab={setActiveTab}
          />
        )}
        {activeTab === "trabalhos" && <ProTrabalhosTab jobs={jobs} onAdvanceStatus={handleAdvanceStatus} />}
        {activeTab === "carteira" && (
          <ProCarteiraTab balanceMt={profile.balanceMt} transactions={transactions} onTopUp={handleTopUp} />
        )}
        {activeTab === "historico" && <ProHistoricoTab jobs={jobs} />}
        {activeTab === "perfil" && (
          <ProPerfilTab
            profile={profile}
            onUpdateProfile={handleUpdateProfile}
            onLogout={async () => {
              await signOut();
              onSessionCleared?.();
              setLoggedOut(true);
            }}
            onAccountDeleted={async () => {
              await deleteMyAccount();
              onSessionCleared?.();
              onExitToSite();
            }}
            onSwitchAccount={async () => {
              await signOut();
              onSessionCleared?.();
              onRequestReauth?.();
            }}
            onSubmitIdentity={async (docType, docNumber, file) => {
              await submitIdentity(docType, docNumber, file);
              await refreshAll();
            }}
            onAddCertificate={async (title, type, file) => {
              const cert = await addCertificate(title, type, file);
              setProfile((prev) => ({ ...prev, certs: [...prev.certs, cert] }));
            }}
            onRemoveCertificate={async (id) => {
              await removeCertificate(id);
              setProfile((prev) => ({ ...prev, certs: prev.certs.filter((c) => c.id !== id) }));
            }}
            onSwitchToClientMode={onSwitchToClientMode}
          />
        )}
      </main>

      {toast && (
        <div
          role="status"
          className="fixed inset-x-4 bottom-20 z-50 mx-auto max-w-md rounded-xl bg-foreground px-4 py-3 text-center text-xs font-semibold text-background shadow-lg"
        >
          {toast}
        </div>
      )}

      {/* Barra de navegação inferior exclusiva: Início, Trabalhos, Carteira, Histórico, Perfil */}
      <nav
        aria-label="Navegação do Profissional"
        className="fixed inset-x-0 bottom-0 z-40 border-t bg-card/95 backdrop-blur"
      >
        <div className="mx-auto grid max-w-2xl grid-cols-5">
          {PRO_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                aria-current={isActive ? "page" : undefined}
                className={`flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                  isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className={`size-5 ${isActive ? "stroke-[2.5]" : ""}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
