/// <reference types="vitest/config" />
import { fileURLToPath, URL } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const src = fileURLToPath(new URL("./src", import.meta.url));
const apiServer = fileURLToPath(new URL("../surgamcapital-api/server", import.meta.url));

export default defineConfig({
  plugins: [react()],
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
