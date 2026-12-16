import {
  expectToast,
  fillTaskTitle,
  openDemo,
  submitTaskForm,
  taskTitleField,
} from "../support/browser";
import { expect, test } from "../support/test";

test("shows a title error while the field is being corrected", async ({
  page,
}) => {
  await openDemo(page);
  await submitTaskForm(page);

  const title = taskTitleField(page);
  await expect(title).toBeFocused();
  await expect(page.getByText("Title is required.")).toBeVisible();

  await fillTaskTitle(page, "Ship the release notes");
  await expect(page.getByText("Title is required.")).toBeHidden();
});

test("adds a task and leaves it in place when delete is cancelled", async ({
  page,
}) => {
  await openDemo(page);
  const title = `Browser task ${crypto.randomUUID()}`;

  await fillTaskTitle(page, title);
  await submitTaskForm(page);
  await expectToast(
    page,
    new RegExp(title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")),
  );

  await page.getByRole("button", { name: `Delete ${title}` }).click();
  await expect(
    page.getByRole("heading", { name: `Delete “${title}”?` }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(
    page.getByRole("heading", { name: `Delete “${title}”?` }),
  ).toBeHidden();
  await expect(page.getByText(title, { exact: true })).toBeVisible();
});
