# TáFeito

Marketplace de serviços em Moçambique. TanStack Start (SSR) + Supabase.

## Pôr online (Vercel + Supabase)

1. **Supabase**: cria o projeto, abre *SQL Editor* e corre `supabase/tafeito_setup.sql` (uma vez, projeto vazio). Corre as consultas da PARTE 3 e confirma os resultados. Em *Authentication > URL Configuration* define o *Site URL* e adiciona `https://O-TEU-DOMINIO/reset-password` aos *Redirect URLs*.
2. **Vercel**: importa o repositório e define as variáveis de `.env.example` (Settings > Environment Variables). `NITRO_PRESET=vercel` já está em `vercel.json`.
3. **Fotografias**: coloca em `public/images/` os 4 JPG indicados em `public/images/LEIA-ME.txt`.
4. **Primeiro admin**: ver PARTE 4 do SQL.

## Desenvolvimento

```
bun install   # ou npm install
bun run dev
bun run build
bun run test
```

Nunca faças commit de `.env`. Só `.env.example` vai para o Git.

## Pagamentos (Pagar)

Variáveis: `PAGAR_API_KEY`, `PAGAR_SIGNING_SECRET`, `PAGAR_WEBHOOK_SECRET` (ver `.env.example`). No dashboard da Pagar regista o webhook `APP_URL/api/public/pagar/webhook` com os eventos `payment.succeeded` e `payment.failed`. Testa primeiro no ambiente TEST com os números da documentação (M-Pesa 840000001 sucesso, 840000002 falha; eMola 860000001 / 860000002).

## Checklist de lançamento

Testes detalhados: `docs/TESTES.md` (automáticos, fluxos de ponta a ponta e pagamentos).


- [ ] SQL corrido no Supabase e consultas da PARTE 3 com os resultados esperados
- [ ] Redirect URLs do Supabase (`/reset-password`) e Site URL definidos; e-mails de confirmação a funcionar
- [ ] Variáveis da Vercel preenchidas (`.env.example`); `VITE_*` definidas antes do build
- [ ] 4 fotografias em `public/images/`
- [ ] Primeiro admin criado (PARTE 4 do SQL); aprovar um profissional de teste em /administracao
- [ ] Pagar: webhook registado e pagamento de teste (ambiente TEST) a creditar moedas
- [ ] Textos legais revistos por um responsável
- [ ] Contactos em `src/features/tafeito/constants/contacts.ts` confirmados

## App no telemóvel

O site já é instalável (PWA): `public/manifest.webmanifest` e ícones. No Android (Chrome) e no iPhone (Safari) aparece "Adicionar ao ecrã inicial". Para publicar na Google Play / App Store, o caminho mais curto é embrulhar o site com [Capacitor](https://capacitorjs.com) a apontar para o endereço de produção, porque a lógica de servidor corre no site e não numa API separada.
