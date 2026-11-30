import { createFileRoute } from "@tanstack/react-router";
import App from "@/tafeito/App";

// The app switches between its portals in-page (client, pro, empresa) and
// updates the address bar itself; any such address loads the same app.
export const Route = createFileRoute("/$")({
  head: () => ({
    meta: [
      { title: "TáFeito — A sua conta" },
      { name: "description", content: "Gerir pedidos, orçamentos e trabalhos na TáFeito." },
      { property: "og:title", content: "TáFeito — A sua conta" },
      { property: "og:description", content: "Gerir pedidos, orçamentos e trabalhos na TáFeito." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: App,
});
