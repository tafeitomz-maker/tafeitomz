import { useState } from "react";
import {
  AirVent,
  ArrowRight,
  Bell,
  BellOff,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Edit3,
  FileText,
  Grid,
  Hammer,
  HelpCircle,
  LogOut,
  Mail,
  MapPin,
  Package,
  Phone,
  Plus,
  Search,
  Send,
  Trash2,
  Shield,
  ShieldCheck,
  Sparkles,
  Trees,
  Users,
  X,
} from "lucide-react";
import { ALL_61_CATEGORIES } from "../../data/categories61";
import { DeleteAccountModal } from "../auth/DeleteAccountModal";
import { LegalDocType, LegalModal } from "../auth/LegalModals";
import { Button } from "../ui/button";
import { ClientMessageThread, ClientOrder, ClientProfileState, RequestStepId } from "./types";

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return "Bom dia";
  if (hour >= 12 && hour < 19) return "Boa tarde";
  return "Boa noite";
}

export function ClientHomeTab({
  profile,
  hasBothModes,
  onReturnToProMode,
  onEnableNotifications,
  onOpenRequestStep,
  onStartQuickCategory,
  onStartSpecialRequest,
}: {
  profile: ClientProfileState;
  hasBothModes: boolean;
  onReturnToProMode?: () => void;
  onEnableNotifications: () => void;
  onOpenRequestStep: (step: RequestStepId) => void;
  onStartQuickCategory: (categoryId: string) => void;
  onStartSpecialRequest: () => void;
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const firstName = profile.name.split(" ")[0] || profile.name;

  const quickShortcuts = [
    { id: "limpeza-domestica", label: "Limpeza doméstica", price: "desde 150 MT/h", icon: Sparkles },
    { id: "carregamento-cimento", label: "Carregamento de cimento", price: "desde 350 MT/dia", icon: Package },
    { id: "ar-condicionado", label: "Ar condicionado", price: "desde 500 MT", icon: AirVent },
    { id: "mao-de-obra-geral", label: "Mão de obra geral", price: "desde 350 MT/dia", icon: Hammer },
    { id: "jardinagem", label: "Jardinagem", price: "desde 150 MT/h", icon: Trees },
  ] as const;

  const matchingCategories = searchQuery.trim()
    ? ALL_61_CATEGORIES.filter((c) =>
        c.name.toLowerCase().includes(searchQuery.trim().toLowerCase()),
      ).slice(0, 5)
    : [];

  return (
    <div className="space-y-5 pb-8">
      {/* Barra de alternância no topo (se a conta tiver ambos) */}
      {hasBothModes && onReturnToProMode && (
        <div className="flex items-center justify-between gap-2 rounded-2xl border bg-card px-4 py-2.5 text-xs shadow-2xs">
          <span className="font-semibold text-foreground">Modo cliente</span>
          <button
            type="button"
            onClick={onReturnToProMode}
            className="font-bold text-primary hover:underline cursor-pointer"
          >
            voltar ao modo profissional
          </button>
        </div>
      )}

      {/* Saudação e Pesquisa */}
      <section className="space-y-3">
        <div>
          <p className="text-sm font-semibold text-primary">
            {getGreeting()}, {firstName}
          </p>
          <h1 className="mt-0.5 text-3xl font-extrabold tracking-tight">O que precisa hoje?</h1>
        </div>

        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Que serviço precisa?"
            className="h-12 w-full rounded-2xl border bg-card pr-4 pl-10 text-sm shadow-2xs focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        {matchingCategories.length > 0 && (
          <div className="rounded-2xl border bg-card p-2 shadow-sm">
            {matchingCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => onStartQuickCategory(cat.id)}
                className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm hover:bg-muted cursor-pointer"
              >
                <span className="font-bold">{cat.name}</span>
                <span className="text-xs font-semibold text-primary">{cat.priceLabel}</span>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Card Notificações desligadas */}
      {!profile.notificationsEnabled ? (
        <section className="flex items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 shadow-2xs">
          <div className="flex items-center gap-3 min-w-0">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber/15 text-amber-hover">
              <BellOff className="size-5" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-bold text-foreground">Notificações desligadas</p>
              <p className="text-xs text-muted-foreground">
                Saiba quando um profissional responder ao seu pedido.
              </p>
            </div>
          </div>
          <Button type="button" size="sm" onClick={onEnableNotifications}>
            Ativar
          </Button>
        </section>
      ) : (
        <section className="flex items-center gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-hover">
          <Bell className="size-4 text-amber" />
          <span>Notificações ativadas para acompanhar os seus pedidos em Maputo.</span>
        </section>
      )}

      {/* Atalhos rápidos */}
      <section className="space-y-3">
        <h2 className="text-sm font-extrabold uppercase tracking-wide text-muted-foreground">Atalhos rápidos</h2>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {quickShortcuts.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onStartQuickCategory(item.id)}
                className="flex flex-col items-start rounded-2xl border bg-card p-3.5 text-left transition-all hover:border-primary hover:shadow-sm cursor-pointer"
              >
                <span className="flex size-9 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                  <Icon className="size-4" />
                </span>
                <span className="mt-2.5 text-sm font-bold leading-snug text-foreground">{item.label}</span>
                <span className="mt-0.5 text-xs font-semibold text-primary">{item.price}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => onOpenRequestStep("category")}
            className="flex flex-col items-start justify-between rounded-2xl border border-dashed bg-muted/40 p-3.5 text-left transition-colors hover:border-primary hover:bg-muted cursor-pointer"
          >
            <span className="flex size-9 items-center justify-center rounded-xl bg-card text-foreground border">
              <Grid className="size-4" />
            </span>
            <div className="mt-2.5">
              <span className="block text-sm font-bold text-foreground">Todos ({ALL_61_CATEGORIES.length})</span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
                Ver categorias <ArrowRight className="size-3" />
              </span>
            </div>
          </button>
        </div>
      </section>

      {/* Card de pedido especial */}
      <section>
        <button
          type="button"
          onClick={onStartSpecialRequest}
          className="flex w-full items-center justify-between gap-4 rounded-3xl border bg-card p-5 text-left shadow-xs transition-shadow hover:shadow-md cursor-pointer"
        >
          <div className="flex items-start gap-3.5">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
              <Sparkles className="size-5" />
            </span>
            <div>
              <p className="text-sm font-extrabold text-foreground">Não encontra o serviço?</p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                Faça um pedido especial: descreva o que precisa e proponha um valor.
              </p>
            </div>
          </div>
          <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
        </button>
      </section>

      {/* Aviso de segurança */}
      <section className="flex items-start gap-3 rounded-2xl bg-muted/60 p-4 text-xs text-muted-foreground">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
        <p className="leading-relaxed">
          Todos os profissionais têm identidade verificada. Paga diretamente ao profissional, sem comissões.
        </p>
      </section>

      {/* Botão principal + Solicitar serviço */}
      <Button
        type="button"
        size="lg"
        className="h-12 w-full text-base"
        onClick={() => onOpenRequestStep("category")}
      >
        <Plus className="size-5" />
        Solicitar serviço
      </Button>
    </div>
  );
}

export function ClientPedidosTab({
  orders,
  onNewRequest,
  onCancelOrder,
}: {
  orders: ClientOrder[];
  onNewRequest: () => void;
  onCancelOrder: (orderId: string) => void | Promise<void>;
}) {
  return (
    <div className="space-y-4 pb-8">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight">Pedidos</h1>
          <p className="text-xs text-muted-foreground">Acompanhe os seus pedidos de serviço em Maputo.</p>
        </div>
        <Button type="button" size="sm" onClick={onNewRequest}>
          <Plus className="size-3.5" /> Novo
        </Button>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-3xl border border-dashed bg-card p-8 text-center text-sm text-muted-foreground">
          Ainda não tem pedidos publicados.
        </div>
      ) : (
        orders.map((ord) => (
          <article key={ord.id} className="rounded-3xl border bg-card p-5 shadow-xs space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-block rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-accent-foreground">
                  {ord.categoryName}
                </span>
                <h2 className="mt-1.5 text-base font-extrabold">{ord.description || ord.categoryName}</h2>
              </div>
              <span
                className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                  ord.status === "Cancelado"
                    ? "bg-muted text-muted-foreground"
                    : "bg-amber-50 text-amber-hover border border-amber-200"
                }`}
              >
                {ord.status}
              </span>
            </div>

            <div className="space-y-1 text-xs text-muted-foreground">
              <p className="flex items-center gap-1.5">
                <MapPin className="size-3.5 text-primary" />
                {ord.address}
              </p>
              <p>
                {ord.whenLabel} · Pagamento: <b className="text-foreground">{ord.paymentMethod}</b> · Estimativa:{" "}
                <b className="text-primary">{ord.estimatedTotalMt.toLocaleString("pt-PT")} MT</b>
              </p>
              {ord.proName && (
                <p className="flex items-center gap-1 font-semibold text-foreground">
                  <CheckCircle2 className="size-3.5 text-primary" />
                  Profissional: {ord.proName}
                </p>
              )}
            </div>

            {(ord.status === "A procurar profissional" ||
              ord.status === "Profissional atribuído" ||
              ord.status === "Profissional a caminho") && (
              <div className="border-t pt-3 text-right">
                <button
                  type="button"
                  onClick={() => onCancelOrder(ord.id)}
                  className="text-xs font-semibold text-destructive hover:underline cursor-pointer"
                >
                  Cancelar pedido
                </button>
              </div>
            )}
          </article>
        ))
      )}
    </div>
  );
}

export function ClientMensagensTab({
  threads,
  onSendMessage,
}: {
  threads: ClientMessageThread[];
  onSendMessage: (threadId: string, text: string) => void | Promise<void>;
}) {
  const [selectedId, setSelectedId] = useState<string>(threads[0]?.id ?? "");
  const [draftMsg, setDraftMsg] = useState("");
  const currentThread = threads.find((t) => t.id === selectedId) ?? threads[0];

  return (
    <div className="space-y-4 pb-8">
      <div>
        <h1 className="text-xl font-extrabold tracking-tight">Mensagens</h1>
        <p className="text-xs text-muted-foreground">Combine detalhes, orçamentos e chegada diretamente.</p>
      </div>

      {!currentThread ? (
        <div className="rounded-3xl border border-dashed bg-card p-8 text-center text-sm text-muted-foreground">
          Sem mensagens ainda. Quando um profissional aceitar o seu pedido, a conversa aparece aqui.
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border bg-card shadow-xs">
          <div className="flex items-center justify-between border-b bg-muted/35 px-4 py-3">
            <div>
              <p className="text-sm font-extrabold">{currentThread.proName}</p>
              <p className="text-xs text-muted-foreground">{currentThread.category}</p>
            </div>
            {threads.length > 1 && (
              <select
                value={currentThread.id}
                onChange={(e) => setSelectedId(e.target.value)}
                className="rounded-lg border bg-card px-2 py-1 text-xs"
              >
                {threads.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.proName}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="max-h-72 space-y-2.5 overflow-y-auto p-4">
            {currentThread.messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${m.sender === "client" ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[82%] rounded-2xl px-3.5 py-2 text-sm ${
                    m.sender === "client"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-foreground"
                  }`}
                >
                  {m.text}
                </div>
                <span className="mt-1 text-[10px] text-muted-foreground">{m.time}</span>
              </div>
            ))}
          </div>

          <form
            className="flex gap-2 border-t p-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (!draftMsg.trim()) return;
              onSendMessage(currentThread.id, draftMsg.trim());
              setDraftMsg("");
            }}
          >
            <input
              value={draftMsg}
              onChange={(e) => setDraftMsg(e.target.value)}
              placeholder="Escreva uma mensagem..."
              className="h-10 flex-1 rounded-xl border bg-card px-3 text-sm"
            />
            <Button type="submit" size="icon" aria-label="Enviar">
              <Send className="size-4" />
            </Button>
          </form>
        </div>
      )}
    </div>
  );
}

export function ClientPerfilTab({
  profile,
  hasBothModes,
  onUpdateProfile,
  onReturnToProMode,
  onLogout,
  onDeleteAccount,
}: {
  profile: ClientProfileState;
  hasBothModes: boolean;
  onUpdateProfile: (updater: (prev: ClientProfileState) => ClientProfileState) => void;
  onReturnToProMode?: () => void;
  onLogout: () => void;
  onDeleteAccount: () => Promise<void>;
}) {
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone);
  const [email, setEmail] = useState(profile.email);
  const [address, setAddress] = useState(profile.savedAddress);
  const [legalDoc, setLegalDoc] = useState<LegalDocType>(null);
  const [supportOpen, setSupportOpen] = useState(false);

  return (
    <div className="space-y-5 pb-8">
      <section className="rounded-3xl border bg-card p-5 shadow-xs">
        <div className="flex items-start justify-between gap-3">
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
              <p className="text-xs font-semibold uppercase tracking-wide text-primary">Conta Cliente</p>
              <h2 className="truncate text-lg font-extrabold">{profile.name}</h2>
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setName(profile.name);
              setPhone(profile.phone);
              setEmail(profile.email);
              setAddress(profile.savedAddress);
              setEditing(true);
            }}
          >
            <Edit3 className="size-3.5" /> Editar
          </Button>
        </div>

        <dl className="mt-4 space-y-2 border-t pt-4 text-sm">
          <div className="flex items-center gap-2.5">
            <Phone className="size-4 text-primary" />
            <dd className="font-medium">{profile.phone}</dd>
          </div>
          <div className="flex items-center gap-2.5">
            <Mail className="size-4 text-primary" />
            <dd className="truncate font-medium">{profile.email || "Sem email"}</dd>
          </div>
          <div className="flex items-center gap-2.5">
            <MapPin className="size-4 text-primary" />
            <dd className="truncate text-muted-foreground">{profile.savedAddress}</dd>
          </div>
        </dl>
      </section>

      {hasBothModes && onReturnToProMode && (
        <section className="rounded-3xl border bg-card p-5 shadow-xs">
          <button
            type="button"
            onClick={onReturnToProMode}
            className="flex w-full items-center justify-between gap-3 text-left cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                <Users className="size-5" />
              </span>
              <div>
                <p className="text-sm font-bold">Voltar ao modo profissional</p>
                <p className="text-xs text-muted-foreground">Gerir pedidos recebidos, carteira e agenda</p>
              </div>
            </div>
            <ChevronRight className="size-4 text-muted-foreground" />
          </button>
        </section>
      )}

      <section className="rounded-3xl border bg-card p-5 shadow-xs divide-y">
        <button
          type="button"
          onClick={() =>
            onUpdateProfile((prev) => ({
              ...prev,
              notificationsEnabled: !prev.notificationsEnabled,
            }))
          }
          className="flex w-full items-center justify-between py-3 text-left text-sm font-semibold cursor-pointer"
        >
          <span className="flex items-center gap-3">
            <Bell className="size-4 text-primary" />
            Notificações
          </span>
          <span className="text-xs font-bold text-primary">
            {profile.notificationsEnabled ? "Ativadas" : "Desligadas"}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setSupportOpen(true)}
          className="flex w-full items-center justify-between py-3 text-left text-sm font-semibold cursor-pointer"
        >
          <span className="flex items-center gap-3">
            <HelpCircle className="size-4 text-primary" />
            Ajuda e suporte
          </span>
          <ChevronRight className="size-4 text-muted-foreground" />
        </button>

        <button
          type="button"
          onClick={() => setLegalDoc("privacy")}
          className="flex w-full items-center justify-between py-3 text-left text-sm font-semibold cursor-pointer"
        >
          <span className="flex items-center gap-3">
            <Shield className="size-4 text-primary" />
            Política de privacidade
          </span>
          <ChevronRight className="size-4 text-muted-foreground" />
        </button>

        <button
          type="button"
          onClick={() => setLegalDoc("terms")}
          className="flex w-full items-center justify-between py-3 text-left text-sm font-semibold cursor-pointer"
        >
          <span className="flex items-center gap-3">
            <FileText className="size-4 text-primary" />
            Termos e Condições
          </span>
          <ChevronRight className="size-4 text-muted-foreground" />
        </button>

        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center justify-between py-3 text-left text-sm font-semibold text-destructive cursor-pointer"
        >
          <span className="flex items-center gap-3">
            <LogOut className="size-4" />
            Terminar sessão
          </span>
          <ChevronRight className="size-4" />
        </button>

        <button
          type="button"
          onClick={() => setDeleteOpen(true)}
          className="flex w-full items-center justify-between py-3 text-left text-sm font-semibold text-destructive cursor-pointer"
        >
          <span className="flex items-center gap-3">
            <Trash2 className="size-4" />
            Eliminar conta
          </span>
          <ChevronRight className="size-4" />
        </button>
      </section>

      {editing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/55 p-4 backdrop-blur-xs"
          onClick={() => setEditing(false)}
        >
          <form
            className="w-full max-w-md space-y-4 rounded-3xl border bg-card p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              onUpdateProfile((p) => ({
                ...p,
                name: name.trim() || p.name,
                phone: phone.trim() || p.phone,
                email: email.trim(),
                savedAddress: address.trim() || p.savedAddress,
              }));
              setEditing(false);
            }}
          >
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-lg font-extrabold">Editar perfil</h3>
              <Button type="button" variant="ghost" size="icon" onClick={() => setEditing(false)}>
                <X className="size-4" />
              </Button>
            </div>
            <label className="block text-sm font-medium">
              Nome
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border px-3 text-sm"
              />
            </label>
            <label className="block text-sm font-medium">
              Telemóvel
              <input
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border px-3 text-sm"
              />
            </label>
            <label className="block text-sm font-medium">
              Email
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border px-3 text-sm"
              />
            </label>
            <label className="block text-sm font-medium">
              Morada principal
              <input
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border px-3 text-sm"
              />
            </label>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setEditing(false)}>
                Cancelar
              </Button>
              <Button type="submit">Guardar</Button>
            </div>
          </form>
        </div>
      )}

      {supportOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/55 p-4 backdrop-blur-xs"
          onClick={() => setSupportOpen(false)}
        >
          <div
            className="w-full max-w-md space-y-4 rounded-3xl border bg-card p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-lg font-extrabold">Ajuda e suporte</h3>
              <Button type="button" variant="ghost" size="icon" onClick={() => setSupportOpen(false)}>
                <X className="size-4" />
              </Button>
            </div>
            <div className="space-y-2 text-sm text-muted-foreground">
              <p>Precisa de ajuda com um pedido ou quer abrir uma disputa? Fale com a equipa TáFeito.</p>
              <a href="mailto:tafeitomz@gmail.com" className="block font-bold text-primary hover:underline">
                tafeitomz@gmail.com
              </a>
              <p className="font-semibold text-foreground">
                <a href="tel:+258879251295" className="hover:text-primary">+258 879251295</a>
                <span aria-hidden="true">/</span>
                <a href="tel:+258852251295" className="hover:text-primary">852251295</a>
              </p>
            </div>
            <Button type="button" className="w-full" onClick={() => setSupportOpen(false)}>
              Fechar
            </Button>
          </div>
        </div>
      )}

      <LegalModal doc={legalDoc} onClose={() => setLegalDoc(null)} />
      <DeleteAccountModal open={deleteOpen} onClose={() => setDeleteOpen(false)} onConfirm={onDeleteAccount} />
    </div>
  );
}

export { ClipboardList };
