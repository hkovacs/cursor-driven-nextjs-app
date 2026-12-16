import { expectMainNav, openHome } from "../support/browser";
import { expect, test } from "../support/test";

test.describe("navigation", () => {
  test.beforeEach(async ({ page }) => {
    await openHome(page);
  });

  test("moves between Home, Demo, and API Test", async ({ page }) => {
    await page.getByRole("link", { name: "Demo" }).click();
    await expect(page).toHaveURL(/\/demo$/);
    await expect(
      page.getByRole("heading", { level: 1, name: "Task list" }),
    ).toBeVisible();
    await expectMainNav(page, "Demo");

    await page.getByRole("link", { name: "API Test" }).click();
    await expect(page).toHaveURL(/\/api-test$/);
    await expect(
      page.getByRole("heading", { level: 1, name: "API test" }),
    ).toBeVisible();
    await expectMainNav(page, "API Test");

    await page.getByRole("link", { name: "Home" }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(
      page.getByRole("heading", { level: 1, name: "Tasks" }),
    ).toBeVisible();
    await expectMainNav(page, "Home");
  });

  test("follows the brand link back to the home page", async ({ page }) => {
    await page.getByRole("link", { name: "Demo" }).click();
    await page.getByRole("link", { name: "Task Manager" }).click();

    await expect(page).toHaveURL(/\/$/);
    await expect(
      page.getByRole("heading", { level: 1, name: "Tasks" }),
    ).toBeVisible();
  });

  test("opens the tasks JSON document from the Tasks link", async ({
    page,
  }) => {
    await page.getByRole("link", { name: "Tasks" }).click();

    await expect(page).toHaveURL(/\/api\/tasks$/);
    await expect(page.locator("body")).toContainText("Draft the launch notes");
    await expect(page.locator("body")).toContainText('"completed"');
  });
});
