import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

const root = fileURLToPath(new URL("../..", import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@/components/thread-ui": fileURLToPath(new URL("..", import.meta.url)),
      "@/hooks/use-mobile": fileURLToPath(
        new URL("../../hooks/use-mobile/use-mobile.ts", import.meta.url),
      ),
      "@/lib": fileURLToPath(new URL("../../lib", import.meta.url)),
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    include: ["components/data-filter/__tests__/**/*.test.{ts,tsx}"],
    root,
  },
});
