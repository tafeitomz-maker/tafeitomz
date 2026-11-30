import { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Camera,
  Check,
  ChevronDown,
  Clock,
  Crosshair,
  MapPin,
  Minus,
  Navigation,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { ALL_61_CATEGORIES, CATEGORY_GROUPS, CategoryGroup, ServiceCategoryItem } from "../../data/categories61";
import { Button } from "../ui/button";
import { getCurrentPosition, latLngToMap, registerPhotoFile } from "../../lib/api";
import { MAPUTO_ZONES, RequestDraft, RequestStepId } from "./types";

interface ClientRequestFlowProps {
  step: RequestStepId;
  draft: RequestDraft;
  onChangeStep: (step: RequestStepId) => void;
  onUpdateDraft: (updater: (prev: RequestDraft) => RequestDraft) => void;
  onCancelFlow: () => void;
  onSubmitOrder: (estimatedTotalMt: number, categoryName: string) => Promise<void>;
}

export function ClientRequestFlow({
  step,
  draft,
  onChangeStep,
  onUpdateDraft,
  onCancelFlow,
  onSubmitOrder,
}: ClientRequestFlowProps) {
  const [search, setSearch] = useState("");
  const [activeGroup, setActiveGroup] = useState<"Todos" | CategoryGroup>("Todos");
  const [moreOptionsOpen, setMoreOptionsOpen] = useState(false);
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [suggestName, setSuggestName] = useState("");
  const [suggestNotes, setSuggestNotes] = useState("");
  const [suggestSent, setSuggestSent] = useState(false);
  const [recheckingMsg, setRecheckingMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [gpsMsg, setGpsMsg] = useState<string | null>(null);

  const selectedCategory: ServiceCategoryItem = useMemo(
    () => ALL_61_CATEGORIES.find((c) => c.id === draft.categoryId) ?? ALL_61_CATEGORIES[0],
    [draft.categoryId],
  );

  const filteredCategories = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ALL_61_CATEGORIES.filter((item) => {
      const matchesGroup = activeGroup === "Todos" || item.group === activeGroup;
      const matchesQuery =
        !q || item.name.toLowerCase().includes(q) || item.group.toLowerCase().includes(q);
      return matchesGroup && matchesQuery;
    });
  }, [search, activeGroup]);

  // Price calculation for Passo 4
  const priceBreakdown = useMemo(() => {
    const proposed = Number(draft.specialProposalMt.replace(/[^\d]/g, ""));
    const baseService =
      draft.isSpecialRequest && proposed > 0
        ? proposed
        : selectedCategory.basePriceMt * draft.quantity;

    const complexityExtra =
      draft.complexity === "Complexo" ? 250 : draft.complexity === "Médio" ? 120 : 0;
    const durationExtra = draft.extraDuration === "Estendida (+2h)" ? 250 : 0;
    const durationCharge = complexityExtra + durationExtra + (draft.urgent ? 200 : 0);
    const travelCharge = draft.zoneName.includes("Matola") || draft.zoneName.includes("Costa") ? 150 : 100;
    const total = baseService + durationCharge + travelCharge;
    return { baseService, durationCharge, travelCharge, total };
  }, [draft, selectedCategory]);

  const stepIndex = step === "category" ? 1 : step === "details" ? 2 : step === "location" ? 3 : 4;

  const handleBack = () => {
    if (step === "category") onCancelFlow();
    else if (step === "details") onChangeStep("category");
    else if (step === "location") onChangeStep("details");
    else onChangeStep("location");
  };

  return (
    <div className="min-h-screen bg-muted/35 font-sans text-foreground">
      {/* Header do Fluxo em 4 Passos */}
      <header className="sticky top-0 z-30 border-b bg-card/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-2xl items-center justify-between gap-3 px-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl border bg-card hover:bg-muted cursor-pointer"
              aria-label="Voltar"
            >
              <ArrowLeft className="size-4" />
            </button>
            <div className="min-w-0">
              <p className="text-xs font-bold text-primary">Passo {stepIndex} de 4</p>
              <p className="truncate text-[11px] text-muted-foreground">TáFeito é Maningue Nice</p>
            </div>
          </div>
          <Button type="button" variant="ghost" size="sm" onClick={onCancelFlow}>
            Cancelar
          </Button>
        </div>
        <div className="h-1 w-full bg-muted">
          <div
            className="h-full bg-primary transition-all duration-300"
            style={{ width: `${(stepIndex / 4) * 100}%` }}
          />
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-6 pb-16">
        {/* PASSO 1: /request/category */}
        {step === "category" && (
          <div className="space-y-5">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight">Escolha o serviço</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Publique gratuitamente e compare orçamentos de profissionais verificados.
              </p>
            </div>

            {/* Pesquisa */}
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={`Pesquisar entre ${ALL_61_CATEGORIES.length} categorias...`}
                className="h-12 w-full rounded-2xl border bg-card pr-4 pl-10 text-sm shadow-2xs focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            {/* Abas de filtro */}
            <div className="flex gap-2 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setActiveGroup("Todos")}
                className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                  activeGroup === "Todos"
                    ? "bg-primary text-primary-foreground"
                    : "border bg-card text-muted-foreground hover:text-foreground"
                }`}
              >
                Todos · {ALL_61_CATEGORIES.length}
              </button>
              {CATEGORY_GROUPS.map((g) => (
                <button
                  key={g.name}
                  type="button"
                  onClick={() => setActiveGroup(g.name)}
                  className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                    activeGroup === g.name
                      ? "bg-primary text-primary-foreground"
                      : "border bg-card text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {g.name} · {g.count}
                </button>
              ))}
            </div>

            {/* Link Sugira um serviço */}
            <div className="flex items-center justify-between rounded-2xl border border-dashed bg-card px-4 py-3 text-xs">
              <span className="text-muted-foreground">Não encontra o que precisa?</span>
              <button
                type="button"
                onClick={() => {
                  setSuggestSent(false);
                  setSuggestName("");
                  setSuggestNotes("");
                  setSuggestOpen(true);
                }}
                className="font-bold text-primary hover:underline cursor-pointer"
              >
                Sugira um serviço
              </button>
            </div>

            {/* Lista das categorias filtradas */}
            <div className="grid gap-2.5 sm:grid-cols-2">
              {filteredCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    onUpdateDraft((prev) => ({
                      ...prev,
                      categoryId: cat.id,
                      isSpecialRequest: false,
                      quantity: cat.minQty,
                    }));
                    onChangeStep("details");
                  }}
                  className="flex items-center justify-between gap-3 rounded-2xl border bg-card p-4 text-left transition-shadow hover:border-primary hover:shadow-md cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-muted-foreground">{cat.group}</p>
                    <p className="mt-0.5 truncate text-sm font-extrabold text-foreground">{cat.name}</p>
                    <p className="mt-1 text-xs font-bold text-primary">{cat.priceLabel}</p>
                  </div>
                  <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
                </button>
              ))}
            </div>

            {filteredCategories.length === 0 && (
              <div className="rounded-3xl border border-dashed bg-card p-8 text-center text-sm text-muted-foreground">
                Nenhum serviço encontrado para «{search}». Pode criar um pedido especial ou sugerir um serviço.
              </div>
            )}
          </div>
        )}

        {/* PASSO 2: /request/details */}
        {step === "details" && (
          <form
            className="space-y-5"
            onSubmit={(e) => {
              e.preventDefault();
              onChangeStep("location");
            }}
          >
            {/* Preço inicial & duração habitual */}
            <div className="rounded-3xl border bg-card p-5 shadow-xs">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="inline-block rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-accent-foreground">
                    {draft.isSpecialRequest ? "Pedido especial" : selectedCategory.group}
                  </span>
                  <h1 className="mt-2 text-2xl font-extrabold tracking-tight">
                    {draft.isSpecialRequest ? "Pedido especial personalizado" : selectedCategory.name}
                  </h1>
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">Preço inicial</p>
                  <p className="text-lg font-extrabold text-primary">{selectedCategory.priceLabel}</p>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                <Clock className="size-3.5 text-primary" />
                <span>Duração habitual: {selectedCategory.typicalDuration}</span>
              </div>

              {/* O que inclui / Não inclui */}
              <div className="mt-4 grid gap-3 border-t pt-4 text-xs sm:grid-cols-2">
                <div className="rounded-2xl bg-accent/35 p-3">
                  <p className="font-bold text-foreground">O que inclui</p>
                  <ul className="mt-1.5 space-y-1 text-muted-foreground">
                    {selectedCategory.includes.map((inc) => (
                      <li key={inc} className="flex items-start gap-1.5">
                        <Check className="mt-0.5 size-3.5 shrink-0 text-primary" />
                        <span>{inc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-2xl bg-muted/60 p-3">
                  <p className="font-bold text-foreground">Não inclui</p>
                  <ul className="mt-1.5 space-y-1 text-muted-foreground">
                    {selectedCategory.excludes.map((exc) => (
                      <li key={exc} className="flex items-start gap-1.5">
                        <X className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
                        <span>{exc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Quantidade (mínimo/máximo) */}
            <div className="flex items-center justify-between rounded-3xl border bg-card p-5 shadow-xs">
              <div>
                <p className="text-sm font-bold">Quantidade ({selectedCategory.unitLabel})</p>
                <p className="text-xs text-muted-foreground">
                  Mínimo {selectedCategory.minQty} · Máximo {selectedCategory.maxQty}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={draft.quantity <= selectedCategory.minQty}
                  onClick={() =>
                    onUpdateDraft((p) => ({ ...p, quantity: Math.max(selectedCategory.minQty, p.quantity - 1) }))
                  }
                  className="flex size-9 items-center justify-center rounded-xl border bg-card disabled:opacity-40 cursor-pointer"
                  aria-label="Diminuir quantidade"
                >
                  <Minus className="size-4" />
                </button>
                <span className="w-6 text-center text-base font-extrabold">{draft.quantity}</span>
                <button
                  type="button"
                  disabled={draft.quantity >= selectedCategory.maxQty}
                  onClick={() =>
                    onUpdateDraft((p) => ({ ...p, quantity: Math.min(selectedCategory.maxQty, p.quantity + 1) }))
                  }
                  className="flex size-9 items-center justify-center rounded-xl border bg-card disabled:opacity-40 cursor-pointer"
                  aria-label="Aumentar quantidade"
                >
                  <Plus className="size-4" />
                </button>
              </div>
            </div>

            {/* Descrição: O que precisa? */}
            <div className="rounded-3xl border bg-card p-5 shadow-xs space-y-4">
              <label className="block text-sm font-bold">
                O que precisa?
                <textarea
                  rows={4}
                  required
                  value={draft.description}
                  onChange={(e) => onUpdateDraft((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Descreva o serviço com detalhes (divisões, problema, acesso, etc.)..."
                  className="mt-2 w-full rounded-2xl border bg-card p-3 text-sm font-normal focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </label>

              {/* Necessidade especial com proposta de valor */}
              <div className="rounded-2xl border bg-muted/35 p-4 space-y-3">
                <label className="flex items-center justify-between gap-3 cursor-pointer">
                  <div>
                    <p className="flex items-center gap-1.5 text-sm font-bold">
                      <Sparkles className="size-4 text-primary" />
                      Necessidade especial / propor valor
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Indique um orçamento proposto se for um trabalho fora do padrão.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={draft.isSpecialRequest}
                    onChange={(e) => onUpdateDraft((p) => ({ ...p, isSpecialRequest: e.target.checked }))}
                    className="size-4 accent-primary"
                  />
                </label>

                {draft.isSpecialRequest && (
                  <label className="block text-xs font-semibold text-foreground">
                    Valor proposto (MT)
                    <input
                      type="number"
                      min={100}
                      step={50}
                      value={draft.specialProposalMt}
                      onChange={(e) => onUpdateDraft((p) => ({ ...p, specialProposalMt: e.target.value }))}
                      placeholder="Ex.: 800"
                      className="mt-1.5 h-10 w-full rounded-xl border bg-card px-3 text-sm"
                    />
                  </label>
                )}
              </div>

              {/* Fotos (opcional) */}
              <div className="space-y-2">
                <p className="text-sm font-bold">Fotos (opcional)</p>
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed bg-muted/30 p-4 text-xs font-semibold text-muted-foreground hover:bg-muted/60">
                  <Camera className="size-4 text-primary" />
                  <span>Anexar fotos para ajudar o profissional a orçamentar</span>
                  <Upload className="size-3.5" />
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="sr-only"
                    onChange={(e) => {
                      const files = Array.from(e.target.files ?? []);
                      if (files.length === 0) return;
                      const urls = files.map((f) => {
                        const url = URL.createObjectURL(f);
                        registerPhotoFile(url, f);
                        return url;
                      });
                      onUpdateDraft((p) => ({ ...p, photos: [...p.photos, ...urls].slice(0, 4) }));
                    }}
                  />
                </label>
                {draft.photos.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {draft.photos.map((src, idx) => (
                      <div key={src} className="relative size-16 overflow-hidden rounded-xl border">
                        <img src={src} alt={`Foto ${idx + 1}`} className="size-full object-cover" />
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateDraft((p) => ({
                              ...p,
                              photos: p.photos.filter((_, i) => i !== idx),
                            }))
                          }
                          className="absolute top-0.5 right-0.5 flex size-5 items-center justify-center rounded-full bg-foreground/80 text-background cursor-pointer"
                          aria-label="Remover foto"
                        >
                          <X className="size-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Mais opções (duração, complexidade, materiais) */}
              <div className="rounded-2xl border">
                <button
                  type="button"
                  onClick={() => setMoreOptionsOpen((v) => !v)}
                  className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-bold cursor-pointer"
                >
                  <span>Mais opções (duração, complexidade, materiais)</span>
                  <ChevronDown
                    className={`size-4 text-muted-foreground transition-transform ${
                      moreOptionsOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {moreOptionsOpen && (
                  <div className="grid gap-3 border-t p-4 text-xs sm:grid-cols-3">
                    <label className="font-semibold">
                      Duração
                      <select
                        value={draft.extraDuration}
                        onChange={(e) => onUpdateDraft((p) => ({ ...p, extraDuration: e.target.value }))}
                        className="mt-1.5 h-10 w-full rounded-xl border bg-card px-2.5 text-xs font-medium"
                      >
                        <option value="Normal">Normal</option>
                        <option value="Estendida (+2h)">Estendida (+2h)</option>
                      </select>
                    </label>
                    <label className="font-semibold">
                      Complexidade
                      <select
                        value={draft.complexity}
                        onChange={(e) =>
                          onUpdateDraft((p) => ({
                            ...p,
                            complexity: e.target.value as RequestDraft["complexity"],
                          }))
                        }
                        className="mt-1.5 h-10 w-full rounded-xl border bg-card px-2.5 text-xs font-medium"
                      >
                        <option value="Simples">Simples</option>
                        <option value="Médio">Médio</option>
                        <option value="Complexo">Complexo</option>
                      </select>
                    </label>
                    <label className="font-semibold">
                      Materiais
                      <select
                        value={draft.materialsBy}
                        onChange={(e) =>
                          onUpdateDraft((p) => ({
                            ...p,
                            materialsBy: e.target.value as RequestDraft["materialsBy"],
                          }))
                        }
                        className="mt-1.5 h-10 w-full rounded-xl border bg-card px-2.5 text-xs font-medium"
                      >
                        <option value="A combinar">A combinar</option>
                        <option value="Cliente">Eu forneço</option>
                        <option value="Profissional">Profissional traz</option>
                      </select>
                    </label>
                  </div>
                )}
              </div>
            </div>

            <Button type="submit" size="lg" className="h-12 w-full">
              Continuar <ArrowRight className="size-4" />
            </Button>
          </form>
        )}

        {/* PASSO 3: /request/location */}
        {step === "location" && (
          <form
            className="space-y-5"
            onSubmit={(e) => {
              e.preventDefault();
              onChangeStep("price");
            }}
          >
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight">Onde e quando?</h1>
              <p className="mt-1 text-sm text-muted-foreground">
                A morada exata só é partilhada depois da aceitação.
              </p>
            </div>

            {/* Mapa interativo com marcador e botão A minha localização */}
            <div className="rounded-3xl border bg-card p-4 shadow-xs space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-foreground">Toque no mapa para ajustar o marcador</span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    setGpsMsg("A obter a sua localização…");
                    try {
                      const pos = await getCurrentPosition();
                      const m = latLngToMap(pos.lat, pos.lng);
                      onUpdateDraft((p) => ({
                        ...p,
                        mapX: m.x,
                        mapY: m.y,
                        lat: pos.lat,
                        lng: pos.lng,
                        gpsAccuracyM: Math.round(pos.accuracy),
                        zoneName: "Localização atual (GPS)",
                        outsideRadius: false,
                        address: `Localização GPS (${pos.lat.toFixed(5)}, ${pos.lng.toFixed(5)})`,
                      }));
                      setGpsMsg(`Localização obtida (precisão ~${Math.round(pos.accuracy)} m). Pode editar a morada abaixo.`);
                    } catch (err) {
                      setGpsMsg(err instanceof Error ? err.message : "Não foi possível obter a localização.");
                    }
                  }}
                >
                  <Crosshair className="size-3.5 text-primary" />
                  A minha localização
                </Button>
              </div>

              <div
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
                  const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
                  const isFar = x < 18 && y < 22;
                  onUpdateDraft((p) => ({
                    ...p,
                    mapX: Math.max(6, Math.min(94, x)),
                    mapY: Math.max(8, Math.min(92, y)),
                    lat: undefined,
                    lng: undefined,
                    gpsAccuracyM: undefined,
                    outsideRadius: isFar,
                    zoneName: isFar ? "Fora do raio (> 60 km)" : "Maputo · Ponto no mapa",
                  }));
                }}
                className="relative h-56 w-full cursor-crosshair overflow-hidden rounded-2xl border bg-accent"
              >
                <svg className="h-full w-full" viewBox="0 0 600 320" preserveAspectRatio="xMidYMid slice" fill="none">
                  <rect width="600" height="320" fill="#EFF6FF" />
                  <path d="M470 0 C490 95 525 180 565 320 H600 V0 Z" fill="#BFDBFE" fillOpacity="0.65" />
                  <path d="M0 70 L460 110 M0 155 L490 190 M0 240 L520 265" stroke="#ffffff" strokeWidth="10" />
                  <path d="M90 0 L65 320 M210 0 L195 320 M335 0 L320 320 M435 0 L420 320" stroke="#ffffff" strokeWidth="8" />
                </svg>

                <div
                  className="pointer-events-none absolute -translate-x-1/2 -translate-y-full transition-all duration-150"
                  style={{ left: `${draft.mapX}%`, top: `${draft.mapY}%` }}
                >
                  <div className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg ring-4 ring-primary/25">
                    <MapPin className="size-4" />
                  </div>
                </div>

                <span className="absolute bottom-3 left-3 rounded-xl bg-card/95 px-3 py-1.5 text-xs font-bold shadow">
                  {draft.zoneName}
                </span>
              </div>

              {gpsMsg && <p className="text-xs font-medium text-muted-foreground">{gpsMsg}</p>}

              {/* Zonas rápidas (incluindo zona > 60 km para testar sem profissionais perto) */}
              <div className="flex flex-wrap gap-1.5">
                {MAPUTO_ZONES.map((z) => (
                  <button
                    key={z.name}
                    type="button"
                    onClick={() =>
                      onUpdateDraft((p) => ({
                        ...p,
                        mapX: z.x,
                        mapY: z.y,
                        lat: undefined,
                        lng: undefined,
                        gpsAccuracyM: undefined,
                        zoneName: z.name,
                        outsideRadius: z.outsideRadius,
                        address: z.addressHint,
                      }))
                    }
                    className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                      draft.zoneName === z.name
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {z.name}
                  </button>
                ))}
              </div>

              <label className="block text-sm font-bold pt-1">
                Morada ou referência
                <input
                  required
                  value={draft.address}
                  onChange={(e) => onUpdateDraft((p) => ({ ...p, address: e.target.value }))}
                  placeholder="Ex.: Av. Julius Nyerere, nº 420, perto da Padaria"
                  className="mt-1.5 h-11 w-full rounded-xl border bg-card px-3 text-sm font-normal"
                />
              </label>
            </div>

            {/* Agora ou Agendar + Urgente */}
            <div className="rounded-3xl border bg-card p-5 shadow-xs space-y-4">
              <div>
                <p className="text-sm font-bold">Quando precisa?</p>
                <div className="mt-2 grid grid-cols-2 gap-2 rounded-xl bg-muted p-1 text-sm font-semibold">
                  {(["Agora", "Agendar"] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => onUpdateDraft((p) => ({ ...p, timing: t }))}
                      className={`rounded-lg py-2 transition-colors cursor-pointer ${
                        draft.timing === t ? "bg-card text-foreground shadow-2xs" : "text-muted-foreground"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {draft.timing === "Agendar" && (
                <div className="grid grid-cols-2 gap-3">
                  <label className="text-xs font-semibold">
                    Data
                    <div className="relative mt-1.5">
                      <Calendar className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
                      <input
                        type="date"
                        value={draft.scheduledDate}
                        onChange={(e) => onUpdateDraft((p) => ({ ...p, scheduledDate: e.target.value }))}
                        className="h-10 w-full rounded-xl border bg-card pr-2 pl-8 text-xs"
                      />
                    </div>
                  </label>
                  <label className="text-xs font-semibold">
                    Hora
                    <input
                      type="time"
                      value={draft.scheduledTime}
                      onChange={(e) => onUpdateDraft((p) => ({ ...p, scheduledTime: e.target.value }))}
                      className="mt-1.5 h-10 w-full rounded-xl border bg-card px-3 text-xs"
                    />
                  </label>
                </div>
              )}

              <div className="flex items-center justify-between border-t pt-4">
                <div>
                  <p className="text-sm font-bold">Urgente</p>
                  <p className="text-xs text-muted-foreground">Prioridade imediata aos profissionais disponíveis</p>
                </div>
                <button
                  type="button"
                  onClick={() => onUpdateDraft((p) => ({ ...p, urgent: !p.urgent }))}
                  aria-pressed={draft.urgent}
                  className={`h-7 w-12 rounded-full p-1 transition-colors cursor-pointer ${
                    draft.urgent ? "bg-primary" : "bg-muted"
                  }`}
                >
                  <span
                    className={`block size-5 rounded-full bg-white shadow transition-transform ${
                      draft.urgent ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
            </div>

            <Button type="submit" size="lg" className="h-12 w-full">
              Ver preço <ArrowRight className="size-4" />
            </Button>
          </form>
        )}

        {/* PASSO 4: /request/price */}
        {step === "price" && (
          draft.outsideRadius ? (
            <div className="rounded-3xl border bg-card p-6 text-center shadow-sm space-y-5">
              <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-amber-50 text-amber ring-1 ring-amber-200">
                <AlertCircle className="size-7" />
              </div>
              <div>
                <h1 className="text-2xl font-extrabold tracking-tight">Sem profissionais perto</h1>
                <p className="mt-2 text-sm text-muted-foreground">
                  Não encontrámos profissionais disponíveis num raio de 60 km para{" "}
                  <span className="font-semibold text-foreground">{draft.zoneName}</span>.
                </p>
              </div>

              {recheckingMsg && (
                <p className="rounded-xl bg-muted px-4 py-2.5 text-xs font-medium text-foreground">
                  {recheckingMsg}
                </p>
              )}

              <div className="grid gap-2.5 text-left">
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 justify-between"
                  onClick={() =>
                    setRecheckingMsg("Vamos notificá-lo assim que um profissional ficar disponível nesta zona.")
                  }
                >
                  <span>Tentar daqui a pouco</span>
                  <Clock className="size-4 text-muted-foreground" />
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  className="h-11 justify-between"
                  onClick={() => {
                    setRecheckingMsg(null);
                    onChangeStep("location");
                  }}
                >
                  <span>Escolher outro local</span>
                  <MapPin className="size-4 text-muted-foreground" />
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  className="h-11 justify-between"
                  onClick={() => {
                    setRecheckingMsg(null);
                    onChangeStep("category");
                  }}
                >
                  <span>Escolher outro serviço</span>
                  <Search className="size-4 text-muted-foreground" />
                </Button>

                <Button
                  type="button"
                  className="h-11 justify-between"
                  onClick={() =>
                    setRecheckingMsg("Verificação concluída: ainda sem profissionais num raio de 60 km neste local.")
                  }
                >
                  <span>Verificar novamente</span>
                  <RefreshCw className="size-4" />
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  className="h-11 justify-between"
                  onClick={() => {
                    setRecheckingMsg(null);
                    onChangeStep("location");
                  }}
                >
                  <span>Alterar o local</span>
                  <Navigation className="size-4 text-muted-foreground" />
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div>
                <h1 className="text-2xl font-extrabold tracking-tight">Estimativa de preço</h1>
                <p className="mt-1 text-sm text-muted-foreground">
                  Calculada a partir do serviço, duração, distância e horário. Paga diretamente ao profissional.
                </p>
              </div>

              <div className="rounded-3xl border bg-card p-6 shadow-xs space-y-4">
                <div className="flex items-center justify-between border-b pb-3">
                  <div>
                    <p className="text-xs font-semibold text-primary">
                      {draft.isSpecialRequest ? "PEDIDO ESPECIAL" : selectedCategory.group.toUpperCase()}
                    </p>
                    <h2 className="text-lg font-extrabold">{selectedCategory.name}</h2>
                  </div>
                  <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold">
                    {draft.timing === "Agora" ? "Hoje · Agora" : `${draft.scheduledDate} · ${draft.scheduledTime}`}
                  </span>
                </div>

                <dl className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">
                      Serviço ({draft.quantity} {selectedCategory.unitLabel.toLowerCase()})
                    </dt>
                    <dd className="font-semibold">{priceBreakdown.baseService.toLocaleString("pt-PT")} MT</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">
                      Duração e complexidade ({draft.complexity}
                      {draft.urgent ? " · Urgente" : ""})
                    </dt>
                    <dd className="font-semibold">{priceBreakdown.durationCharge.toLocaleString("pt-PT")} MT</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Deslocação ({draft.zoneName})</dt>
                    <dd className="font-semibold">{priceBreakdown.travelCharge.toLocaleString("pt-PT")} MT</dd>
                  </div>
                  <div className="flex justify-between border-t pt-3 text-base">
                    <dt className="font-extrabold">Total estimado</dt>
                    <dd className="font-extrabold text-primary">
                      {priceBreakdown.total.toLocaleString("pt-PT")} MT
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Pagamento: Dinheiro ou M-Pesa */}
              <div className="rounded-3xl border bg-card p-5 shadow-xs space-y-3">
                <p className="text-sm font-bold">Forma de pagamento (direto ao profissional)</p>
                <div className="grid grid-cols-2 gap-3">
                  {(["Dinheiro", "M-Pesa"] as const).map((method) => {
                    const active = draft.paymentMethod === method;
                    return (
                      <button
                        key={method}
                        type="button"
                        onClick={() => onUpdateDraft((p) => ({ ...p, paymentMethod: method }))}
                        className={`rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                          active
                            ? "border-primary bg-accent/50 ring-2 ring-primary/20"
                            : "bg-card hover:bg-muted/40"
                        }`}
                      >
                        <p className={`text-base font-extrabold ${method === "M-Pesa" ? "text-destructive" : "text-primary"}`}>
                          {method}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {method === "Dinheiro" ? "Paga no fim do serviço" : "Transferência direta"}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {submitError && <p className="text-xs font-medium text-destructive">{submitError}</p>}
              <Button
                type="button"
                size="lg"
                className="h-12 w-full"
                disabled={submitting}
                onClick={async () => {
                  setSubmitting(true);
                  setSubmitError(null);
                  try {
                    await onSubmitOrder(priceBreakdown.total, selectedCategory.name);
                  } catch (err) {
                    setSubmitError(err instanceof Error ? err.message : "Não foi possível enviar o pedido.");
                  } finally {
                    setSubmitting(false);
                  }
                }}
              >
                {submitting ? "A enviar pedido…" : "Confirmar e procurar profissional"}
              </Button>
            </div>
          )
        )}
      </main>

      {/* Modal Sugira um serviço */}
      {suggestOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setSuggestOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl border bg-card p-6 text-card-foreground shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="text-lg font-extrabold">Sugira um serviço</h2>
              <Button type="button" variant="ghost" size="icon" onClick={() => setSuggestOpen(false)}>
                <X className="size-4" />
              </Button>
            </div>
            {suggestSent ? (
              <div className="space-y-4 pt-4">
                <p className="text-sm text-muted-foreground">
                  Obrigado! A sua sugestão de serviço («{suggestName}») foi registada para avaliarmos acrescentar à TáFeito.
                </p>
                <Button
                  type="button"
                  className="w-full"
                  onClick={() => {
                    setSuggestOpen(false);
                    onUpdateDraft((p) => ({ ...p, isSpecialRequest: true, description: suggestNotes }));
                    onChangeStep("details");
                  }}
                >
                  Fazer pedido especial agora
                </Button>
              </div>
            ) : (
              <form
                className="mt-4 space-y-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (suggestName.trim()) setSuggestSent(true);
                }}
              >
                <label className="block text-sm font-medium">
                  Nome do serviço
                  <input
                    required
                    value={suggestName}
                    onChange={(e) => setSuggestName(e.target.value)}
                    placeholder="Ex.: Afinação de piano"
                    className="mt-1 h-10 w-full rounded-xl border bg-card px-3 text-sm"
                  />
                </label>
                <label className="block text-sm font-medium">
                  Detalhes (opcional)
                  <textarea
                    rows={3}
                    value={suggestNotes}
                    onChange={(e) => setSuggestNotes(e.target.value)}
                    className="mt-1 w-full rounded-xl border bg-card p-3 text-sm"
                  />
                </label>
                <div className="flex justify-end gap-2 pt-2">
                  <Button type="button" variant="outline" onClick={() => setSuggestOpen(false)}>
                    Fechar
                  </Button>
                  <Button type="submit">Enviar sugestão</Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
