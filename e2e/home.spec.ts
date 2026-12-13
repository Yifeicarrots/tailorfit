import { expect, test } from "@playwright/test";

// Runs signed out: no sign-in, no Claude calls.
test("signed-out home page shows the demo sign-in form", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "TailorFit" })).toBeVisible();

  const nameField = page.getByLabel("Your name");
  const continueButton = page.getByRole("button", {
    name: "Continue as demo user",
  });
  await expect(nameField).toBeVisible();
  await expect(continueButton).toBeDisabled();

  await nameField.fill("   ");
  await expect(continueButton).toBeDisabled();

  await nameField.fill("Avery Example");
  await expect(continueButton).toBeEnabled();
});
