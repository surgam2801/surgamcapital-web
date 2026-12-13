/// <reference types="vitest/config" />
import { copyFileSync } from "node:fs";
import { fileURLToPath, URL } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

const src = fileURLToPath(new URL("./src", import.meta.url));
const apiServer = fileURLToPath(new URL("../surgamcapital-api/server", import.meta.url));

/** Static hosts such as GitHub Pages serve 404.html for unknown paths; the app then routes them. */
function spaFallback(): Plugin {
  let dir = "";
  return {
    name: "spa-fallback",
    apply: "build",
    configResolved(config) {
      dir = fileURLToPath(new URL(`${config.build.outDir}/`, import.meta.url));
    },
    closeBundle() {
      copyFileSync(`${dir}index.html`, `${dir}404.html`);
    },
  };
}

export default defineConfig({
  plugins: [react(), spaFallback()],
  resolve: {
    alias: [
      // Type-only (`import type { AppRouter } from "@/server/routers"`). Erased at build time, so the
      // API's server code never reaches the bundle; the alias only keeps tooling consistent with tsconfig.
      { find: /^@\/server\//, replacement: `${apiServer}/` },
      { find: /^@\//, replacement: `${src}/` },
    ],
  },
  server: { port: 8081, strictPort: true },
  preview: { port: 8081 },
  test: {
    include: ["src/**/*.test.{ts,tsx}"],
    environment: "node",
  },
});
