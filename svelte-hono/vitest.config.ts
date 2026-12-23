import { defineConfig, mergeConfig } from "vitest/config";

import { loadConfig } from "@kosmojs/vitest";

const kosmoConfig = await loadConfig(import.meta.dirname);

const projects = kosmoConfig.test?.projects?.map((project) => {
  if (project && typeof project === "object" && "test" in project) {
    return {
      ...project,
      test: {
        ...project.test,
        // backend test files share the scoped test database file
        fileParallelism: false,
      },
    };
  }
  return project;
});

export default defineConfig(
  mergeConfig(
    {
      test: {
        // backend test files share the scoped test database file
        fileParallelism: false,
      },
    },
    {
      ...kosmoConfig,
      test: {
        ...kosmoConfig.test,
        projects,
      },
    },
  ),
);
