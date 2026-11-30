import { createClient } from "@supabase/supabase-js";

// Variáveis definidas em .env (local) e em Vercel → Settings → Environment Variables.
// A chave "anon" é pública por desenho: a segurança vem do RLS (ver SQL da Etapa 1).
// NUNCA coloque aqui a chave "service_role".
const url = import.meta.env["VITE_SUPABASE_URL"] as string | undefined;
const anonKey = import.meta.env["VITE_SUPABASE_ANON_KEY"] as string | undefined;

export const isSupabaseConfigured = Boolean(url && anonKey);

if (!isSupabaseConfigured && typeof window !== "undefined") {
  console.error(
    "[TáFeito] Falta VITE_SUPABASE_URL e/ou VITE_SUPABASE_ANON_KEY. Copie .env.example para .env e preencha.",
  );
}

const isBrowser = typeof window !== "undefined";

export const supabase = createClient(url ?? "http://127.0.0.1:54321", anonKey ?? "missing-anon-key", {
  auth: {
    persistSession: isBrowser,
    autoRefreshToken: isBrowser,
    detectSessionInUrl: isBrowser,
  },
});
