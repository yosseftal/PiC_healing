import { chooseInitialIntensity, confirmOrder, enterQuestionnaire, reviewPriorities } from "./questionnaire-entry";
import { expect, test } from "@playwright/test";
import type { SymptomGroup } from "pic-engine";

for (const locale of ["he", "en"] as const) {
  test(`${locale} returns to Listing and corrects a blank row with keyboard focus and Undo`, async ({ page }) => {
    await page.goto(`/tests/symptom-creation.fixture.html?locale=${locale}`);
    await enterQuestionnaire(page, locale);
    const he = locale === "he";
    const name = he ? "שם הסימפטום" : "Symptom name";
    const remove = he ? "הסרת נושא" : "Remove topic";
    const undo = he ? "ביטול ההסרה" : "Undo removal";
    const rows = page.getByTestId("questionnaire-row");
    await rows.first().getByLabel(name).fill("Neck צוואר");
    await reviewPriorities(page);
    await confirmOrder(page);
    await chooseInitialIntensity(rows.first(), he ? "עוצמת הפרעה / סבל" : "Interference / suffering intensity", "8");
    await page.getByTestId("questionnaire-back").click();
    await page.getByTestId("questionnaire-back").click();
    await page.getByTestId("add-symptom-action").click();
    const id = await rows.nth(1).getAttribute("data-topic-id");
    await expect(rows.nth(1).getByLabel(name)).toBeFocused();
    await rows.nth(1).getByRole("button", { name: new RegExp("^" + remove) }).focus();
    await page.keyboard.press("Enter");
    await expect(rows.first().getByLabel(name)).toBeFocused();
    await page.getByRole("button", { name: new RegExp("^" + undo) }).focus();
    await page.keyboard.press("Enter");
    await expect(rows.nth(1)).toHaveAttribute("data-topic-id", id!);
    await expect(rows.nth(1).getByLabel(name)).toBeFocused();
    await rows.nth(1).getByRole("button", { name: new RegExp("^" + remove) }).click();
    await reviewPriorities(page);
    await confirmOrder(page);
    await expect(rows.first().getByRole("button", { name: "8", exact: true })).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("#root")).toHaveAttribute("data-action-calls", "0");
    await page.getByTestId("finish-symptom-addition").click();
    await expect(page.getByTestId("muscle-test-yes")).toBeVisible();
  });
}

for (const locale of ["he", "en"] as const) {
  for (const retry of [false, true]) {
    test(`${locale} three phases validate, reorder and ${retry ? "retry" : "commit"} one complete untitled list`,
      async ({ page }, testInfo) => {
      const viewport = retry ? { width: 1280, height: 720 } : { width: 320, height: 568 };
      await page.setViewportSize(viewport);
      await page.goto(`/tests/symptom-creation.fixture.html?locale=${locale}&retry=${retry ? "1" : "0"}`);
      await enterQuestionnaire(page, locale);
      const he = locale === "he";
      const name = he ? "שם הסימפטום" : "Symptom name";
      const polarity = he ? "קוטביות" : "Polarity";
      const negative = he ? "עוצמת הפרעה / סבל" : "Interference / suffering intensity";
      const positive = he ? "עוצמת החוויה החיובית" : "Strength of the positive experience";
      const up = he ? "העלאת הנושא בסדר העדיפות" : "Move topic up";
      const rows = page.getByTestId("questionnaire-row");
      const finish = page.getByTestId("finish-symptom-addition");
      await expect(rows).toHaveCount(1);
      await expect(page.getByRole("group", { name: negative, exact: true })).toHaveCount(0);
      await expect(page.getByLabel(polarity)).toHaveCount(0);
      await expect(page.getByRole("button", { name: new RegExp("^" + up) })).toHaveCount(0);
      await expect(page.locator("#root")).toHaveAttribute("data-action-calls", "0");
      await finish.click();
      await expect(rows.first().getByLabel(name)).toBeFocused();
      await expect(rows.first().getByLabel(name)).toHaveAttribute("aria-invalid", "true");
      await rows.first().getByLabel(name).fill("Neck צוואר");

      await page.getByTestId("add-symptom-action").click();
      await expect(rows).toHaveCount(2);
      await expect(rows.nth(1).getByLabel(name)).toBeFocused();
      await expect(rows.nth(1).getByLabel(name)).toHaveValue("");
      await expect(rows.nth(1).getByRole("group", { name: negative, exact: true })).toHaveCount(0);
      await finish.click();
      await expect(rows).toHaveCount(2);
      await rows.nth(1).getByLabel(name).fill("Neck צוואר");

      await page.getByTestId("add-symptom-action").click();
      await rows.nth(2).getByLabel(name).fill("Strength כוח");
      await reviewPriorities(page);
      await expect(page.getByTestId("add-symptom-action")).toHaveCount(0);
      await expect(page.getByLabel(polarity)).toHaveCount(0);
      await confirmOrder(page);
      await expect(rows.first().getByRole("button", { name: "0", exact: true })).toHaveCount(0);
      await expect(rows.first().getByRole("button", { name: "1", exact: true })).toHaveAttribute("aria-pressed", "false");
      await finish.click();
      await expect(page.getByTestId("muscle-test-yes")).toHaveCount(0);
      await chooseInitialIntensity(rows.nth(0), negative, "1");
      await chooseInitialIntensity(rows.nth(1), negative, "10");
      await chooseInitialIntensity(rows.nth(2), negative, "8");
      await rows.nth(2).getByLabel(polarity).selectOption("positive");
      await expect(rows.nth(2).getByRole("group", { name: positive, exact: true })
        .getByRole("button", { name: "8", exact: true }))
        .toHaveAttribute("aria-pressed", "true");
      const id = await rows.nth(2).getAttribute("data-topic-id");
      const moved = page.locator(`[data-topic-id="${id}"]`);
      for (let index = 0; index < 2; index += 1) {
        await moved.getByRole("button", { name: new RegExp("^" + up) }).focus();
        await page.keyboard.press("Enter");
        await expect(moved.getByRole("button", { name: new RegExp("^" + (index === 0 ? up :
          he ? "הורדת הנושא בסדר העדיפות" : "Move topic down")) })).toBeFocused();
      }
      await expect(rows.first()).toHaveAttribute("data-topic-id", id!);
      await expect(moved.getByRole("button", { name: new RegExp("^" + up) })).toBeDisabled();
      await expect(moved.getByRole("group", { name: positive, exact: true })
        .getByRole("button", { name: "8", exact: true }))
        .toHaveAttribute("aria-pressed", "true");
      await expect(page.getByTestId("symptom-count")).toHaveCount(0);
      await expect(page.locator("#root")).toHaveAttribute("data-action-calls", "0");
      await expect(page.getByRole("group", { name: he ? "פעולות זמינות" : "Available actions" })
        .getByRole("button")).toHaveCount(1);
      if (he && !retry) {
        await page.locator(".pic-therapeutic-content-card").evaluate((node) => { node.scrollTop = 0; });
        await page.screenshot({ path: testInfo.outputPath("he-320-rating.png") });
      }
      await finish.click();
      let submitted: string | null = null;
      if (retry) {
        await expect(page.locator("#root")).toHaveAttribute("data-action-calls", "1");
        submitted = await page.locator("#root").getAttribute("data-submitted-group");
        await expect(rows).toHaveCount(3);
        await expect(moved).toContainText("Strength כוח");
        await expect(moved.getByRole("group", { name: positive, exact: true })
          .getByRole("button", { name: "8", exact: true }))
          .toHaveAttribute("aria-pressed", "true");
        await expect(page.getByTestId("muscle-test-yes")).toHaveCount(0);
        await finish.click();
      }
      await expect(page.getByTestId("muscle-test-yes")).toBeVisible();
      await expect(page.locator("#root")).toHaveAttribute("data-action-calls", retry ? "2" : "1");
      const saved = await page.locator("#root").getAttribute("data-saved-group");
      if (submitted !== null) expect(saved).toBe(submitted);
      const group = JSON.parse(saved!) as SymptomGroup;
      expect(group.name).toBe("");
      expect(group.symptoms.map((row) => [row.name, row.polarity, row.intensity])).toEqual([
        ["Strength כוח", "positive", 8], ["Neck צוואר", "negative", 1], ["Neck צוואר", "negative", 10],
      ]);
      expect(new Set(group.symptoms.map((row) => row.id)).size).toBe(3);
      expect(group.symptoms.every((row) => row.rated_at !== null)).toBe(true);
      expect(group.joint_treatment_muscle_test).toBeNull();
      await expect(page.getByText(he ? "האם נכון ומדויק לטפל בכל הרשימה ביחד?" :
        "Is it right and accurate to treat the whole list together?", { exact: true })).toBeVisible();
      await page.getByTestId(retry ? "muscle-test-no" : "muscle-test-yes").click();
      await expect.poll(async () => {
        const stored = await page.locator("#root").getAttribute("data-saved-group");
        return (JSON.parse(stored!) as SymptomGroup).joint_treatment_muscle_test;
      }).toBe(retry ? "split_suggested" : "together");
      const documentSize = await page.evaluate(() => ({
        width: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight,
        x: scrollX, y: scrollY,
      }));
      expect(documentSize).toEqual({ ...viewport, x: 0, y: 0 });
    });
  }
}

for (const locale of ["he", "en"] as const) for (const reduced of [false, true]) {
  test(`${locale} ${reduced ? "reduced narrow" : "ordinary wide"} keyboard phases, help, removal and priority`,
    async ({ page }) => {
    const he = locale === "he";
    await page.setViewportSize(reduced ? { width: 320, height: 568 } : { width: 1280, height: 720 });
    await page.emulateMedia({ reducedMotion: reduced ? "reduce" : "no-preference" });
    await page.goto(`/tests/symptom-creation.fixture.html?locale=${locale}`);
    const press = async (target: import("@playwright/test").Locator) => {
      await target.focus(); await page.keyboard.press("Enter");
    };
    await press(page.getByTestId("welcome-start"));
    const active = page.locator(".pic-horizontal-slide-panel:not([inert])");
    const name = he ? "שם הסימפטום" : "Symptom name";
    const rows = active.getByTestId("questionnaire-row");
    await rows.first().getByLabel(name).focus();
    await page.keyboard.insertText("Neck צוואר");
    await press(active.getByTestId("add-symptom-action"));
    const removedId = await rows.nth(1).getAttribute("data-topic-id");
    await press(rows.nth(1).getByRole("button", { name: he ? /^הסרת נושא:/ : /^Remove topic:/ }));
    await expect(rows.first().getByLabel(name)).toBeFocused();
    await press(active.getByRole("button", { name: he ? /^ביטול ההסרה:/ : /^Undo removal:/ }));
    await expect(rows.nth(1).getByLabel(name)).toBeFocused();
    await expect(rows.nth(1)).toHaveAttribute("data-topic-id", removedId!);
    await page.keyboard.insertText("Neck צוואר");
    await press(active.getByTestId("finish-symptom-addition"));
    await expect(active.getByTestId("symptom-add-step")).toHaveAttribute("data-phase", "priority");
    const moved = active.locator(`[data-topic-id="${removedId}"]`);
    await press(moved.getByRole("button", { name: he ? /^העלאת הנושא בסדר העדיפות:/ : /^Move topic up:/ }));
    await expect(moved.getByRole("button", { name: he ? /^הורדת הנושא בסדר העדיפות:/ : /^Move topic down:/ }))
      .toBeFocused();
    await expect(rows.first()).toHaveAttribute("data-topic-id", removedId!);
    await press(active.getByTestId("finish-symptom-addition"));
    await expect(active.getByTestId("symptom-add-step")).toHaveAttribute("data-phase", "rating");
    for (const row of await rows.all()) await press(row.getByRole("button", { name: "8", exact: true }));
    await press(active.getByRole("button", { name: he ? "פתיחת הכלים" : "Open utilities", exact: true }));
    await press(page.getByRole("button", { name: he ? "הכנה לשאלון" : "Questionnaire preparation", exact: true }));
    await expect(active.getByTestId("questionnaire-preparation")).toBeVisible();
    await press(active.getByRole("button", { name: he ? "חזרה לשאלון" : "Return to questionnaire", exact: true }));
    await expect(active.getByTestId("symptom-add-step")).toHaveAttribute("data-phase", "rating");
    await expect(rows.nth(1).getByRole("button", { name: "8", exact: true })).toBeFocused();
    await press(active.getByTestId("questionnaire-back"));
    await press(active.getByTestId("questionnaire-back"));
    await expect(active.getByTestId("symptom-add-step")).toHaveAttribute("data-phase", "listing");
    await expect(rows.first()).toHaveAttribute("data-topic-id", removedId!);
    await expect(page.locator("#root")).toHaveAttribute("data-action-calls", "0");
  });
}
