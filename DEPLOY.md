# TáFeito · Publicar (resumo)

1. Supabase → SQL Editor: executar `tafeito_etapa1_supabase.sql` e depois `supabase/etapa2_patch.sql`.
2. Supabase → Authentication → Providers → Phone: ativar, escolher fornecedor SMS e ligar "Confirm phone".
3. `supabase functions deploy delete-account` (Supabase CLI) — necessário para «Eliminar conta».
4. Local: `cp .env.example .env`, preencher, `bun install`, `bun run dev`.
5. GitHub: `git init && git add . && git commit -m "TáFeito" && git remote add origin <repo> && git push -u origin main`.
6. Vercel → Add New Project → importar o repo → Environment Variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `NITRO_PRESET=vercel` → Deploy.
7. Supabase → Authentication → URL Configuration: Site URL = domínio da Vercel.
