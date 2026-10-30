import { expect, test } from "@playwright/test";

for (const locale of ["he", "en"] as const) {
  test(`${locale} counter-free summary mirrors priority and intensity and isolates blind input`, async ({ page }) => {
    const he = locale === "he";
    await page.setViewportSize({ width: 320, height: 568 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`/tests/summary-presentation.fixture.html?locale=${locale}`);
    const rows = page.locator(".pic-summary-topic");
    await expect(rows).toHaveCount(4);
    await expect(page.getByTestId("summary-group-name")).toHaveCount(0);
    await expect(page.getByTestId("symptom-count")).toHaveCount(0);
    await expect(page.locator("html")).toHaveAttribute("dir", he ? "rtl" : "ltr");
    const priority = await rows.first().locator(".pic-summary-topic__priority").boundingBox();
    const intensity = await rows.first().locator(".pic-summary-topic__rating").boundingBox();
    expect(priority).not.toBeNull();
    expect(intensity).not.toBeNull();
    expect(he ? priority!.x > intensity!.x : priority!.x < intensity!.x).toBe(true);
    await expect(rows.first()).toContainText(he ? "עוצמה 0/10" : "Intensity 0/10");
    const stored = await page.evaluate(() => localStorage.getItem("pic:guest-repository:v1"));
    const open = he ? "פתיחת הכלים" : "Open utilities";
    const close = he ? "סגירת הכלים" : "Close utilities";
    await page.getByRole("button", { name: open, exact: true }).click();
    const selector = page.getByRole("combobox", { name: he ? "תצוגת הרשימה" : "Summary view", exact: true });
    await selector.focus();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(selector).toHaveValue("polarity");
    await page.getByRole("button", { name: close, exact: true }).click();
    const positive = page.getByRole("region", { name: he ? "חיובית" : "Positive", exact: true });
    await expect(positive.locator(".pic-summary-topic")).toHaveCount(2);
    await expect(positive.locator(".pic-summary-topic").first()).toContainText(he ? "סדר עדיפות 1" : "Priority 1");
    await expect(positive.locator(".pic-summary-topic").last()).toContainText(he ? "סדר עדיפות 3" : "Priority 3");
    await expect(page.getByRole("button", { name: he ? /^העלאת הנושא בסדר העדיפות/ : /^Move topic up/ }))
      .toHaveCount(0);
    expect(await page.evaluate(() => localStorage.getItem("pic:guest-repository:v1"))).toBe(stored);
    await positive.getByRole("button", { name: he ? /^דירוג הנושא מחדש/ : /^Rate this topic again/ }).first().click();
    await expect(page.getByTestId("rating-control")).toBeVisible();
    await expect(page.locator(".pic-summary-topic")).toHaveCount(0);
    await expect(page.getByTestId("summary-muscle-test")).toHaveCount(0);
    await expect(page.getByTestId("revealed-prior-rating")).toHaveCount(0);
    await page.getByRole("button", { name: open, exact: true }).click();
    await expect(page.getByRole("combobox", { name: he ? "תצוגת הרשימה" : "Summary view" })).toHaveCount(0);
    await page.getByRole("button", { name: close, exact: true }).click();
    expect(await page.evaluate(() => ({ width: document.documentElement.scrollWidth, x: scrollX, y: scrollY })))
      .toEqual({ width: 320, x: 0, y: 0 });
    expect(await page.evaluate(() => localStorage.getItem("pic:guest-repository:v1"))).toBe(stored);
  });
}

for (const locale of ["he", "en"] as const) {
  for (const reduced of [false, true]) {
    test(`${locale} ${reduced ? "reduced narrow" : "ordinary wide"} keyboard re-rating keeps topic focus`, async ({ page }) => {
      const he = locale === "he";
      await page.setViewportSize(reduced ? { width: 320, height: 568 } : { width: 1280, height: 720 });
      await page.emulateMedia({ reducedMotion: reduced ? "reduce" : "no-preference" });
      await page.goto(`/tests/summary-presentation.fixture.html?locale=${locale}`);
      const row = page.locator(".pic-summary-topic").nth(1);
      const id = await row.getAttribute("data-testid");
      const rerate = he ? "דירוג הנושא מחדש" : "Rate this topic again";
      const trigger = page.getByTestId(id!).getByRole("button", { name: new RegExp("^" + rerate) });
      await trigger.focus();
      await page.keyboard.press("Enter");
      await expect(page.getByRole("heading", { name: "הצוואר והגב העליון Upper back and neck", exact: true }))
        .toBeFocused();
      await expect(page.getByTestId("revealed-prior-rating")).toHaveCount(0);
      await page.getByRole("button", { name: he ? "חזרה לסיכום" : "Return to summary", exact: true }).focus();
      await page.keyboard.press("Enter");
      await expect(trigger).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(page.getByTestId("rating-control")).toBeVisible();
      const intensity = page.getByRole("combobox", { name: he ? "עוצמה" : "Intensity", exact: true });
      await expect(intensity).toHaveValue("");
      await intensity.focus();
      await page.keyboard.press("Home");
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("Enter");
      await page.getByRole("button", { name: he ? "שמירת הדירוג הנוכחי" : "Save current rating", exact: true }).focus();
      await page.keyboard.press("Enter");
      await expect(trigger).toBeFocused();
      await expect(page.getByTestId("revealed-prior-rating")).toHaveCount(0);
    });
  }
}

for (const locale of ["he", "en"] as const) {
  test(`${locale} initial summary Retry reads without therapeutic writes`, async ({ page }) => {
    const he = locale === "he";
    await page.goto(`/tests/summary-presentation.fixture.html?locale=${locale}&recovery=initial`);
    await expect(page.getByRole("status")).toContainText(he ? "סיכום הקבוצה נטען…" : "Loading group summary…");
    await page.evaluate(() => window.dispatchEvent(new Event("fixture-summary-read-unavailable")));
    const retry = page.getByRole("button", { name: he ? "ניסיון נוסף לקריאת הסיכום" : "Retry summary read", exact: true });
    await expect(retry).toBeVisible();
    await expect(page.getByRole("status")).toContainText(he ? "המידע אינו זמין כרגע." :
      "This information is currently unavailable.");
    await expect(page.getByTestId("questionnaire-back")).toBeEnabled();
    const stored = await page.evaluate(() => localStorage.getItem("pic:guest-repository:v1"));
    const reads = Number(await page.locator("#root").getAttribute("data-reads"));
    await page.evaluate(() => window.dispatchEvent(new Event("fixture-summary-source-ready")));
    await retry.focus();
    await page.keyboard.press("Enter");
    await expect(page.locator(".pic-summary-topic")).toHaveCount(4);
    await expect(page.locator("#root")).toHaveAttribute("data-reads", String(reads + 1));
    await expect(page.locator("#root")).toHaveAttribute("data-ratings", "0");
    await expect(page.locator("#root")).toHaveAttribute("data-writes", "0");
    expect(await page.evaluate(() => localStorage.getItem("pic:guest-repository:v1"))).toBe(stored);
  });

  test(`${locale} confirmed rating refresh Retry never repeats the rating`, async ({ page }) => {
    const he = locale === "he";
    await page.goto(`/tests/summary-presentation.fixture.html?locale=${locale}&recovery=refresh`);
    const topic = page.locator(".pic-summary-topic").first();
    const id = await topic.getAttribute("data-testid");
    const trigger = page.getByTestId(id!).getByRole("button", { name: he ? /^דירוג הנושא מחדש:/ : /^Rate this topic again:/ });
    await trigger.focus();
    await page.keyboard.press("Enter");
    const intensity = page.getByRole("combobox", { name: he ? "עוצמה" : "Intensity", exact: true });
    await expect(intensity).toHaveValue("");
    await expect(page.getByTestId("revealed-prior-rating")).toHaveCount(0);
    await page.getByTestId("reveal-prior-rating").focus();
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("revealed-prior-rating")).toContainText("0/10");
    await intensity.selectOption("3");
    await page.getByRole("button", { name: he ? "שמירת הדירוג הנוכחי" : "Save current rating", exact: true }).focus();
    await page.keyboard.press("Enter");
    const refresh = page.getByRole("button", { name: he ? "רענון הסיכום" : "Refresh summary", exact: true });
    await expect(refresh).toBeEnabled();
    await expect(page.getByRole("button", { name: he ? "חזרה לסיכום" : "Return to summary", exact: true })).toBeDisabled();
    await expect(page.getByRole("status")).toContainText(he ? "הדירוג נשמר." : "Your rating is saved.");
    await expect(page.locator("#root")).toHaveAttribute("data-ratings", "1");
    await expect(page.locator("#root")).toHaveAttribute("data-writes", "1");
    await refresh.focus();
    await page.keyboard.press("Enter");
    await expect(trigger).toBeFocused();
    await expect(page.locator("#root")).toHaveAttribute("data-ratings", "1");
    await expect(page.locator("#root")).toHaveAttribute("data-writes", "1");
    await expect(page.getByTestId(id!)).toContainText(he ? "עוצמה 3/10" : "Intensity 3/10");
  });
}
