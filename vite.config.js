import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: "./src/test-setup.jsx",
    css: true,
    include: ["src/**/*.{test,spec}.{js,jsx}"],
    exclude: ["node_modules/", "tests/", "playwright.config.js"],
    coverage: {
      provider: "v8",
      reporter: ["text", "json", "html"],
      exclude: ["node_modules/", "src/test-setup.jsx"],
    },
  },
});
