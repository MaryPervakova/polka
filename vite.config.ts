import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { polkaApi } from "./server/plugin.mjs";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), polkaApi()],
  server: { host: "127.0.0.1" },
  preview: { host: "127.0.0.1" },
});
