/**
 * Camada de dados TáFeito ↔ Supabase.
 * Todas as funções usam a sessão atual; a segurança real está no RLS (SQL Etapa 1 + patch Etapa 2).
 */
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import { ALL_61_CATEGORIES } from "../data/categories61";
import type { ClientMessageThread, ClientOrder, ClientProfileState, RequestDraft } from "../components/client/types";
import type {
  ProCertDoc,
  ProJobRequest,
  ProProfileState,
  ProScheduleDay,
  ProWalletTx,
  VerificationStatus,
} from "../components/pro/types";
import type {
  CompanyAccountProfile,
  CompanyCandidate,
  CompanyJobPosting,
  MozambiqueProvince,
} from "../components/company/types";

/* ------------------------------------------------------------------ */
/* Tipos e utilitários                                                 */
/* ------------------------------------------------------------------ */

export type UiRole = "client" | "pro" | "empresa";
export type DbRole = "client" | "pro" | "company";

export const toDbRole = (r: UiRole): DbRole => (r === "empresa" ? "company" : r);
export const fromDbRole = (r: DbRole): UiRole => (r === "company" ? "empresa" : r);

export interface AuthenticatedPayload {
  userId: string;
  role: UiRole;
  name: string;
  phone: string;
  email: string;
  companyName?: string;
  province?: MozambiqueProvince;
}

interface ProfileRow {
  id: string;
  role: DbRole;
  active_mode: DbRole;
  full_name: string;
  company_name: string | null;
  phone: string | null;
  email: string | null;
  avatar_url: string | null;
  province: string | null;
  saved_address: string | null;
  notifications_enabled: boolean;
}

interface RequestRow {
  id: string;
  client_id: string;
  pro_id: string | null;
  category_id: string;
  category_name: string;
  title: string | null;
  description: string;
  address: string;
  zone_name: string | null;
  timing: "now" | "scheduled";
  scheduled_at: string | null;
  urgent: boolean;
  status: "open" | "accepted" | "on_the_way" | "in_progress" | "completed" | "cancelled";
  payment_method: "cash" | "mpesa";
  estimated_total_mt: number | null;
  final_amount_mt: number | null;
  commission_mt: number | null;
  rating: number | null;
  review: string | null;
  lat: number | null;
  lng: number | null;
  completed_at: string | null;
  created_at: string;
}

const LABEL_LOGIN_ROLE: Record<UiRole, string> = { client: "Cliente", pro: "Profissional", empresa: "Empresa" };

function translateError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) return "Telemóvel/email ou palavra-passe incorretos.";
  if (m.includes("already registered") || m.includes("already been registered")) {
    return "Já existe uma conta com estes dados. Use «Entrar».";
  }
  if (m.includes("token has expired") || m.includes("otp") || m.includes("invalid token")) {
    return "Código inválido ou expirado. Peça um novo código.";
  }
  if (m.includes("email not confirmed")) return "Confirme o seu email antes de entrar.";
  if (m.includes("phone not confirmed")) return "Confirme o seu telemóvel antes de entrar.";
  if (m.includes("rate limit") || m.includes("too many")) return "Demasiadas tentativas. Aguarde um minuto e tente de novo.";
  if (m.includes("failed to fetch") || m.includes("network")) return "Sem ligação à internet. Verifique a rede e tente de novo.";
  if (m.includes("sms") || m.includes("provider")) return "Não foi possível enviar o SMS. Tente mais tarde.";
  return message;
}

function unwrap<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(translateError(res.error.message));
  return res.data as T;
}

function assertConfigured() {
  if (!isSupabaseConfigured) {
    throw new Error("A ligação ao servidor não está configurada (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY).");
  }
}

export async function currentUserId(): Promise<string> {
  assertConfigured();
  const { data } = await supabase.auth.getSession();
  const id = data.session?.user.id;
  if (!id) throw new Error("Sessão expirada. Inicie sessão novamente.");
  return id;
}

export function timeAgo(iso: string): string {
  const diffMin = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (diffMin < 1) return "Agora";
  if (diffMin < 60) return `Há ${diffMin} min`;
  const h = Math.floor(diffMin / 60);
  if (h < 24) return `Há ${h} h`;
  const d = Math.floor(h / 24);
  if (d === 1) return "Ontem";
  if (d < 7) return `Há ${d} dias`;
  return new Date(iso).toLocaleDateString("pt-PT", { day: "2-digit", month: "short", year: "numeric" });
}

const fmtClock = (iso: string) =>
  new Date(iso).toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Maputo" });

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("pt-PT", { day: "2-digit", month: "short", year: "numeric", timeZone: "Africa/Maputo" });

function whenLabel(row: Pick<RequestRow, "timing" | "scheduled_at" | "urgent">): string {
  if (row.timing === "now" || !row.scheduled_at) return `Hoje · Agora${row.urgent ? " (Urgente)" : ""}`;
  const d = new Date(row.scheduled_at).toLocaleString("pt-PT", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Maputo",
  });
  return `${d}${row.urgent ? " (Urgente)" : ""}`;
}

/* ------------------------------------------------------------------ */
/* Telemóvel (Moçambique)                                              */
/* ------------------------------------------------------------------ */

/** "84 123 4567" | "+258841234567" → "+258841234567" (ou null se inválido). */
export function normalizeMzPhone(raw: string): string | null {
  let digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("258")) digits = digits.slice(3);
  return /^8[2-7]\d{7}$/.test(digits) ? `+258${digits}` : null;
}

export function prettyMzPhone(e164: string): string {
  const d = e164.replace(/\D/g, "").replace(/^258/, "");
  return d.length === 9 ? `+258 ${d.slice(0, 2)} ${d.slice(2, 5)} ${d.slice(5)}` : e164;
}

/* ------------------------------------------------------------------ */
/* Autenticação                                                        */
/* ------------------------------------------------------------------ */

async function payloadFromUser(userId: string, authEmail?: string | null): Promise<AuthenticatedPayload> {
  const res = await supabase.from("profiles").select("*").eq("id", userId).single();
  if (res.error || !res.data) throw new Error("Não foi possível carregar o seu perfil. Tente novamente.");
  const row = res.data as ProfileRow;
  return {
    userId,
    role: fromDbRole(row.role),
    name: row.full_name,
    phone: row.phone ?? "",
    email: row.email ?? authEmail ?? "",
    companyName: row.company_name ?? undefined,
    province: (row.province ?? undefined) as MozambiqueProvince | undefined,
  };
}

/** Restaura a sessão guardada no browser (se existir). */
export async function restoreSession(): Promise<AuthenticatedPayload | null> {
  if (!isSupabaseConfigured) return null;
  const { data } = await supabase.auth.getSession();
  if (!data.session) return null;
  try {
    return await payloadFromUser(data.session.user.id, data.session.user.email);
  } catch {
    return null;
  }
}

export interface SignUpInput {
  role: UiRole;
  firstName: string;
  lastName: string;
  phone: string; // como escrito pelo utilizador (sem +258)
  password: string;
  email?: string;
  companyName?: string;
}

/**
 * Cria a conta por telemóvel. O Supabase envia um SMS real (precisa de fornecedor SMS ativo).
 * Se o projeto tiver "confirmação de telemóvel" desligada, devolve já o utilizador autenticado.
 */
export async function signUpWithPhone(input: SignUpInput): Promise<{ payload: AuthenticatedPayload | null }> {
  assertConfigured();
  const e164 = normalizeMzPhone(input.phone);
  if (!e164) throw new Error("Número de telemóvel inválido.");
  const fullName = `${input.firstName.trim()} ${input.lastName.trim()}`.trim();
  const { data, error } = await supabase.auth.signUp({
    phone: e164,
    password: input.password,
    options: {
      data: {
        role: toDbRole(input.role),
        full_name: fullName,
        phone: prettyMzPhone(e164),
        company_name: input.role === "empresa" ? (input.companyName ?? "").trim() : undefined,
      },
    },
  });
  if (error) throw new Error(translateError(error.message));
  if (data.session && data.user) {
    await afterSignUp(input.email);
    return { payload: await payloadFromUser(data.user.id) };
  }
  return { payload: null };
}

export async function confirmPhoneCode(phone: string, code: string, email?: string): Promise<AuthenticatedPayload> {
  assertConfigured();
  const e164 = normalizeMzPhone(phone);
  if (!e164) throw new Error("Número de telemóvel inválido.");
  const { data, error } = await supabase.auth.verifyOtp({ phone: e164, token: code.trim(), type: "sms" });
  if (error) throw new Error(translateError(error.message));
  if (!data.user) throw new Error("Não foi possível confirmar o código.");
  await afterSignUp(email);
  return payloadFromUser(data.user.id);
}

/** Guarda o email (opcional) no perfil e pede ao Supabase para o associar à conta. */
async function afterSignUp(email?: string) {
  const clean = email?.trim();
  if (!clean) return;
  try {
    const uid = await currentUserId();
    await supabase.from("profiles").update({ email: clean }).eq("id", uid);
    await supabase.auth.updateUser({ email: clean }); // envia email de confirmação
  } catch {
    /* o email é opcional: não bloqueia o registo */
  }
}

export async function signInWithPassword(
  identifier: string,
  password: string,
  expectedRole: UiRole,
): Promise<AuthenticatedPayload> {
  assertConfigured();
  const id = identifier.trim();
  let res;
  if (id.includes("@")) {
    res = await supabase.auth.signInWithPassword({ email: id, password });
  } else {
    const e164 = normalizeMzPhone(id);
    if (!e164) throw new Error("Introduza um telemóvel válido (ex.: 84 123 4567) ou um email.");
    res = await supabase.auth.signInWithPassword({ phone: e164, password });
  }
  if (res.error || !res.data.user) throw new Error(translateError(res.error?.message ?? "Erro ao entrar."));

  const payload = await payloadFromUser(res.data.user.id, res.data.user.email);
  if (payload.role !== expectedRole) {
    await supabase.auth.signOut();
    throw new Error(
      `Esta conta é de ${LABEL_LOGIN_ROLE[payload.role]}. Escolha o perfil «${LABEL_LOGIN_ROLE[payload.role]}» para entrar.`,
    );
  }
  return payload;
}

export async function requestPasswordReset(identifier: string): Promise<void> {
  assertConfigured();
  const id = identifier.trim();
  if (!id.includes("@")) {
    throw new Error("Para recuperar a palavra-passe use o email associado à conta.");
  }
  const redirectTo = typeof window !== "undefined" ? window.location.origin : undefined;
  const { error } = await supabase.auth.resetPasswordForEmail(id, { redirectTo });
  if (error) throw new Error(translateError(error.message));
}

export async function signOut(): Promise<void> {
  if (!isSupabaseConfigured) return;
  await supabase.auth.signOut();
}

/** Elimina a conta de verdade (Edge Function `delete-account`) e termina a sessão local. */
export async function deleteMyAccount(): Promise<void> {
  assertConfigured();
  const { data, error } = await supabase.functions.invoke("delete-account", { method: "POST" });
  if (error) {
    // tenta extrair a mensagem enviada pela função (ex.: trabalhos em curso)
    let msg = "Não foi possível eliminar a conta. Tente novamente.";
    const ctx = (error as { context?: Response }).context;
    if (ctx && typeof ctx.json === "function") {
      try {
        const body = (await ctx.json()) as { error?: string };
        if (body.error) msg = body.error;
      } catch {
        /* mantém mensagem genérica */
      }
    }
    throw new Error(msg);
  }
  if (data && (data as { error?: string }).error) throw new Error((data as { error: string }).error);
  try {
    await supabase.auth.signOut({ scope: "local" });
  } catch {
    /* utilizador já não existe: ignorar */
  }
}

export async function setActiveMode(mode: "client" | "pro"): Promise<void> {
  const uid = await currentUserId();
  const { error } = await supabase.from("profiles").update({ active_mode: mode }).eq("id", uid);
  if (error) throw new Error(translateError(error.message));
}

/* ------------------------------------------------------------------ */
/* Upload de ficheiros (com compressão de imagens)                     */
/* ------------------------------------------------------------------ */

const photoFiles = new Map<string, File>();

/** Liga o URL temporário (blob:) usado na pré-visualização ao ficheiro real, para o upload. */
export function registerPhotoFile(objectUrl: string, file: File) {
  photoFiles.set(objectUrl, file);
}

interface PreparedFile {
  blob: Blob;
  contentType: string;
  ext: string;
}

async function prepareFile(file: File): Promise<PreparedFile> {
  if (file.type === "application/pdf") return { blob: file, contentType: "application/pdf", ext: "pdf" };
  if (!file.type.startsWith("image/")) throw new Error("Formato não suportado. Use foto (JPG/PNG) ou PDF.");
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/jpeg", 0.82));
      if (blob) return { blob, contentType: "image/jpeg", ext: "jpg" };
    }
  } catch {
    /* sem compressão: envia o original */
  }
  const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
  return { blob: file, contentType: file.type, ext };
}

async function uploadTo(bucket: string, path: string, file: File, upsert = false): Promise<string> {
  const p = await prepareFile(file);
  const fullPath = path.replace("{ext}", p.ext);
  const { error } = await supabase.storage.from(bucket).upload(fullPath, p.blob, {
    contentType: p.contentType,
    upsert,
  });
  if (error) {
    const big = error.message.toLowerCase().includes("size");
    throw new Error(big ? "O ficheiro é demasiado grande." : translateError(error.message));
  }
  return fullPath;
}

/** Foto de perfil (bucket público). Devolve o URL público. */
export async function uploadAvatar(file: File): Promise<string> {
  const uid = await currentUserId();
  const path = await uploadTo("avatars", `${uid}/avatar.{ext}`, file, true);
  const { data } = supabase.storage.from("avatars").getPublicUrl(path);
  const url = `${data.publicUrl}?t=${Date.now()}`;
  await supabase.from("profiles").update({ avatar_url: url }).eq("id", uid);
  return url;
}

/* ------------------------------------------------------------------ */
/* GPS                                                                 */
/* ------------------------------------------------------------------ */

// Mapeamento do mapa ilustrado da app (0–100 %) para coordenadas aproximadas da área de Maputo.
const MAP = { latTop: -25.8, latBottom: -26.05, lngLeft: 32.45, lngRight: 32.7 };

export function mapToLatLng(x: number, y: number): { lat: number; lng: number } {
  return {
    lat: MAP.latTop + (MAP.latBottom - MAP.latTop) * (y / 100),
    lng: MAP.lngLeft + (MAP.lngRight - MAP.lngLeft) * (x / 100),
  };
}

export function latLngToMap(lat: number, lng: number): { x: number; y: number } {
  const x = ((lng - MAP.lngLeft) / (MAP.lngRight - MAP.lngLeft)) * 100;
  const y = ((lat - MAP.latTop) / (MAP.latBottom - MAP.latTop)) * 100;
  return { x: Math.max(6, Math.min(94, Math.round(x))), y: Math.max(8, Math.min(92, Math.round(y))) };
}

export function getCurrentPosition(): Promise<{ lat: number; lng: number; accuracy: number }> {
  return new Promise((resolve, reject) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      reject(new Error("Este dispositivo não suporta localização GPS."));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude, accuracy: pos.coords.accuracy }),
      (err) =>
        reject(
          new Error(
            err.code === err.PERMISSION_DENIED
              ? "Permissão de localização negada. Ative-a nas definições do browser."
              : "Não foi possível obter a sua localização. Tente novamente.",
          ),
        ),
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 15000 },
    );
  });
}

/* ------------------------------------------------------------------ */
/* Nomes e contactos da contraparte (RLS só deixa ver pedidos atribuídos) */
/* ------------------------------------------------------------------ */

async function fetchPeople(ids: string[]): Promise<Record<string, { name: string; phone: string }>> {
  const unique = Array.from(new Set(ids.filter(Boolean)));
  if (unique.length === 0) return {};
  const res = await supabase.from("profiles").select("id, full_name, phone").in("id", unique);
  const out: Record<string, { name: string; phone: string }> = {};
  for (const r of (res.data ?? []) as { id: string; full_name: string; phone: string | null }[]) {
    out[r.id] = { name: r.full_name, phone: r.phone ?? "" };
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Tempo real                                                          */
/* ------------------------------------------------------------------ */

export function subscribeToChanges(tables: string[], onChange: () => void): () => void {
  if (!isSupabaseConfigured) return () => {};
  const channel = supabase.channel(`tf-${Math.random().toString(36).slice(2)}`);
  for (const table of tables) {
    channel.on("postgres_changes", { event: "*", schema: "public", table }, () => onChange());
  }
  channel.subscribe();
  return () => {
    void supabase.removeChannel(channel);
  };
}

/* ------------------------------------------------------------------ */
/* CLIENTE                                                             */
/* ------------------------------------------------------------------ */

export async function fetchClientProfile(): Promise<ClientProfileState> {
  const uid = await currentUserId();
  const row = unwrap<ProfileRow>(await supabase.from("profiles").select("*").eq("id", uid).single());
  return {
    name: row.full_name,
    phone: row.phone ?? "",
    email: row.email ?? "",
    notificationsEnabled: row.notifications_enabled,
    savedAddress: row.saved_address ?? "",
  };
}

export async function saveClientProfile(p: ClientProfileState): Promise<void> {
  const uid = await currentUserId();
  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: p.name,
      phone: p.phone,
      email: p.email || null,
      saved_address: p.savedAddress || null,
      notifications_enabled: p.notificationsEnabled,
    })
    .eq("id", uid);
  if (error) throw new Error(translateError(error.message));
}

const CLIENT_STATUS: Record<RequestRow["status"], ClientOrder["status"]> = {
  open: "A procurar profissional",
  accepted: "Profissional atribuído",
  on_the_way: "Profissional a caminho",
  in_progress: "Serviço em curso",
  completed: "Concluído",
  cancelled: "Cancelado",
};

export async function fetchClientOrders(): Promise<ClientOrder[]> {
  const uid = await currentUserId();
  const rows = unwrap<RequestRow[]>(
    await supabase.from("service_requests").select("*").eq("client_id", uid).order("created_at", { ascending: false }).limit(100),
  );
  const people = await fetchPeople(rows.map((r) => r.pro_id ?? ""));
  return rows.map((r) => ({
    id: r.id,
    categoryName: r.category_name,
    description: r.description,
    address: r.address,
    whenLabel: whenLabel(r),
    urgent: r.urgent,
    paymentMethod: r.payment_method === "mpesa" ? "M-Pesa" : "Dinheiro",
    estimatedTotalMt: Number(r.final_amount_mt ?? r.estimated_total_mt ?? 0),
    status: CLIENT_STATUS[r.status],
    proName: r.pro_id ? people[r.pro_id]?.name : undefined,
    createdAt: timeAgo(r.created_at),
  }));
}

export async function createServiceRequest(
  draft: RequestDraft,
  estimatedTotalMt: number,
  category: { id: string; name: string },
): Promise<void> {
  const uid = await currentUserId();
  const requestId = crypto.randomUUID();

  // 1) fotos (se falhar, o pedido não é criado)
  const photoPaths: string[] = [];
  for (let i = 0; i < draft.photos.length; i++) {
    const file = photoFiles.get(draft.photos[i] ?? "");
    if (!file) continue;
    photoPaths.push(await uploadTo("service-photos", `${uid}/${requestId}/${i + 1}-${Date.now()}.{ext}`, file));
  }

  // 2) localização: GPS real se existir; senão, ponto escolhido no mapa
  const point =
    draft.lat !== undefined && draft.lng !== undefined
      ? { lat: draft.lat, lng: draft.lng }
      : mapToLatLng(draft.mapX, draft.mapY);
  const province =
    /matola|manhi/i.test(draft.zoneName) ? "Maputo Província (Sul)" : "Maputo Cidade (Sul)";

  const proposal = Number(draft.specialProposalMt.replace(/[^\d.]/g, ""));

  const { error } = await supabase.from("service_requests").insert({
    id: requestId,
    client_id: uid,
    category_id: category.id,
    category_name: category.name,
    title: category.name,
    description: draft.description.trim() || `Pedido de ${category.name}`,
    photos: photoPaths,
    quantity: draft.quantity,
    complexity: draft.complexity,
    materials_by: draft.materialsBy,
    extra_duration: draft.extraDuration,
    is_special_request: draft.isSpecialRequest,
    special_proposal_mt: Number.isFinite(proposal) && proposal > 0 ? proposal : null,
    address: draft.address,
    zone_name: draft.zoneName,
    province,
    lat: point.lat,
    lng: point.lng,
    gps_accuracy_m: draft.gpsAccuracyM ?? null,
    outside_radius: draft.outsideRadius,
    timing: draft.timing === "Agora" ? "now" : "scheduled",
    scheduled_at:
      draft.timing === "Agendar" ? new Date(`${draft.scheduledDate}T${draft.scheduledTime}:00+02:00`).toISOString() : null,
    urgent: draft.urgent,
    payment_method: draft.paymentMethod === "M-Pesa" ? "mpesa" : "cash",
    estimated_total_mt: estimatedTotalMt,
  });
  if (error) throw new Error(translateError(error.message));
}

export async function cancelServiceRequest(requestId: string): Promise<void> {
  const { error } = await supabase
    .from("service_requests")
    .update({ status: "cancelled", cancel_reason: "Cancelado pelo cliente" })
    .eq("id", requestId);
  if (error) throw new Error(translateError(error.message));
}

/* ------------------------------------------------------------------ */
/* CHAT (Cliente e Profissional)                                       */
/* ------------------------------------------------------------------ */

export async function fetchThreads(as: "client" | "pro"): Promise<ClientMessageThread[]> {
  const uid = await currentUserId();
  const column = as === "client" ? "client_id" : "pro_id";
  const reqs = unwrap<RequestRow[]>(
    await supabase
      .from("service_requests")
      .select("*")
      .eq(column, uid)
      .not("pro_id", "is", null)
      .neq("status", "cancelled")
      .order("created_at", { ascending: false })
      .limit(50),
  );
  if (reqs.length === 0) return [];

  const people = await fetchPeople(reqs.map((r) => (as === "client" ? (r.pro_id ?? "") : r.client_id)));
  const msgRes = await supabase
    .from("messages")
    .select("id, request_id, sender_id, body, created_at")
    .in(
      "request_id",
      reqs.map((r) => r.id),
    )
    .order("created_at", { ascending: true })
    .limit(1000);
  const msgs = (msgRes.data ?? []) as { id: string; request_id: string; sender_id: string; body: string; created_at: string }[];
  const other = as === "client" ? "pro" : "client";

  return reqs.map((r) => {
    const mine = msgs.filter((m) => m.request_id === r.id);
    const last = mine[mine.length - 1];
    const counterpartId = as === "client" ? (r.pro_id ?? "") : r.client_id;
    return {
      id: r.id,
      proName: people[counterpartId]?.name ?? (as === "client" ? "Profissional" : "Cliente"),
      category: `${r.category_name}${r.zone_name ? ` · ${r.zone_name}` : ""}`,
      lastMessage: last?.body ?? "Conversa iniciada.",
      time: last ? fmtClock(last.created_at) : "",
      messages: mine.map((m) => ({
        sender: m.sender_id === uid ? as : other,
        text: m.body,
        time: fmtClock(m.created_at),
      })),
    };
  });
}

export async function sendMessage(requestId: string, text: string): Promise<void> {
  const uid = await currentUserId();
  const { error } = await supabase.from("messages").insert({ request_id: requestId, sender_id: uid, body: text.trim() });
  if (error) throw new Error(translateError(error.message));
}

/* ------------------------------------------------------------------ */
/* PROFISSIONAL                                                        */
/* ------------------------------------------------------------------ */

const CATEGORY_NAME_TO_ID = new Map(ALL_61_CATEGORIES.map((c) => [c.name, c.id]));
const CATEGORY_ID_TO_NAME = new Map(ALL_61_CATEGORIES.map((c) => [c.id, c.name]));

const IDENTITY_UI: Record<string, VerificationStatus> = {
  not_submitted: "Não submetido",
  rejected: "Não submetido",
  pending: "Em verificação",
  verified: "Verificado",
};

interface ProDetailsRow {
  profile_id: string;
  categories: string[];
  special_categories: string[];
  special_requests_enabled: boolean;
  prices_by_service: Record<string, string>;
  about_me: string;
  available: boolean;
  work_zone_label: string | null;
  work_radius_km: number;
  work_lat: number | null;
  work_lng: number | null;
  schedule: ProScheduleDay[];
  identity_status: string;
  identity_doc_type: "BI" | "Passaporte" | "DIRE" | null;
  identity_doc_number: string | null;
  phone_verified: boolean;
  rating: number;
  review_count: number;
  completed_count: number;
  balance_mt: number;
  total_earnings_mt: number;
}

interface CertRow {
  id: string;
  title: string;
  cert_type: "CV" | "Certificado";
  status: "pending" | "approved" | "rejected";
}

export async function fetchProState(): Promise<ProProfileState> {
  const uid = await currentUserId();
  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);

  const [pRes, dRes, cRes, mRes] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", uid).single(),
    supabase.from("pro_details").select("*").eq("profile_id", uid).single(),
    supabase.from("pro_certificates").select("*").eq("pro_id", uid).order("created_at", { ascending: true }),
    supabase
      .from("service_requests")
      .select("final_amount_mt, commission_mt")
      .eq("pro_id", uid)
      .eq("status", "completed")
      .gte("completed_at", monthStart.toISOString()),
  ]);
  const p = unwrap<ProfileRow>(pRes);
  const d = unwrap<ProDetailsRow>(dRes);
  const certs = (cRes.data ?? []) as CertRow[];
  const monthRows = (mRes.data ?? []) as { final_amount_mt: number | null; commission_mt: number | null }[];
  const monthEarningsMt = monthRows.reduce((s, r) => s + Number(r.final_amount_mt ?? 0) - Number(r.commission_mt ?? 0), 0);
  const rating = Number(d.rating);

  return {
    name: p.full_name,
    phone: p.phone ?? "",
    email: p.email ?? "",
    available: d.available,
    identityStatus: IDENTITY_UI[d.identity_status] ?? "Não submetido",
    identityDocType: d.identity_doc_type ?? "BI",
    identityDocNumber: d.identity_doc_number ?? "",
    phoneVerified: d.phone_verified,
    rating,
    reviewCount: d.review_count,
    completedCount: d.completed_count,
    // Ainda não há avaliação por critério na base de dados: mostra a média geral.
    metrics: { qualidade: rating, pontualidade: rating, atendimento: rating },
    selectedServices: d.categories.map((id) => CATEGORY_ID_TO_NAME.get(id)).filter((n): n is string => Boolean(n)),
    aboutMe: d.about_me,
    specialRequestsEnabled: d.special_requests_enabled,
    specialCategories: d.special_categories,
    pricesByService: d.prices_by_service ?? {},
    workRadiusKm: d.work_radius_km,
    workZoneLabel: d.work_zone_label ?? "",
    schedule: d.schedule,
    certs: certs.map<ProCertDoc>((c) => ({
      id: c.id,
      title: c.title,
      type: c.cert_type,
      status: c.status === "approved" ? "Aprovado" : "Em análise",
    })),
    balanceMt: Number(d.balance_mt),
    totalEarningsMt: Number(d.total_earnings_mt),
    monthEarningsMt,
  };
}

/** Guarda tudo o que o profissional pode editar (campos protegidos são ignorados pelo servidor). */
export async function saveProState(next: ProProfileState): Promise<void> {
  const uid = await currentUserId();
  const a = await supabase
    .from("profiles")
    .update({ full_name: next.name, phone: next.phone, email: next.email || null })
    .eq("id", uid);
  if (a.error) throw new Error(translateError(a.error.message));

  const b = await supabase
    .from("pro_details")
    .update({
      categories: next.selectedServices.map((n) => CATEGORY_NAME_TO_ID.get(n)).filter((id): id is string => Boolean(id)),
      special_categories: next.specialCategories,
      special_requests_enabled: next.specialRequestsEnabled,
      prices_by_service: next.pricesByService,
      about_me: next.aboutMe,
      available: next.available,
      work_zone_label: next.workZoneLabel,
      work_radius_km: next.workRadiusKm,
      schedule: next.schedule,
    })
    .eq("profile_id", uid);
  if (b.error) throw new Error(translateError(b.error.message));
}

/** Envia o documento de identificação (bucket privado) e submete para verificação. */
export async function submitIdentity(docType: "BI" | "Passaporte" | "DIRE", docNumber: string, file: File): Promise<void> {
  const uid = await currentUserId();
  const path = await uploadTo("kyc-documents", `${uid}/identity-front.{ext}`, file, true);
  const { error } = await supabase
    .from("pro_details")
    .update({
      identity_doc_type: docType,
      identity_doc_number: docNumber.trim(),
      identity_front_path: path,
      identity_status: "pending",
    })
    .eq("profile_id", uid);
  if (error) throw new Error(translateError(error.message));
}

export async function addCertificate(title: string, type: "CV" | "Certificado", file?: File | null): Promise<ProCertDoc> {
  const uid = await currentUserId();
  const certId = crypto.randomUUID();
  const filePath = file ? await uploadTo("kyc-documents", `${uid}/certs/${certId}.{ext}`, file) : null;
  const { error } = await supabase
    .from("pro_certificates")
    .insert({ id: certId, pro_id: uid, title: title.trim(), cert_type: type, file_path: filePath });
  if (error) throw new Error(translateError(error.message));
  return { id: certId, title: title.trim(), type, status: "Em análise" };
}

export async function removeCertificate(certId: string): Promise<void> {
  const { error } = await supabase.from("pro_certificates").delete().eq("id", certId);
  if (error) throw new Error(translateError(error.message));
}

function haversineKm(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const rad = (x: number) => (x * Math.PI) / 180;
  const dLat = rad(bLat - aLat);
  const dLng = rad(bLng - aLng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(aLat)) * Math.cos(rad(bLat)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

const DEFAULT_CENTER = { lat: -25.9692, lng: 32.5732 }; // Maputo

const PRO_STATUS_UI: Record<RequestRow["status"], ProJobRequest["status"]> = {
  open: "disponivel",
  accepted: "desbloqueado",
  on_the_way: "a_caminho",
  in_progress: "em_curso",
  completed: "concluido",
  cancelled: "concluido",
};

interface OpenRequestRow {
  id: string;
  category_name: string;
  title: string;
  description: string;
  zone_name: string | null;
  approx_lat: number | null;
  approx_lng: number | null;
  timing: "now" | "scheduled";
  scheduled_at: string | null;
  urgent: boolean;
  estimated_total_mt: number | null;
  created_at: string;
}

/** Pedidos abertos das categorias do profissional (sem morada exata nem contacto) + os seus trabalhos. */
export async function fetchProJobs(): Promise<ProJobRequest[]> {
  const uid = await currentUserId();
  const [dRes, oRes, mRes] = await Promise.all([
    supabase.from("pro_details").select("work_lat, work_lng").eq("profile_id", uid).single(),
    supabase.from("pro_open_requests").select("*").order("created_at", { ascending: false }).limit(50),
    supabase
      .from("service_requests")
      .select("*")
      .eq("pro_id", uid)
      .neq("status", "cancelled")
      .order("created_at", { ascending: false })
      .limit(100),
  ]);
  const center = {
    lat: (dRes.data as { work_lat: number | null } | null)?.work_lat ?? DEFAULT_CENTER.lat,
    lng: (dRes.data as { work_lng: number | null } | null)?.work_lng ?? DEFAULT_CENTER.lng,
  };
  const open = (oRes.data ?? []) as OpenRequestRow[];
  const mine = (mRes.data ?? []) as RequestRow[];
  const people = await fetchPeople(mine.map((r) => r.client_id));

  const openJobs = open.map<ProJobRequest>((r) => ({
    id: r.id,
    category: r.category_name,
    title: r.title,
    neighborhood: r.zone_name ?? "Maputo",
    distanceKm:
      r.approx_lat !== null && r.approx_lng !== null
        ? Math.round(haversineKm(center.lat, center.lng, r.approx_lat, r.approx_lng) * 10) / 10
        : 0,
    description: r.description,
    when: whenLabel(r),
    unlocked: false,
    status: "disponivel",
    estimatedValueMt: r.estimated_total_mt ?? undefined,
  }));

  const myJobs = mine.map<ProJobRequest>((r) => ({
    id: r.id,
    category: r.category_name,
    title: r.title ?? r.category_name,
    neighborhood: r.zone_name ?? r.address,
    distanceKm:
      r.lat !== null && r.lng !== null ? Math.round(haversineKm(center.lat, center.lng, r.lat, r.lng) * 10) / 10 : 0,
    description: r.description,
    when: r.status === "completed" ? "Concluído" : whenLabel(r),
    unlocked: true,
    clientName: people[r.client_id]?.name,
    clientPhone: people[r.client_id]?.phone,
    status: PRO_STATUS_UI[r.status],
    estimatedValueMt: Number(r.final_amount_mt ?? r.estimated_total_mt ?? 0) || undefined,
    rating: r.rating ?? undefined,
    review: r.review ?? undefined,
    dateLabel: r.completed_at ? fmtDate(r.completed_at) : undefined,
  }));

  return [...myJobs, ...openJobs];
}

export async function acceptRequest(requestId: string): Promise<void> {
  const { error } = await supabase.rpc("accept_service_request", { p_request_id: requestId });
  if (error) throw new Error(translateError(error.message));
}

export async function advanceJob(requestId: string, next: ProJobRequest["status"]): Promise<void> {
  if (next === "concluido") {
    const { error } = await supabase.rpc("complete_service_request", { p_request_id: requestId });
    if (error) throw new Error(translateError(error.message));
    return;
  }
  const status = next === "a_caminho" ? "on_the_way" : next === "em_curso" ? "in_progress" : null;
  if (!status) return;
  const { error } = await supabase.from("service_requests").update({ status }).eq("id", requestId);
  if (error) throw new Error(translateError(error.message));
}

const TX_LABEL: Record<string, string> = {
  topup: "Carregamento de saldo",
  service_earning: "Serviço pago por M-Pesa (líquido de 7,5 %)",
  commission: "Comissão de 7,5 % (serviço pago em dinheiro)",
  payout: "Levantamento",
  refund: "Reembolso",
  adjustment: "Ajuste",
};

export async function fetchWallet(): Promise<{ balanceMt: number; transactions: ProWalletTx[] }> {
  const uid = await currentUserId();
  const [dRes, tRes] = await Promise.all([
    supabase.from("pro_details").select("balance_mt").eq("profile_id", uid).single(),
    supabase.from("wallet_transactions").select("*").eq("pro_id", uid).order("created_at", { ascending: false }).limit(50),
  ]);
  const rows = (tRes.data ?? []) as {
    id: string;
    type: string;
    amount_mt: number;
    description: string | null;
    created_at: string;
  }[];
  return {
    balanceMt: Number((dRes.data as { balance_mt: number } | null)?.balance_mt ?? 0),
    transactions: rows.map((t) => ({
      id: t.id,
      label:
        (TX_LABEL[t.type] ?? t.type) +
        (t.description && t.type !== "topup" ? ` · ${t.description.replace(/^Serviço: /, "")}` : ""),
      amountMt: Number(t.amount_mt),
      date: fmtDate(t.created_at),
    })),
  };
}

/** Regista um pedido de carregamento. O saldo só sobe quando o pagamento M-Pesa for confirmado pelo servidor. */
export async function requestTopUp(amountMt: number, mpesaNumber: string): Promise<void> {
  const uid = await currentUserId();
  const e164 = normalizeMzPhone(mpesaNumber);
  if (!e164) throw new Error("Número M-Pesa inválido (ex.: 84 123 4567).");
  const { error } = await supabase
    .from("topup_requests")
    .insert({ pro_id: uid, amount_mt: amountMt, mpesa_number: prettyMzPhone(e164) });
  if (error) throw new Error(translateError(error.message));
}

/* ------------------------------------------------------------------ */
/* EMPRESA                                                             */
/* ------------------------------------------------------------------ */

export async function fetchCompanyAccount(): Promise<CompanyAccountProfile> {
  const uid = await currentUserId();
  const p = unwrap<ProfileRow>(await supabase.from("profiles").select("*").eq("id", uid).single());
  return {
    contactName: p.full_name,
    companyName: p.company_name ?? p.full_name,
    phone: p.phone ?? "",
    email: p.email ?? "",
    province: (p.province ?? "Maputo Cidade (Sul)") as MozambiqueProvince,
  };
}

export async function saveCompanyAccount(a: CompanyAccountProfile): Promise<void> {
  const uid = await currentUserId();
  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: a.contactName,
      company_name: a.companyName,
      phone: a.phone,
      email: a.email || null,
      province: a.province,
    })
    .eq("id", uid);
  if (error) throw new Error(translateError(error.message));
}

interface JobRow {
  id: string;
  company_id: string;
  company_name: string;
  title: string;
  province: MozambiqueProvince;
  city_zone: string | null;
  duration: string | null;
  min_experience: string | null;
  contract_type: string;
  salary_mt: number;
  description: string;
  status: "open" | "closed";
  created_at: string;
}

function mapJob(r: JobRow, uid: string): CompanyJobPosting {
  return {
    id: r.id,
    companyName: r.company_name,
    title: r.title,
    province: r.province,
    cityZone: r.city_zone ?? "",
    duration: r.duration ?? "",
    minExperience: r.min_experience ?? "",
    contractType: r.contract_type,
    salaryMt: Number(r.salary_mt),
    description: r.description,
    status: r.status === "open" ? "Aberta" : "Encerrada",
    createdAt: timeAgo(r.created_at),
    isOwnCompany: r.company_id === uid,
  };
}

/** Vagas da própria empresa (abertas e encerradas). */
export async function fetchOwnJobs(): Promise<CompanyJobPosting[]> {
  const uid = await currentUserId();
  const rows = unwrap<JobRow[]>(
    await supabase.from("company_jobs").select("*").eq("company_id", uid).order("created_at", { ascending: false }),
  );
  return rows.map((r) => mapJob(r, uid));
}

/** Mercado nacional: vagas abertas de outras empresas (as 11 províncias). */
export async function fetchMarketJobs(): Promise<CompanyJobPosting[]> {
  const uid = await currentUserId();
  const rows = unwrap<JobRow[]>(
    await supabase
      .from("company_jobs")
      .select("*")
      .eq("status", "open")
      .neq("company_id", uid)
      .order("created_at", { ascending: false })
      .limit(100),
  );
  return rows.map((r) => mapJob(r, uid));
}

export interface NewJobInput {
  companyName: string;
  title: string;
  province: MozambiqueProvince;
  cityZone: string;
  duration: string;
  minExperience: string;
  contractType: string;
  salaryMt: number;
  description: string;
}

export async function createJob(input: NewJobInput): Promise<CompanyJobPosting> {
  const uid = await currentUserId();
  const row = unwrap<JobRow>(
    await supabase
      .from("company_jobs")
      .insert({
        company_id: uid,
        company_name: input.companyName,
        title: input.title,
        province: input.province,
        city_zone: input.cityZone,
        duration: input.duration,
        min_experience: input.minExperience,
        contract_type: input.contractType,
        salary_mt: input.salaryMt,
        description: input.description,
      })
      .select("*")
      .single(),
  );
  return mapJob(row, uid);
}

export async function setJobStatus(jobId: string, open: boolean): Promise<void> {
  const { error } = await supabase.from("company_jobs").update({ status: open ? "open" : "closed" }).eq("id", jobId);
  if (error) throw new Error(translateError(error.message));
}

const APP_STATUS_UI: Record<string, CompanyCandidate["status"]> = {
  pending: "Pendente",
  interview: "Entrevista",
  hired: "Contratado",
  rejected: "Rejeitado",
};
const APP_STATUS_DB: Record<CompanyCandidate["status"], string> = {
  Pendente: "pending",
  Entrevista: "interview",
  Contratado: "hired",
  Rejeitado: "rejected",
};

export async function fetchCandidates(): Promise<CompanyCandidate[]> {
  const uid = await currentUserId();
  const jobs = unwrap<{ id: string; title: string; province: MozambiqueProvince }[]>(
    await supabase.from("company_jobs").select("id, title, province").eq("company_id", uid),
  );
  if (jobs.length === 0) return [];
  const byId = new Map(jobs.map((j) => [j.id, j]));
  const apps = unwrap<
    {
      id: string;
      job_id: string;
      candidate_name: string;
      phone: string | null;
      province: MozambiqueProvince | null;
      experience: string | null;
      status: string;
      applied_at: string;
    }[]
  >(
    await supabase
      .from("job_applications")
      .select("*")
      .in(
        "job_id",
        jobs.map((j) => j.id),
      )
      .order("applied_at", { ascending: false }),
  );
  return apps.map((a) => ({
    id: a.id,
    jobId: a.job_id,
    jobTitle: byId.get(a.job_id)?.title ?? "",
    candidateName: a.candidate_name,
    phone: a.phone ?? "",
    province: a.province ?? byId.get(a.job_id)?.province ?? "Maputo Cidade (Sul)",
    experience: a.experience ?? "",
    status: APP_STATUS_UI[a.status] ?? "Pendente",
    appliedAt: timeAgo(a.applied_at),
  }));
}

export async function setCandidateStatus(applicationId: string, status: CompanyCandidate["status"]): Promise<void> {
  const { error } = await supabase.from("job_applications").update({ status: APP_STATUS_DB[status] }).eq("id", applicationId);
  if (error) throw new Error(translateError(error.message));
}

/** Candidatura a uma vaga (para a futura área de candidatos: Cliente/Profissional). */
export async function applyToJob(jobId: string, experience: string, coverNote?: string): Promise<void> {
  const uid = await currentUserId();
  const { error } = await supabase
    .from("job_applications")
    .insert({ job_id: jobId, applicant_id: uid, experience, cover_note: coverNote ?? null });
  if (error) throw new Error(translateError(error.message));
}
