import { expect, type Locator, type Page } from "@playwright/test";

/** Exercise the real first-run choice; retained work and an already dismissed welcome enter directly. */
export async function enterQuestionnaire(page: Page, locale: "he" | "en") {
  const start = page.getByTestId("welcome-start");
  const topic = page.getByLabel(locale === "he" ? "שם הסימפטום" : "Symptom name", { exact: true });
  await expect(start.or(topic)).toBeVisible();
  if (await start.count()) await start.click();
  await expect(topic).toBeVisible();
}

/** Explicit phase boundaries: callers finish listing all names before reviewing order. */
export async function reviewPriorities(page: Page) {
  await expect(page.getByTestId("symptom-add-step")).toHaveAttribute("data-phase", "listing");
  await page.getByTestId("finish-symptom-addition").click();
  await expect(page.getByTestId("symptom-add-step")).toHaveAttribute("data-phase", "priority");
}
export async function confirmOrder(page: Page) {
  await expect(page.getByTestId("symptom-add-step")).toHaveAttribute("data-phase", "priority");
  await page.getByTestId("finish-symptom-addition").click();
  await expect(page.getByTestId("symptom-add-step")).toHaveAttribute("data-phase", "rating");
}
export async function enterRating(page: Page) {
  await reviewPriorities(page);
  await confirmOrder(page);
}
export async function chooseInitialIntensity(scope: Page | Locator, label: string, value: string) {
  const button = scope.getByRole("group", { name: label, exact: true }).getByRole("button", { name: value, exact: true });
  await button.click();
  await expect(button).toHaveAttribute("aria-pressed", "true");
}
