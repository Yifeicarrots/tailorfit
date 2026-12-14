import { expect, test, type Browser, type Page } from "@playwright/test";

// Every test signs up its own fictional user, so tests don't share data.
const PASSWORD = "correct-horse-42";

function newEmail(label: string) {
  return `e2e-${label}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.com`;
}

async function signUp(page: Page, name = "Maya Okafor") {
  const email = newEmail("user");
  await page.goto("/auth/sign-up");
  await page.getByLabel("Name").fill(name);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/library$/);
  return email;
}

async function signUpInNewBrowser(browser: Browser, name?: string) {
  const page = await (await browser.newContext()).newPage();
  await signUp(page, name);
  return page;
}

// Next.js keeps the previous page's hidden <main> around after a client
// navigation, so assertions look inside the visible one.
const main = (page: Page) => page.getByRole("main");

async function loadSample(page: Page) {
  await page.goto("/library");
  await main(page).getByRole("button", { name: "Load sample library" }).click();
  await expect(
    main(page).getByRole("heading", { name: "Shift Lead" }),
  ).toBeVisible();
}

test("signed-out visitors are sent to sign-in", async ({ page }) => {
  for (const path of ["/library", "/job", "/review"]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/auth\/sign-in$/);
  }
});

test("sign up, sign out, and sign back in; a wrong password shows an error", async ({
  page,
}) => {
  const email = await signUp(page);
  await page.goto("/");
  await expect(main(page).getByText("Welcome back, Maya Okafor")).toBeVisible();
  await main(page).getByRole("button", { name: "Sign out" }).click();
  await expect(main(page).getByRole("link", { name: "Sign in" })).toBeVisible();

  await page.goto("/auth/sign-in");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill("wrong-password-1");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(main(page).locator("form [role=alert]")).toHaveText(
    "Invalid email or password",
  );

  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/library$/);
});

test("the library saves to the database: sample, add, delete, reload", async ({
  page,
}) => {
  await signUp(page);
  await loadSample(page);
  await expect(main(page).locator("ul > li h2")).toHaveCount(5);

  await main(page)
    .getByRole("button", { name: "Add an experience or project" })
    .click();
  const form = main(page)
    .locator("form")
    .filter({ has: page.getByRole("button", { name: "Save" }) });
  await form.getByLabel("Title").fill("Robotics Club Lead");
  await form.getByLabel("Organization").fill("Harborview College");
  await form.getByLabel("Start").fill("2025-09");
  await form.getByLabel("End").fill("2025-12");
  await form
    .getByLabel("Bullet 1")
    .fill("Organized weekly build sessions for 12 members");
  await form.getByRole("button", { name: "Save" }).click();
  await expect(
    main(page).getByRole("heading", { name: "Robotics Club Lead" }),
  ).toBeVisible();

  page.once("dialog", (dialog) => dialog.accept());
  await main(page)
    .locator("ul > li")
    .filter({ hasText: "Math Tutor" })
    .getByRole("button", { name: "Delete" })
    .click();
  await expect(
    main(page).getByRole("heading", { name: "Math Tutor" }),
  ).toHaveCount(0);

  await page.reload();
  await expect(main(page).locator("ul > li h2")).toHaveCount(5);
  await expect(
    main(page).getByRole("heading", { name: "Robotics Club Lead" }),
  ).toBeVisible();
  await expect(
    main(page).getByRole("heading", { name: "Math Tutor" }),
  ).toHaveCount(0);
});

test("each user sees only their own library", async ({ browser }) => {
  const first = await signUpInNewBrowser(browser, "Maya Okafor");
  await loadSample(first);
  const second = await signUpInNewBrowser(browser, "Theo Lindqvist");
  await expect(
    main(second).getByRole("button", { name: "Load sample library" }),
  ).toBeVisible();
  await expect(main(second).locator("ul > li h2")).toHaveCount(0);
});

test("the job and review screens say what to do first", async ({ page }) => {
  await signUp(page);
  await page.goto("/job");
  await expect(main(page).getByText("Your library is empty")).toBeVisible();
  await page.goto("/review");
  await expect(
    main(page).getByText("There's no selection to rewrite yet."),
  ).toBeVisible();
});

// Claude's answers come from lib/fakeClaude.ts (playwright.config.ts sets
// TAILORFIT_FAKE_CLAUDE=1): it picks the first three items and keeps every
// bullet unchanged, so CI needs no API key.
test.describe("with fake Claude responses", () => {
  test("select, adjust the selection, then accept every rewrite", async ({
    page,
  }) => {
    await signUp(page);
    await loadSample(page);

    await page.goto("/job");
    await page
      .getByLabel("Job description")
      .fill(
        "Data analyst intern at Lakeshore Transit: clean ridership data and chart delays.",
      );
    await main(page)
      .getByRole("button", { name: "Find relevant items" })
      .click();
    const selected = main(page).getByRole("heading", {
      name: /^Selected \(\d+\)$/,
    });
    await expect(selected).toBeVisible();
    const before = Number((await selected.textContent())!.match(/\d+/)![0]);
    expect(before).toBeGreaterThan(1);

    await main(page).getByRole("button", { name: "Remove" }).first().click();
    await expect(
      main(page).getByRole("heading", { name: `Selected (${before - 1})` }),
    ).toBeVisible();
    await main(page)
      .getByRole("button", { name: "Continue to rewriting" })
      .click();
    await expect(page).toHaveURL(/\/review$/);

    // An accepted bullet keeps its Accept button, disabled, so count only
    // the enabled ones.
    const accept = main(page).getByRole("button", {
      name: /^Accept( original)?$/,
      disabled: false,
    });
    await expect(accept.first()).toBeVisible();
    while ((await accept.count()) > 0) await accept.first().click();
    await expect(
      main(page).getByText("Accept or edit every bullet"),
    ).toHaveCount(0);
    await expect(
      main(page).getByRole("heading", { name: "Final version" }),
    ).toBeVisible();
  });
});
