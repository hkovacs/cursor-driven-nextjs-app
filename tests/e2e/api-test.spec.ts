import { expectMainNav, expectToast, openApiTest } from "../support/browser";
import { expect, test } from "../support/test";

test.describe("API test page", () => {
  test.beforeEach(async ({ page }) => {
    await openApiTest(page);
  });

  test("loads the filter form, create form, and empty response", async ({
    page,
  }) => {
    await expect(page).toHaveTitle("Task Manager");
    await expectMainNav(page, "API Test");
    await expect(
      page.getByRole("heading", { level: 1, name: "API test" }),
    ).toBeVisible();
    await expect(page.getByText("GET and POST /api/tasks")).toBeVisible();

    await expect(page.getByLabel("Status")).toBeVisible();
    await expect(page.getByLabel("Priority").first()).toBeVisible();
    await expect(page.getByRole("searchbox", { name: "Search" })).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Fetch all tasks" }),
    ).toBeEnabled();
    await expect(
      page.getByRole("button", { name: "Apply filters" }),
    ).toBeEnabled();
    await expect(
      page.getByRole("heading", { name: "Create a task" }),
    ).toBeVisible();
    await expect(page.getByRole("textbox", { name: "Title" })).toBeEnabled();
    await expect(
      page.getByRole("button", { name: "Create task" }),
    ).toBeEnabled();
    await expect(page.getByText("No response yet.")).toBeVisible();
  });

  test("fetches tasks and shows the HTTP 200 JSON response", async ({
    page,
  }) => {
    await page.getByRole("button", { name: "Fetch all tasks" }).click();

    await expect(page.getByText("HTTP 200")).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Fetch all tasks" }),
    ).toBeEnabled();
    const response = page.locator("pre").last();
    await expect(response).toContainText("Draft the launch notes");
    await expect(response).toContainText('"priority"');
  });

  test("types a search and applies it", async ({ page }) => {
    await page.getByRole("searchbox", { name: "Search" }).fill("tablet layout");
    await page.getByRole("button", { name: "Apply filters" }).click();

    await expect(page.getByText("HTTP 200")).toBeVisible();
    const response = page.locator("pre").last();
    await expect(response).toContainText("Review the medium-priority queue");
    await expect(response).not.toContainText("Draft the launch notes");
  });

  test("shows a validation error when creating a task without a title", async ({
    page,
  }) => {
    const title = page.getByRole("textbox", { name: "Title" });
    await title.fill("x");
    await title.fill("");
    await page.getByRole("button", { name: "Create task" }).click();

    await expect(title).toBeFocused();
    await expect(title).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByText("Title is required.")).toBeVisible();
    await expect(
      page.getByRole("alert").filter({
        hasText: "Please check the highlighted fields and try again.",
      }),
    ).toBeVisible();
    await expect(page.getByText("HTTP 201")).toHaveCount(0);
  });

  test("creates a task from the form and shows it in the response", async ({
    page,
  }) => {
    const title = `API page task ${crypto.randomUUID()}`;
    await page.getByRole("textbox", { name: "Title" }).fill(title);
    await page
      .getByRole("combobox", { name: "Priority" })
      .last()
      .selectOption("low");
    await page.getByLabel(/Description/).fill("Sent from the API test page.");
    await page.getByRole("button", { name: "Create task" }).click();

    await expect(page.getByRole("button", { name: "Create task" })).toBeEnabled();
    await expect(page.getByRole("textbox", { name: "Title" })).toHaveValue("");
    await expectToast(page, "Task created.");
    await expect(page.locator("pre").first()).toContainText(title);
    await expect(page.locator("pre").last()).toContainText(title);
  });
});
