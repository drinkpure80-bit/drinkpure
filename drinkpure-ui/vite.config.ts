import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ command, isPreview, mode }) => {
  if (command === "serve") {
    Object.assign(process.env, loadEnv(mode, process.cwd(), "DRINKPURE_"));
  }

  return {
    plugins: [
      tailwindcss(),
      tanstackStart({
        server: { entry: "server" },
        importProtection: {
          behavior: "error",
          client: { files: ["**/server/**"], specifiers: ["server-only"] },
        },
      }),
      command === "build" || isPreview ? nitro({ defaultPreset: "vercel" }) : null,
      react(),
    ],
    resolve: {
      tsconfigPaths: true,
      dedupe: ["react", "react-dom", "@tanstack/react-query", "@tanstack/query-core", "zod"],
    },
    server: {
      port: 8080,
      fs: {
        allow: [
          fileURLToPath(new URL(".", import.meta.url)),
          fileURLToPath(new URL("../drinkpure-api/src/domain", import.meta.url)),
        ],
      },
    },
  };
});
