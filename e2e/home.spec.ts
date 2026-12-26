import { expect, test } from "@playwright/test";

import {
  DESKTOP_VIEWPORT,
  MOBILE_VIEWPORT,
  PROJECT_NAMES,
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

test("homepage returns 200 and renders the main sections", async ({ page }) => {
  const errors = collectPageErrors(page);
  const response = await page.goto("/?back=true");

  expect(response?.status()).toBe(200);
  await waitForHomepageReady(page);

  await expect(page).toHaveTitle("Alexander Grattan");
  await expect(
    page.getByRole("heading", { name: /I create\s+playful\s+experiences/i }),
  ).toBeVisible();
  await expect(
    page.getByText("Alexander Grattan / Software Developer"),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: "About Me" })).toBeVisible();
  await expect(
    page.getByText(/software developer at Gray Swan AI/i),
  ).toBeVisible();
  await expect(page.getByRole("heading", { name: "My Blog" })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "My Projects" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Connect with Me" }),
  ).toBeVisible();

  await expect(
    page.getByRole("link", { name: "Alexander Grattan - Homepage" }),
  ).toBeVisible();
  await expect(
    page.getByRole("navigation").getByRole("link", { name: /GitHub/i }),
  ).toHaveAttribute("href", "https://github.com/agrattan0820");
  await expect(
    page.getByRole("navigation").getByRole("link", { name: /LinkedIn/i }),
  ).toHaveAttribute("href", "https://www.linkedin.com/in/alexander-grattan/");

  expectNoUnexpectedErrors(errors);
});

test("homepage portrait and project images load through the Next.js optimizer", async ({
  page,
}) => {
  const errors = collectPageErrors(page);
  await page.goto("/?back=true");
  await waitForHomepageReady(page);

  await expectImageLoaded(
    page.getByRole("img", { name: "Portrait of Alexander Grattan" }),
  );

  for (const name of PROJECT_NAMES) {
    await expect(page.getByRole("heading", { name })).toBeVisible();
    await expectImageLoaded(page.getByRole("img", { name }));
  }

  expectNoUnexpectedErrors(errors);
});

test("homepage project links point at the live sites and source", async ({
  page,
}) => {
  const errors = collectPageErrors(page);
  await page.goto("/?back=true");
  await waitForHomepageReady(page);

  const firstProject = page.locator("#artificial-unintelligence");
  await firstProject.scrollIntoViewIfNeeded();
  await expect(
    firstProject.getByRole("link", { name: "Open Site" }),
  ).toHaveAttribute("href", "https://www.artificialunintelligence.gg");
  await expect(
    firstProject.getByRole("link", { name: "View Code" }),
  ).toHaveAttribute(
    "href",
    "https://github.com/agrattan0820/artificial-unintelligence",
  );

  const codeOnlyProject = page.locator("#big-burgh");
  await codeOnlyProject.scrollIntoViewIfNeeded();
  await expect(
    codeOnlyProject.getByRole("link", { name: "View Code" }),
  ).toHaveAttribute("href", "https://github.com/agrattan0820/big-burgh");
  await expect(
    codeOnlyProject.getByRole("link", { name: "Open Site" }),
  ).toHaveCount(0);

  expectNoUnexpectedErrors(errors);
});

test("intro animation reveals the homepage", async ({ page }) => {
  const errors = collectPageErrors(page);
  const response = await page.goto("/");

  expect(response?.status()).toBe(200);
  await waitForHomepageReady(page);
  await expect(page.locator("#ball")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "My Blog" })).toBeVisible();

  expectNoUnexpectedErrors(errors);
});

test("returning from a blog post skips the intro animation", async ({
  page,
}) => {
  const errors = collectPageErrors(page);
  await page.goto("/?back=true");
  await waitForHomepageReady(page);
  await expect(page.locator("#ball")).toHaveCount(0);

  expectNoUnexpectedErrors(errors);
});

test("reduced motion still reveals homepage content", async ({ page }) => {
  const errors = collectPageErrors(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await waitForHomepageReady(page);
  await expect(
    page.getByRole("heading", { name: "Connect with Me" }),
  ).toBeVisible();

  expectNoUnexpectedErrors(errors);
});

for (const viewport of [
  { name: "desktop", size: DESKTOP_VIEWPORT },
  { name: "mobile", size: MOBILE_VIEWPORT },
]) {
  test(`homepage layout has no horizontal overflow on ${viewport.name}`, async ({
    page,
  }) => {
    const errors = collectPageErrors(page);
    await page.setViewportSize(viewport.size);
    await page.goto("/?back=true");
    await waitForHomepageReady(page);

    await expectNoHorizontalOverflow(page);

    await page
      .getByRole("heading", { name: "Connect with Me" })
      .scrollIntoViewIfNeeded();
    await expect(
      page.getByRole("heading", { name: "Connect with Me" }),
    ).toBeVisible();
    await expectNoHorizontalOverflow(page);

    expectNoUnexpectedErrors(errors);
  });
}
