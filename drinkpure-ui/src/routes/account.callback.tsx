import { createFileRoute } from "@tanstack/react-router";
import { googleCallback } from "@/server/customer-auth";

export const Route = createFileRoute("/account/callback")({
  server: { handlers: { GET: ({ request }) => googleCallback(request) } },
});
