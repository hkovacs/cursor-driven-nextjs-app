import { test as base } from "@playwright/test";
import { TasksApi } from "./api";

interface AppFixtures {
  tasksApi: TasksApi;
}

/**
 * Shared test entry. API specs use `tasksApi`. Browser specs use `page`
 * from the same object, so both suites share setup.
 */
export const test = base.extend<AppFixtures>({
  tasksApi: async ({ request }, use) => {
    await use(new TasksApi(request));
  },
});

export { expect } from "@playwright/test";
