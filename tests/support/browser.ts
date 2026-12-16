import { expect, type Page } from "@playwright/test";

/** Confirms the shared header and which nav link is current. */
export async function expectMainNav(
  page: Page,
  current: "Home" | "Demo" | "API Test",
): Promise<void> {
  const nav = page.getByRole("navigation", { name: "Main" });
  await expect(nav.getByRole("link", { name: "Home" })).toBeVisible();
  await expect(nav.getByRole("link", { name: "Demo" })).toBeVisible();
  await expect(nav.getByRole("link", { name: "API Test" })).toBeVisible();
  await expect(nav.getByRole("link", { name: "Tasks" })).toBeVisible();
  await expect(nav.getByRole("link", { name: current })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await expect(page.getByRole("link", { name: "Task Manager" })).toBeVisible();
}

export async function openHome(page: Page): Promise<void> {
  await page.goto("/");
  await expect(page).toHaveTitle("Task Manager");
  await expect(
    page.getByRole("heading", { level: 1, name: "Tasks" }),
  ).toBeVisible();
}

export async function openApiTest(page: Page): Promise<void> {
  await page.goto("/api-test");
  await expect(
    page.getByRole("heading", { level: 1, name: "API test" }),
  ).toBeVisible();
}

/** Opens the demo board and waits until the client list is on screen. */
export async function openDemo(page: Page): Promise<void> {
  await page.goto("/demo");
  await expect(
    page.getByRole("heading", { level: 1, name: "Task list" }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Add task" })).toBeEnabled();
}

export function taskTitleField(page: Page) {
  return page.getByRole("textbox", { name: "Title" });
}

export async function fillTaskTitle(page: Page, title: string): Promise<void> {
  await taskTitleField(page).fill(title);
}

export async function submitTaskForm(page: Page): Promise<void> {
  await page.getByRole("button", { name: "Add task" }).click();
}

/** Success toasts use role="status". Error toasts use role="alert". */
export async function expectToast(
  page: Page,
  message: string | RegExp,
  role: "status" | "alert" = "status",
): Promise<void> {
  await expect(page.getByRole(role).filter({ hasText: message })).toBeVisible();
}
