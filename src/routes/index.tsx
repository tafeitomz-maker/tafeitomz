import { createFileRoute } from "@tanstack/react-router";
import App from "@/tafeito/App";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "TáFeito — Serviços para casa em Maputo" },
      { name: "description", content: "Publique o seu pedido gratuitamente, receba orçamentos e escolha o profissional para a sua casa em Maputo." },
      { property: "og:title", content: "TáFeito — Serviços para casa em Maputo" },
      { property: "og:description", content: "Pedidos gratuitos, orçamentos diretos e profissionais de confiança em Maputo." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: App,
});
