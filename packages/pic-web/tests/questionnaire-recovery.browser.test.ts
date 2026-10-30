import { expect, test } from "@playwright/test";
import { chooseInitialIntensity, enterQuestionnaire, enterRating, reviewPriorities } from "./questionnaire-entry";

test.use({ baseURL: "http://127.0.0.1:4174" });

for (const locale of ["he", "en"] as const) for (const phase of ["listing", "priority", "rating"] as const) {
  test(`${locale} reloads an unsubmitted Guest ${phase} draft`, async ({ page }) => {
    await page.route("https://fixture.invalid/**", (route) => route.fulfill({ status: 503, body: "fixture" }));
    await page.addInitScript((language) => localStorage.setItem("pic-web.locale.v1", language), locale);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await enterQuestionnaire(page, locale);
    const name = locale === "he" ? "שם הסימפטום" : "Symptom name";
    await page.getByLabel(name, { exact: true }).fill("Retained צוואר");
    if (phase === "priority") await reviewPriorities(page);
    if (phase === "rating") {
      await enterRating(page);
      await chooseInitialIntensity(page, locale === "he" ? "עוצמת הפרעה / סבל" : "Interference / suffering intensity", "7");
    }
    const focus = phase === "listing" ? page.getByLabel(name, { exact: true }) : phase === "priority" ?
      page.getByTestId("finish-symptom-addition") : page.getByRole("button", { name: "7", exact: true });
    await expect(async () => { await focus.focus(); await expect(focus).toBeFocused({ timeout: 500 }); }).toPass();
    const before = await page.evaluate(() => sessionStorage.getItem("pic-web.questionnaire.v1"));
    expect(before).not.toBeNull();
    const envelope = JSON.parse(before!);
    await page.reload();
    await expect(page.getByTestId("symptom-add-step")).toHaveAttribute("data-phase", phase);
    await expect(focus).toBeFocused();
    expect(JSON.parse((await page.evaluate(() => sessionStorage.getItem("pic-web.questionnaire.v1")))!).fields.rows)
      .toEqual(envelope.fields.rows);
    if (phase === "listing") await expect(page.getByLabel(name, { exact: true })).toHaveValue("Retained צוואר");
    else await expect(page.getByTestId("questionnaire-row")).toContainText("Retained צוואר");
    if (phase === "rating") await expect(page.getByRole("button", { name: "7", exact: true }))
      .toHaveAttribute("aria-pressed", "true");
  });
}

for (const locale of ["he", "en"] as const) {
  test(`${locale} reload keeps an attempted Guest draft read-only`, async ({ page }) => {
    await page.route("https://fixture.invalid/**", (route) => route.fulfill({ status: 503, body: "fixture" }));
    await page.addInitScript((language) => localStorage.setItem("pic-web.locale.v1", language), locale);
    await page.goto("/");
    await page.evaluate(() => sessionStorage.setItem("pic-web.questionnaire.v1", JSON.stringify({
      schemaVersion: 2, phase: "rating", confirmedMembership: ["retained"], generation: 0, owner: null, groupId: null,
      fields: { title: "Pending", rows: [{ id: "retained", name: "Uncertain צוואר", polarity: "positive", intensity: 4 }],
        revising: false, attempted: true }, location: "create-group", returnLocation: "create-group", focus: null,
      advisory: false, advisoryDismissed: false, returnAdvisory: false,
    })));
    const before = await page.evaluate(() => localStorage.getItem("pic:guest-repository:v1"));
    await page.reload();
    await expect(page.getByTestId("questionnaire-readonly-recovery")).toContainText("Uncertain צוואר");
    await expect(page.getByTestId("finish-symptom-addition")).toHaveCount(0);
    expect(await page.evaluate(() => localStorage.getItem("pic:guest-repository:v1"))).toBe(before);
  });
}

for (const locale of ["he", "en"] as const) {
  test(`${locale} restores Rating focus and the guide return after reload`, async ({ page }) => {
    await page.route("https://fixture.invalid/**", (route) => route.fulfill({ status: 503, body: "fixture" }));
    await page.addInitScript((language) => localStorage.setItem("pic-web.locale.v1", language), locale);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await enterQuestionnaire(page, locale);
    await page.getByLabel(locale === "he" ? "שם הסימפטום" : "Symptom name", { exact: true }).fill("Focus צוואר");
    await enterRating(page);
    const score = page.getByRole("button", { name: "7", exact: true });
    await score.click();
    await score.focus();
    await page.reload();
    await expect(score).toBeFocused();
    await page.getByRole("button", { name: locale === "he" ? "פתיחת הכלים" : "Open utilities" }).click();
    await page.getByTestId("education-guide-trigger").click();
    await expect(page.getByTestId("education-guide")).toBeVisible();
    expect(JSON.parse((await page.evaluate(() => sessionStorage.getItem("pic-web.questionnaire.v1")))!).guideReturn)
      .toEqual({ location: "create-group", focus: "test:education-guide-trigger" });
    await page.reload();
    await expect(page.getByTestId("education-guide")).toBeVisible();
    await page.getByRole("button", { name: locale === "he" ? "חזרה" : "Return", exact: true }).click();
    await expect(page.getByTestId("symptom-add-step")).toHaveAttribute("data-phase", "rating");
    await expect(page.getByTestId("questionnaire-row")).toContainText("Focus צוואר");
    await expect(page.getByTestId("education-guide-trigger")).toBeFocused();
  });
}
