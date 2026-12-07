import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig, loadEnv } from "vite";

const uiRoot = fileURLToPath(new URL(".", import.meta.url));
const localServerVariables = [
  "DRINKPURE_API_URL",
  "DRINKPURE_INTERNAL_API_KEY",
  "DRINKPURE_SESSION_SECRET",
] as const;

export default defineConfig(({ command, isPreview, mode }) => {
  if (command === "serve") {
    const localEnv = loadEnv(mode, uiRoot, "DRINKPURE_");
    for (const key of localServerVariables) {
      const value = localEnv[key];
      if (value !== undefined) process.env[key] ??= value;
    }
  }

  return {
    envDir: uiRoot,
    // Browser code does not need any application environment variables.
    envPrefix: [],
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
        allow: [uiRoot, fileURLToPath(new URL("../drinkpure-api/src/domain", import.meta.url))],
      },
    },
  };
});
