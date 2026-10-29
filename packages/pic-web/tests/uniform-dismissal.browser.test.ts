import { expect, test } from "@playwright/test";

for (const locale of ["he", "en"] as const) {
  for (const viewport of [{ width: 320, height: 568 }, { width: 1280, height: 720 }]) {
    test(`${locale} ${viewport.width} Close and Escape preserve work and restore valid invokers`, async ({ page }) => {
      const he = locale === "he";
      await page.setViewportSize(viewport);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(`/tests/unified-player.fixture.html?direction=${he ? "rtl" : "ltr"}`);
      const open = page.getByRole("button", { name: he ? "פתיחת כלי הנגן" : "Open Player utilities", exact: true });
      await open.click();
      const sheet = page.getByTestId("therapeutic-sheet-content");
      const close = sheet.getByRole("button", { name: he ? "סגירת כלי הנגן" : "Close player utilities", exact: true });
      const before = await page.evaluate(() => localStorage.getItem("pic:guest-repository:v1"));
      const sheetClose = await close.boundingBox();
      await close.click();
      await expect(open).toBeFocused();
      await open.click();
      await page.keyboard.press("Escape");
      await expect(open).toBeFocused();
      expect(await page.evaluate(() => localStorage.getItem("pic:guest-repository:v1"))).toBe(before);
      await open.click();
      await sheet.getByRole("navigation").getByRole("button").last().click();
      await page.getByTestId("terminal-nemar-yes").click();
      const finish = page.getByTestId("finish-button");
      await finish.click();
      const gate = page.getByRole("dialog");
      const gateClose = gate.getByRole("button", { name: he ? "סגירה וחזרה לסשן" : "Close and return to session" });
      await expect(gateClose).toBeVisible();
      const closeBounds = await gateClose.boundingBox();
      expect(closeBounds!.width).toBe(sheetClose!.width);
      expect(closeBounds!.height).toBe(sheetClose!.height);
      const retained = await page.evaluate(() => localStorage.getItem("pic:guest-repository:v1"));
      for (let index = 0; index < 10; index += 1) {
        await page.keyboard.press("Tab");
        expect(await gate.evaluate((element) => element.contains(document.activeElement))).toBe(true);
      }
      await gateClose.click();
      await expect(gate).toBeHidden();
      await expect(finish).toBeFocused();
      expect(await page.evaluate(() => localStorage.getItem("pic:guest-repository:v1"))).toBe(retained);
      await finish.click();
      await expect(gateClose).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(finish).toBeFocused();
      expect(await page.evaluate(() => localStorage.getItem("pic:guest-repository:v1"))).toBe(retained);
    });
  }
}
