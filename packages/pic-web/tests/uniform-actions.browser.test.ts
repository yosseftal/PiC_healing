import { expect, test, type Page } from "@playwright/test";
import { chooseInitialIntensity, confirmOrder, reviewPriorities } from "./questionnaire-entry";

type Box = { x: number; y: number; width: number; height: number };
async function bounds(page: Page, id: string): Promise<Box> {
  const slot = page.getByTestId(id);
  await expect(slot).toHaveCount(1);
  await expect(slot).toBeVisible();
  return (await slot.boundingBox())!;
}
async function matches(page: Page, baseline: Box, id = "frame-primary-slot") {
  await expect.poll(async () => {
    const current = await bounds(page, id);
    if (current === null) return Number.POSITIVE_INFINITY;
    return Math.max(...(["x", "y", "width", "height"] as const).map((key) => Math.abs(current[key] - baseline[key])));
  }).toBeLessThanOrEqual(1);
}

for (const locale of ["he", "en"] as const) {
  for (const viewport of [{ width: 320, height: 568 }, { width: 1280, height: 720 }]) {
    test(`${locale} ${viewport.width} adopted journey preserves action and Back geometry`, async ({ page }, info) => {
      const he = locale === "he";
      await page.setViewportSize(viewport);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(`/tests/w13-07-education.fixture.html?locale=${locale}`);
      const primary = await bounds(page, "frame-primary-slot");
      const back = await bounds(page, "frame-back-slot");
      await page.getByTestId("welcome-learn").click();
      const guideReturn = page.getByRole("button", { name: he ? "חזרה" : "Return", exact: true });
      await expect(guideReturn).toBeVisible();
      await matches(page, back, "frame-back-slot");
      await matches(page, primary);
      await guideReturn.click();
      await page.getByTestId("welcome-start").click();
      await expect(page.getByTestId("finish-symptom-addition")).toBeVisible();
      await matches(page, primary);
      await matches(page, back, "frame-back-slot");
      await page.getByLabel(he ? "שם הסימפטום" : "Symptom name", { exact: true }).fill("Neck צוואר");
      await page.getByTestId("questionnaire-back").click();
      await expect(page.getByTestId("questionnaire-preparation")).toBeVisible();
      await matches(page, primary);
      await matches(page, back, "frame-back-slot");
      await page.getByRole("button", { name: he ? "חזרה לשאלון" : "Return to questionnaire" }).click();
      await reviewPriorities(page);
      await matches(page, primary);
      await confirmOrder(page);
      await matches(page, primary);
      await chooseInitialIntensity(page, he ? "עוצמת הפרעה / סבל" : "Interference / suffering intensity", "7");
      await page.getByTestId("finish-symptom-addition").click();
      await expect(page.getByTestId("muscle-test-no")).toBeVisible();
      await matches(page, primary);
      await page.getByTestId("muscle-test-no").click();
      await expect(page.getByTestId("split-advisory")).toBeVisible();
      await matches(page, primary);
      await page.getByTestId("dismiss-split-advisory").click();
      await matches(page, primary);
      await page.getByTestId("finalize-anyway").click();
      await expect(page.getByTestId("confirm-group-summary")).toBeVisible();
      await matches(page, primary);
      await page.getByRole("button", { name: he ? /^דירוג הנושא מחדש:/ : /^Rate this topic again:/ }).click();
      await expect(page.getByTestId("rating-control")).toBeVisible();
      await matches(page, primary);
      await page.getByRole("button", { name: he ? "חזרה לסיכום" : "Return to summary" }).click();
      await page.getByTestId("confirm-group-summary").click();
      await expect(page.getByTestId("guest-flow-pick-treatment")).toBeVisible();
      await matches(page, primary);
      await matches(page, back, "frame-back-slot");
      await page.getByRole("button", { name: he ? "פתיחת הכלים" : "Open utilities" }).click();
      await page.getByRole("button", { name: he ? "סגירת הכלים" : "Close utilities" }).click();
      await expect(page.getByRole("button", { name: he ? "פתיחת הכלים" : "Open utilities" })).toBeFocused();
      expect(await page.evaluate(() => [scrollX, scrollY, document.documentElement.scrollWidth]))
        .toEqual([0, 0, viewport.width]);
      await page.screenshot({ path: info.outputPath(`${locale}-${viewport.width}-picker.png`) });
    });
  }
}
