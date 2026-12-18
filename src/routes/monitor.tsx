import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { MonitorPage } from "@/components/monitor/MonitorPage";

const monitorSearchSchema = z.object({
  q: z.string().optional(),
  status: z.string().optional(),
  fase: z.string().optional(),
});

export const Route = createFileRoute("/monitor")({
  validateSearch: monitorSearchSchema,
  head: () => ({
    meta: [
      { title: "Monitor de conversas | Nexo" },
      {
        name: "description",
        content: "Acompanhe conversas, oportunidades e tempos de atendimento em um único monitor.",
      },
      { property: "og:title", content: "Monitor de conversas | Nexo" },
      {
        property: "og:description",
        content: "Uma visão clara e organizada de todos os atendimentos da equipe comercial.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MonitorRoute,
});

function MonitorRoute() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();

  return (
    <MonitorPage
      search={search}
      onSearchChange={(nextSearch) => {
        void navigate({ to: ".", search: nextSearch, replace: true });
      }}
    />
  );
}
