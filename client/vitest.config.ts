import { defineConfig } from 'vitest/config';
import svgr from "vite-plugin-svgr";

export default defineConfig({
  plugins:[svgr()],
  test: {
    environment: "jsdom",
    setupFiles: "./app/test-setup.ts",
    globals: true,
    coverage: {
      provider: 'v8' // or 'istanbul'
    },
  },
})