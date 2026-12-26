import { expect, test } from "@playwright/test";

import {
  BLOG_POSTS,
  MOBILE_VIEWPORT,
  collectPageErrors,
  expectImageLoaded,
  expectNoHorizontalOverflow,
  expectNoUnexpectedErrors,
  stubLocalAnalytics,
  waitForHomepageReady,
} from "./helpers";

test.beforeEach(async ({ page }) => {
  await stubLocalAnalytics(page);
});

test("visitors can open a blog post from the homepage and return", async ({
  page,
}) => {
  const errors = collectPageErrors(page);
  await page.goto("/?back=true");
  await waitForHomepageReady(page);

  const post = BLOG_POSTS[0];
  if (!post) {
    throw new Error("Expected at least one blog post fixture");
  }
  await page.getByRole("link", { name: post.title }).click();

  await expect(page).toHaveURL(`/blog/post/${post.slug}`);
  await expect(
    page.getByRole("heading", { level: 1, name: post.title }),
  ).toBeVisible();
  await expect(page.getByText(post.excerpt)).toBeVisible();
  await expectImageLoaded(
    page.getByRole("img", {
      name: /book cover of User Friendly/i,
    }),
  );

  await page
    .getByRole("link", { name: "Alexander Grattan - Homepage" })
    .click();
  await expect(page).toHaveURL("/?back=true");
  await waitForHomepageReady(page);
  await expect(page.getByRole("heading", { name: "My Blog" })).toBeVisible();

  expectNoUnexpectedErrors(errors);
});

for (const post of BLOG_POSTS) {
  test(`blog post renders cleanly: ${post.slug}`, async ({ page }) => {
    const errors = collectPageErrors(page);
    const response = await page.goto(`/blog/post/${post.slug}`);

    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle(post.title);
    await expect(
      page.getByRole("heading", { level: 1, name: post.title }),
    ).toBeVisible();
    await expect(page.getByText(post.excerpt)).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Alexander Grattan - Homepage" }),
    ).toHaveAttribute("href", "/?back=true");

    expectNoUnexpectedErrors(errors);
  });
}

test("accessibility post images load", async ({ page }) => {
  const errors = collectPageErrors(page);
  await page.goto("/blog/post/please-do-an-accessibility-audit");

  await expect(
    page.getByRole("heading", {
      name: "1. Check Your Images For Correct Alt Text",
    }),
  ).toBeVisible();
  await expectImageLoaded(
    page.getByRole("img", { name: /Dunning-Kruger effect/i }),
  );
  await expectImageLoaded(
    page.getByRole("img", { name: /WAVE Evaluation tool/i }),
  );

  expectNoUnexpectedErrors(errors);
});

test("twin macro post renders syntax-highlighted code", async ({ page }) => {
  const errors = collectPageErrors(page);
  await page.goto("/blog/post/falling-out-of-love-with-twin-macro");

  await expect(
    page.getByRole("heading", { name: "Twin Macro is great (in theory)" }),
  ).toBeVisible();
  await expect(page.locator("pre").first()).toContainText("buttonSizes");
  await expectImageLoaded(
    page.getByRole("img", {
      name: "Code in VSCode of a Twin Macro styled div element",
    }),
  );

  await page.setViewportSize(MOBILE_VIEWPORT);
  await expectNoHorizontalOverflow(page);

  expectNoUnexpectedErrors(errors);
});
