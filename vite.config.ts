import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { nitro } from "nitro/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsconfigPaths from "vite-tsconfig-paths";

// Hostinger Node runtime; no Lovable private build registry or Cloudflare preset.
// Server-only form credentials must be runtime environment variables, never VITE_*.
export default defineConfig({
  plugins: [
    tsconfigPaths(),
    tailwindcss(),
    tanstackStart({ server: { entry: "server" } }),
    nitro({ preset: "node_server" }),
    viteReact(),
  ],
  resolve: { dedupe: ["react","react-dom","@tanstack/react-router"] },
});
