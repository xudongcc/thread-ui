import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import tsconfig from "./tsconfig.json" with { type: "json" };

export default defineConfig({
  define: { __STORYBOOK_TEST__: false },
  plugins: [react(), tailwindcss()],
  optimizeDeps: {
    // These dependencies live in linked workspace packages. Prebundle them at
    // startup so opening a new story cannot invalidate modules already in use.
    include: [
      "@repo/combobox > @base-ui/react",
      "@repo/bubble > @base-ui/react/merge-props",
      "@repo/bubble > @base-ui/react/use-render",
      "@repo/dropdown-menu > @base-ui/react/menu",
      "@repo/popover > @base-ui/react/popover",
      "@repo/radio-group > @base-ui/react/radio",
      "@repo/radio-group > @base-ui/react/radio-group",
      "@repo/tooltip > @base-ui/react/tooltip",
      "@repo/switch > @base-ui/react/switch",
      "@repo/calendar > react-day-picker",
      "@repo/data-filter > @base-ui/react/autocomplete",
      "@repo/data-filter > dayjs",
      "@repo/data-filter > lodash-es",
      "@repo/tabs > @base-ui/react/tabs",
      "@repo/data-table > @tanstack/react-table",
      "@repo/code-block > @radix-ui/react-use-controllable-state",
      "@repo/code-block > @shikijs/transformers",
      "@repo/code-block > react-icons/si",
      "@repo/code-block > shiki",
      "@repo/number-input > react-number-format",
      "@repo/file-upload > p-queue",
    ],
  },
  resolve: {
    // Apply the same aliases to stories and imported workspace source files.
    alias: Object.entries(tsconfig.compilerOptions.paths).map(
      ([find, [path]]) => ({
        find: find.replace(/\/\*$/, ""),
        replacement: fileURLToPath(
          new URL(path.replace(/\/\*$/, ""), import.meta.url),
        ),
      }),
    ),
    dedupe: ["react", "react-dom"],
  },
});
