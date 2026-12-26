import { expect, test } from "@playwright/test";

import {
  collectPageErrors,
  expectNoHorizontalOverflow,
  expectNoUnexpectedErrors,
  stubLocalAnalytics,
} from "./helpers";

test.beforeEach(async ({ page }) => {
  await stubLocalAnalytics(page);
});

test("unknown routes return 404 and render the not-found page", async ({
  page,
}) => {
  const errors = collectPageErrors(page);
  const missingPath = "/this-route-does-not-exist";
  const response = await page.goto(missingPath);

  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "404" })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "This page could not be found." }),
  ).toBeVisible();
  await expectNoHorizontalOverflow(page);

  expectNoUnexpectedErrors(errors, [missingPath]);
});

test("unknown blog posts return 404 without crashing", async ({ page }) => {
  const errors = collectPageErrors(page);
  const missingPath = "/blog/post/does-not-exist";
  const response = await page.goto(missingPath);

  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "404" })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "This page could not be found." }),
  ).toBeVisible();

  expectNoUnexpectedErrors(errors, [missingPath]);
});
