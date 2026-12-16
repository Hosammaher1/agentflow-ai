import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
export default defineConfig({
  plugins: [react(), tailwind()],
  test: {
    pool: "threads",
    include: ["src/**/*.test.{ts,tsx}"],
    environment: "jsdom",
  },
});
