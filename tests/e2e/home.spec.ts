import { expectMainNav, openHome } from "../support/browser";
import { expect, test } from "../support/test";

test.describe("home page", () => {
  test.beforeEach(async ({ page }) => {
    await openHome(page);
  });

  test("renders the document title, header, and main content", async ({
    page,
  }) => {
    await expect(page).toHaveTitle("Task Manager");
    await expect(page.locator("header")).toBeVisible();
    await expect(page.locator("main")).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 1, name: "Tasks" }),
    ).toBeVisible();
    await expect(
      page.getByText("Your task list will show up here."),
    ).toBeVisible();
    await expectMainNav(page, "Home");
  });
});
