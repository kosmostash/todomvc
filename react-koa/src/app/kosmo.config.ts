import { defineConfig } from "@kosmojs/dev";

export default defineConfig({
  frontend: {
    stack: "react",
    base: "/",
    ssr: true,
    ssg: false,
    tanstack: { query: false },
    test: { ssr: true, seed: false },
  },
  backend: {
    stack: "koa",
    base: "/api",
    test: { seed: false },
  },
  validation: true,
  typecheck: true,
});
