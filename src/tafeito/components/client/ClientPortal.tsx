import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, ClipboardList, Home, MessageSquare, User } from "lucide-react";
import { Logo } from "../landing/Logo";
import { Button } from "../ui/button";
import { ALL_61_CATEGORIES } from "../../data/categories61";
import {
  cancelServiceRequest,
  createServiceRequest,
  deleteMyAccount,
  fetchClientOrders,
  fetchClientProfile,
  fetchThreads,
  saveClientProfile,
  sendMessage,
  signOut,
  subscribeToChanges,
} from "../../lib/api";
import { ClientRequestFlow } from "./ClientRequestFlow";
import { ClientHomeTab, ClientMensagensTab, ClientPedidosTab, ClientPerfilTab } from "./ClientTabs";
import {
  ClientMessageThread,
  ClientOrder,
  ClientProfileState,
  ClientTabId,
  createDefaultDraft,
  INITIAL_CLIENT_ORDERS,
  INITIAL_CLIENT_PROFILE,
  INITIAL_CLIENT_THREADS,
  RequestDraft,
  RequestStepId,
} from "./types";

interface ClientPortalProps {
  initialTab?: ClientTabId;
  initialRequestStep?: RequestStepId | null;
  initialCategoryId?: string;
  initialUser?: { name: string; phone: string; email: string };
  hasBothModes?: boolean;
  onReturnToProMode?: () => void;
  onSessionCleared?: () => void;
  onRequestReauth?: () => void;
  onExitToSite: () => void;
}

const CLIENT_TABS: { id: ClientTabId; label: string; route: string; icon: typeof Home }[] = [
  { id: "home", label: "Início", route: "/home", icon: Home },
  { id: "pedidos", label: "Pedidos", route: "/pedidos", icon: ClipboardList },
  { id: "mensagens", label: "Mensagens", route: "/mensagens", icon: MessageSquare },
  { id: "perfil", label: "Perfil", route: "/perfil", icon: User },
];

export function ClientPortal({
  initialTab = "home",
  initialRequestStep = null,
  initialCategoryId,
  initialUser,
  hasBothModes = false,
  onReturnToProMode,
  onSessionCleared,
  onRequestReauth,
  onExitToSite,
}: ClientPortalProps) {
  const [activeTab, setActiveTab] = useState<ClientTabId>(initialTab);
  const [requestStep, setRequestStep] = useState<RequestStepId | null>(initialRequestStep);
  const [draft, setDraft] = useState<RequestDraft>(() => {
    const base = createDefaultDraft();
    if (initialCategoryId) base.categoryId = initialCategoryId;
    return base;
  });
  const [profile, setProfile] = useState<ClientProfileState>(() => ({
    ...INITIAL_CLIENT_PROFILE,
    ...(initialUser
      ? {
          name: initialUser.name || INITIAL_CLIENT_PROFILE.name,
          phone: initialUser.phone || INITIAL_CLIENT_PROFILE.phone,
          email: initialUser.email || INITIAL_CLIENT_PROFILE.email,
        }
      : {}),
  }));
  const [orders, setOrders] = useState<ClientOrder[]>(INITIAL_CLIENT_ORDERS);
  const [threads, setThreads] = useState<ClientMessageThread[]>(INITIAL_CLIENT_THREADS);
  const [loggedOut, setLoggedOut] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showError = (err: unknown) => setToast(err instanceof Error ? err.message : "Ocorreu um erro. Tente novamente.");

  // Perfil: carregado uma vez a partir do Supabase
  useEffect(() => {
    fetchClientProfile()
      .then((p) => setProfile(p))
      .catch(showError);
  }, []);

  // Pedidos e conversas: carregados e atualizados em tempo real
  const refreshData = useCallback(async () => {
    try {
      const [o, t] = await Promise.all([fetchClientOrders(), fetchThreads("client")]);
      setOrders(o);
      setThreads(t);
    } catch (err) {
      showError(err);
    }
  }, []);

  useEffect(() => {
    void refreshData();
    const off = subscribeToChanges(["service_requests", "messages"], () => void refreshData());
    const timer = window.setInterval(() => void refreshData(), 60000);
    return () => {
      off();
      window.clearInterval(timer);
    };
  }, [refreshData]);

  useEffect(() => {
    if (!toast) return undefined;
    const t = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(t);
  }, [toast]);

  const handleUpdateProfile = (updater: (prev: ClientProfileState) => ClientProfileState) => {
    const next = updater(profile);
    setProfile(next);
    saveClientProfile(next).catch((err) => {
      showError(err);
      fetchClientProfile()
        .then(setProfile)
        .catch(() => {});
    });
  };

  useEffect(() => {
    const targetRoute = requestStep
      ? `/request/${requestStep}`
      : CLIENT_TABS.find((t) => t.id === activeTab)?.route ?? "/home";
    if (window.location.pathname !== targetRoute) {
      window.history.pushState({ clientTab: activeTab, requestStep }, "", targetRoute);
    }
  }, [activeTab, requestStep]);

  if (loggedOut) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-muted/40 p-5">
        <div className="w-full max-w-md rounded-3xl border bg-card p-8 text-center shadow-lg">
          <div className="flex justify-center">
            <Logo />
          </div>
          <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-primary">TáFeito é Maningue Nice · Cliente</p>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight">Sessão terminada</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Esta área é exclusiva do Perfil 1 (Cliente). Pode entrar novamente ou regressar ao site.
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
              Entrar novamente como Cliente
            </Button>
            <Button type="button" variant="outline" className="h-11 w-full" onClick={onExitToSite}>
              Voltar à página inicial
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (requestStep) {
    return (
      <ClientRequestFlow
        step={requestStep}
        draft={draft}
        onChangeStep={setRequestStep}
        onUpdateDraft={setDraft}
        onCancelFlow={() => setRequestStep(null)}
        onSubmitOrder={async (estimatedTotalMt, categoryName) => {
          const category = ALL_61_CATEGORIES.find((c) => c.name === categoryName);
          if (!category) throw new Error("Categoria inválida.");
          await createServiceRequest(draft, estimatedTotalMt, { id: category.id, name: category.name });
          setDraft(createDefaultDraft());
          setRequestStep(null);
          setActiveTab("pedidos");
          await refreshData();
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-muted/35 font-sans text-foreground">
      {/* Cabeçalho exclusivo Perfil 1: Cliente */}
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
                  Cliente
                </span>
              </div>
              <p className="text-[11px] font-medium text-muted-foreground">TáFeito é Maningue Nice</p>
            </div>
          </div>

          <Button type="button" size="sm" onClick={() => setRequestStep("category")}>
            + Pedir
          </Button>
        </div>
      </header>

      {/* Conteúdo exclusivo do Perfil 1 */}
      <main className="mx-auto max-w-2xl px-4 pt-5 pb-24">
        {activeTab === "home" && (
          <ClientHomeTab
            profile={profile}
            hasBothModes={hasBothModes}
            onReturnToProMode={onReturnToProMode}
            onEnableNotifications={() => handleUpdateProfile((p) => ({ ...p, notificationsEnabled: true }))}
            onOpenRequestStep={(step) => setRequestStep(step)}
            onStartQuickCategory={(categoryId) => {
              setDraft({ ...createDefaultDraft(), categoryId });
              setRequestStep("details");
            }}
            onStartSpecialRequest={() => {
              setDraft({ ...createDefaultDraft(), isSpecialRequest: true });
              setRequestStep("details");
            }}
          />
        )}

        {activeTab === "pedidos" && (
          <ClientPedidosTab
            orders={orders}
            onNewRequest={() => setRequestStep("category")}
            onCancelOrder={async (orderId) => {
              try {
                await cancelServiceRequest(orderId);
                await refreshData();
              } catch (err) {
                showError(err);
              }
            }}
          />
        )}

        {activeTab === "mensagens" && (
          <ClientMensagensTab
            threads={threads}
            onSendMessage={async (threadId, text) => {
              try {
                await sendMessage(threadId, text);
                await refreshData();
              } catch (err) {
                showError(err);
              }
            }}
          />
        )}

        {activeTab === "perfil" && (
          <ClientPerfilTab
            profile={profile}
            hasBothModes={hasBothModes}
            onUpdateProfile={handleUpdateProfile}
            onReturnToProMode={onReturnToProMode}
            onLogout={async () => {
              await signOut();
              onSessionCleared?.();
              setLoggedOut(true);
            }}
            onDeleteAccount={async () => {
              await deleteMyAccount();
              onSessionCleared?.();
              onExitToSite();
            }}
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

      {/* Barra de navegação inferior exclusiva: Início, Pedidos, Mensagens, Perfil */}
      <nav
        aria-label="Navegação do Cliente"
        className="fixed inset-x-0 bottom-0 z-40 border-t bg-card/95 backdrop-blur"
      >
        <div className="mx-auto grid max-w-2xl grid-cols-4">
          {CLIENT_TABS.map((tab) => {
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
