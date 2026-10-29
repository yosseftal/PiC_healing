import { expect, test, type Locator, type Page } from "@playwright/test";

type Box = { x: number; y: number; width: number; height: number };

async function box(locator: Locator): Promise<Box> {
  await expect(locator).toBeVisible();
  const result = await locator.boundingBox();
  expect(result).not.toBeNull();
  return result!;
}

function sameBounds(actual: Box, expected: Box) {
  for (const key of ["x", "y", "width", "height"] as const) {
    expect(Math.abs(actual[key] - expected[key]), `${key} remains stable`).toBeLessThanOrEqual(1);
  }
}

async function touchTarget(locator: Locator) {
  const bounds = await box(locator);
  expect(bounds.width).toBeGreaterThanOrEqual(48);
  expect(bounds.height).toBeGreaterThanOrEqual(48);
  return bounds;
}

async function slots(page: Page) {
  return {
    back: await box(page.getByTestId("frame-back-slot")),
    primary: await box(page.getByTestId("frame-primary-slot")),
    secondary: await box(page.getByTestId("frame-secondary-slot")),
  };
}

async function contained(page: Page, viewport: { width: number; height: number }) {
  const documentBounds = await page.evaluate(() => ({
    width: document.documentElement.scrollWidth,
    height: document.documentElement.scrollHeight,
    x: window.scrollX,
    y: window.scrollY,
  }));
  expect(documentBounds.width).toBeLessThanOrEqual(viewport.width + 1);
  expect(documentBounds.height).toBeLessThanOrEqual(viewport.height + 1);
  expect(documentBounds.x).toBe(0);
  expect(documentBounds.y).toBe(0);
}

for (const locale of ["he", "en"] as const) {
  for (const viewport of [{ width: 320, height: 568 }, { width: 1280, height: 720 }]) {
    const name = `${locale} ${viewport.width}x${viewport.height}`;
    const url = (query = "") => `/tests/uniform-actions-coverage.fixture.html?locale=${locale}&${query}`;

    test(`${name} reserves empty actions and Back without inert controls`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto(url("actions=2"));
      const baseline = await slots(page);
      sameBounds(await touchTarget(page.getByTestId("primary")), baseline.primary);
      sameBounds(await touchTarget(page.getByTestId("secondary")), baseline.secondary);
      sameBounds(await touchTarget(page.getByTestId("back")), baseline.back);
      if (viewport.width === 320) {
        expect(baseline.secondary.y + baseline.secondary.height).toBeLessThanOrEqual(baseline.primary.y);
      } else {
        expect(Math.abs(baseline.primary.y - baseline.secondary.y)).toBeLessThanOrEqual(1);
        expect(locale === "he" ? baseline.primary.x < baseline.secondary.x
          : baseline.primary.x > baseline.secondary.x).toBe(true);
      }
      for (const count of [1, 0]) {
        await page.goto(url(`actions=${count}&back=absent`));
        const current = await slots(page);
        sameBounds(current.primary, baseline.primary);
        sameBounds(current.secondary, baseline.secondary);
        sameBounds(current.back, baseline.back);
        await expect(page.getByRole("button")).toHaveCount(count);
        for (const slot of ["frame-back-slot", "frame-secondary-slot"]) {
          await expect(page.getByTestId(slot).locator("[tabindex],button,a,input")).toHaveCount(0);
        }
        await contained(page, viewport);
      }
    });

    test(`${name} keeps actions fixed across content widths and interaction states`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto(url());
      const baseline = await slots(page);
      const primary = page.getByTestId("primary");
      await primary.hover();
      sameBounds(await box(primary), baseline.primary);
      await primary.focus();
      await expect(primary).toBeFocused();
      sameBounds(await box(primary), baseline.primary);
      for (const state of ["enabled", "pending", "disabled"]) {
        await page.goto(url(`width=wide&state=${state}`));
        const current = await slots(page);
        sameBounds(current.back, baseline.back);
        sameBounds(current.primary, baseline.primary);
        sameBounds(current.secondary, baseline.secondary);
        if (state !== "enabled") await expect(primary).toBeDisabled();
        if (state === "pending") await expect(primary).toHaveAttribute("aria-busy", "true");
        await contained(page, viewport);
      }
      const guidance = page.getByRole("region", { name: "Long guidance", exact: true });
      const beforeScroll = await box(primary);
      const vertical = await guidance.evaluate((element) => {
        element.scrollTop = element.scrollHeight;
        return { offset: element.scrollTop, client: element.clientHeight, scroll: element.scrollHeight };
      });
      expect(vertical.scroll).toBeGreaterThan(vertical.client);
      expect(vertical.offset).toBeGreaterThan(0);
      const horizontal = await page.getByRole("region", { name: "Wide details", exact: true }).evaluate((element) => {
        element.scrollLeft = document.documentElement.dir === "rtl" ? -100 : 100;
        return { offset: element.scrollLeft, client: element.clientWidth, scroll: element.scrollWidth };
      });
      expect(horizontal.scroll).toBeGreaterThan(horizontal.client);
      expect(Math.abs(horizontal.offset)).toBeGreaterThan(0);
      sameBounds(await box(primary), beforeScroll);
      await contained(page, viewport);
    });

    test(`${name} fits long labels at enlarged text without moving slots`, async ({ page }) => {
      await page.setViewportSize(viewport);
      for (const scale of [100, 200]) {
        await page.goto(url(`scale=${scale}&actions=1`));
        const baseline = await slots(page);
        await page.goto(url(`scale=${scale}&actions=2&labels=long&width=wide`));
        const current = await slots(page);
        sameBounds(current.primary, baseline.primary);
        sameBounds(current.secondary, baseline.secondary);
        sameBounds(current.back, baseline.back);
        for (const id of ["primary", "secondary"]) {
          const action = page.getByTestId(id);
          const bounds = await touchTarget(action);
          const label = await box(action.locator("span"));
          expect(label.x).toBeGreaterThanOrEqual(bounds.x);
          expect(label.y).toBeGreaterThanOrEqual(bounds.y);
          expect(label.x + label.width).toBeLessThanOrEqual(bounds.x + bounds.width);
          expect(label.y + label.height).toBeLessThanOrEqual(bounds.y + bounds.height);
          const overflow = await action.evaluate((element) => ({
            width: element.scrollWidth - element.clientWidth,
            height: element.scrollHeight - element.clientHeight,
          }));
          expect(overflow.width).toBeLessThanOrEqual(1);
          expect(overflow.height).toBeLessThanOrEqual(1);
        }
        await contained(page, viewport);
      }
    });

    test(`${name} shares Close dimensions and inline-end placement across overlay headers`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto(url());
      const back = await touchTarget(page.getByTestId("back"));
      await page.goto(url("overlay=utilities"));
      const first = await touchTarget(page.getByTestId("close"));
      expect(Math.abs(first.width - back.width)).toBeLessThanOrEqual(1);
      expect(Math.abs(first.height - back.height)).toBeLessThanOrEqual(1);
      const title = await box(page.getByRole("heading"));
      expect(locale === "he" ? first.x < title.x : first.x > title.x).toBe(true);
      await page.goto(url("overlay=gate"));
      sameBounds(await touchTarget(page.getByTestId("close")), first);
    });
  }
}

for (const locale of ["he", "en"] as const) {
  for (const viewport of [{ width: 320, height: 568 }, { width: 1280, height: 720 }]) {
    test(`${locale} ${viewport.width} actual completion and recovery use the shared slots`, async ({ page }) => {
      await page.setViewportSize(viewport);
      const url = `/tests/uniform-actions-coverage.fixture.html?locale=${locale}`;
      await page.goto(url);
      const baseline = await slots(page);
      for (const screen of ["completion", "recovery"]) {
        await page.goto(`${url}&screen=${screen}`);
        await expect(page.getByTestId(`${screen === "completion" ? "completion-return" : "completion-recovery"}-screen`))
          .toBeVisible();
        const current = await slots(page);
        sameBounds(current.back, baseline.back);
        sameBounds(current.primary, baseline.primary);
        sameBounds(current.secondary, baseline.secondary);
        await touchTarget(page.getByTestId("frame-primary-slot").getByRole("button"));
        await contained(page, viewport);
      }
    });
  }
}
