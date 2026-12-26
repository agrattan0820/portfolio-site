import {
  expect,
  type ConsoleMessage,
  type Locator,
  type Page,
} from "@playwright/test";

export const DESKTOP_VIEWPORT = { width: 1280, height: 800 };
export const MOBILE_VIEWPORT = { width: 390, height: 844 };

export const BLOG_POSTS = [
  {
    title: "I Just Read User Friendly by Cliff Kuang and Robert Fabricant",
    slug: "just-read-user-friendly",
    excerpt: "And I loved it.",
  },
  {
    title: "Please Do an Accessibility Audit of Your Website",
    slug: "please-do-an-accessibility-audit",
    excerpt: "They found a lot of issues (270 to be exact).",
  },
  {
    title: "Why I Don't Want to Work Remotely Early in My Career",
    slug: "no-remote-early-in-my-career",
    excerpt: "return-to-office policies",
  },
  {
    title: "Falling Out of Love with Twin Macro",
    slug: "falling-out-of-love-with-twin-macro",
    excerpt: "I love Tailwind, and I also love CSS-in-JS.",
  },
] as const;

export const PROJECT_NAMES = [
  "Artificial Unintelligence",
  "Alcohol101+",
  "Hayden AI Marketing Website",
  "Responsibility Works",
  "SAFE Marketing Website",
  "Virtual Bar App",
  "Big Burgh Unofficial Redesign",
  "Secret Pittsburgh",
  "Pitt CSC",
  "Grademyaid",
  "Belly Button Chrome Extension",
  "Virtual Safari",
] as const;

type PageErrorCollector = {
  pageErrors: string[];
  consoleErrors: { text: string; url: string }[];
};

export async function stubLocalAnalytics(page: Page): Promise<void> {
  await page.route("**/_vercel/insights/**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/javascript",
      body: "",
    });
  });
}

export function collectPageErrors(page: Page): PageErrorCollector {
  const collector: PageErrorCollector = {
    pageErrors: [],
    consoleErrors: [],
  };

  page.on("pageerror", (error) => {
    collector.pageErrors.push(error.message);
  });

  page.on("console", (message: ConsoleMessage) => {
    if (message.type() === "error") {
      collector.consoleErrors.push({
        text: message.text(),
        url: message.location().url,
      });
    }
  });

  return collector;
}

export function expectNoUnexpectedErrors(
  collector: PageErrorCollector,
  allowedConsoleUrls: string[] = [],
): void {
  expect(collector.pageErrors, collector.pageErrors.join("\n")).toEqual([]);

  const unexpected = collector.consoleErrors.filter((error) => {
    return !allowedConsoleUrls.some((allowed) => error.url.includes(allowed));
  });

  expect(
    unexpected,
    unexpected.map((error) => `${error.text} (${error.url})`).join("\n"),
  ).toEqual([]);
}

export async function waitForHomepageReady(page: Page): Promise<void> {
  await expect(
    page.getByRole("heading", { name: /I create\s+playful\s+experiences/i }),
  ).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole("heading", { name: "About Me" })).toBeVisible();
}

export async function expectImageLoaded(image: Locator): Promise<void> {
  await image.scrollIntoViewIfNeeded();
  await expect(image).toBeVisible();
  await expect
    .poll(async () =>
      image.evaluate((element) => {
        const img = element as HTMLImageElement;
        return img.complete && img.naturalWidth > 0;
      }),
    )
    .toBe(true);

  const src = await image.evaluate((element) => {
    const img = element as HTMLImageElement;
    return img.currentSrc || img.src;
  });
  expect(src).toContain("/_next/image");
}

export async function expectNoHorizontalOverflow(page: Page): Promise<void> {
  const overflow = await page.evaluate(() => {
    const root = document.documentElement;
    return {
      scrollWidth: root.scrollWidth,
      clientWidth: root.clientWidth,
    };
  });

  expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.clientWidth);
}
