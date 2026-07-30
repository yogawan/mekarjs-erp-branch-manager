import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "."),
      "next/link": path.resolve(__dirname, ".ladle/UnoptimizedLink.tsx"),
      "next/navigation": path.resolve(
        __dirname,
        ".ladle/UnoptimizedNavigation.tsx",
      ),
      "next/headers": path.resolve(__dirname, ".ladle/UnoptimizedHeaders.ts"),
    },
  },
});
