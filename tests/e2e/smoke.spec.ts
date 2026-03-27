import { expect, test } from "rebrowser-playwright/test";

test("page renders via evaluate", async ({ page }) => {
  await page.goto("about:blank");
  await page.evaluate(() => {
    document.body.innerHTML = '<h1 id="title">KayN</h1>';
  });
  await expect(page.locator("#title")).toHaveText("KayN");
});
