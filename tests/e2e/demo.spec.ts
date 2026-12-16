import {
  expectMainNav,
  expectToast,
  fillTaskTitle,
  openDemo,
  submitTaskForm,
  taskTitleField,
} from "../support/browser";
import { expect, test } from "../support/test";

test.describe("demo page", () => {
  test.beforeEach(async ({ page }) => {
    await openDemo(page);
  });

  test("shows the task form, filters, and sample cards", async ({ page }) => {
    await expectMainNav(page, "Demo");
    await expect(
      page.getByRole("heading", { level: 1, name: "Task list" }),
    ).toBeVisible();

    await expect(taskTitleField(page)).toBeVisible();
    await expect(page.getByLabel("Priority").first()).toBeVisible();
    await expect(page.getByLabel(/Due date/)).toBeVisible();
    await expect(page.getByLabel(/Description/)).toBeVisible();
    await expect(page.getByRole("button", { name: "Add task" })).toBeEnabled();

    await expect(page.getByRole("button", { name: "All" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(page.getByRole("button", { name: "Active" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Completed" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Added" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(
      page.getByRole("button", { name: "Priority", exact: true }),
    ).toBeVisible();

    await expect(page.getByRole("article")).toHaveCount(6);
    const launchNotes = page
      .getByRole("article")
      .filter({ hasText: "Draft the launch notes" });
    await expect(
      launchNotes.getByRole("checkbox", { name: "Draft the launch notes" }),
    ).toBeVisible();
    await expect(launchNotes.getByText("High", { exact: true })).toBeVisible();
  });

  test("shows a title error while the field is being corrected", async ({
    page,
  }) => {
    await submitTaskForm(page);

    const title = taskTitleField(page);
    await expect(title).toBeFocused();
    await expect(title).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByText("Title is required.")).toBeVisible();

    await fillTaskTitle(page, "Ship the release notes");
    await expect(page.getByText("Title is required.")).toBeHidden();
    await expect(title).not.toHaveAttribute("aria-invalid", "true");
  });

  test("types a task, adds it, and keeps it when delete is cancelled", async ({
    page,
  }) => {
    const title = `Browser task ${crypto.randomUUID()}`;

    await fillTaskTitle(page, title);
    await page.getByLabel("Priority").first().selectOption("high");
    await page
      .getByLabel(/Description/)
      .fill("Written from the browser suite.");
    await submitTaskForm(page);

    await expect(taskTitleField(page)).toHaveValue("");
    await expectToast(page, title);
    const card = page.getByRole("article").filter({ hasText: title });
    await expect(card).toBeVisible();
    await expect(card.getByText("High")).toBeVisible();
    await expect(
      card.getByText("Written from the browser suite."),
    ).toBeVisible();

    await page.getByRole("button", { name: `Delete ${title}` }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(
      dialog.getByRole("heading", { name: `Delete “${title}”?` }),
    ).toBeVisible();
    await expect(dialog.getByRole("button", { name: "Cancel" })).toBeFocused();
    await dialog.getByRole("button", { name: "Cancel" }).click();

    await expect(dialog).toBeHidden();
    await expect(card).toBeVisible();
  });

  test("shows the empty state when the filters match nothing", async ({
    page,
  }) => {
    await page.getByRole("button", { name: "Completed" }).click();
    await page.getByLabel("Filter by priority").selectOption("medium");

    await expect(page.getByText("No matching tasks")).toBeVisible();
    await expect(
      page.getByText("Try a different status or priority."),
    ).toBeVisible();
    await expect(page.getByRole("article")).toHaveCount(0);
  });
});
