import { readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/** Every built HTML page in dist/, as a URL path. */
function builtPaths(dir = 'dist'): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return builtPaths(full);
    if (dir === 'dist' && name === '404.html') return ['/404.html'];
    if (name !== 'index.html') return [];
    const rel = relative('dist', dir).split(sep).join('/');
    return [rel ? `/${rel}/` : '/'];
  });
}

for (const path of builtPaths()) {
  test(`${path} has no WCAG 2.2 AA violations`, async ({ page }, testInfo) => {
    // Pre-set consent so the banner does not cover content in screenshots; the banner
    // itself is covered by a separate test below.
    await page.addInitScript(() =>
      localStorage.setItem(
        'till-consent-v1',
        JSON.stringify({ analytics: false, advertising: false, updated: 'test' }),
      ),
    );
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(path);

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();

    const slug =
      path === '/' ? 'home' : path.replaceAll('/', '_').replace(/^_|_$/g, '').replace('.html', '');
    await page.screenshot({
      path: `test-results/screens/${slug}-${testInfo.project.name}.png`,
      fullPage: true,
    });

    expect(results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length})`)).toEqual([]);
  });
}

test('cookie banner is accessible and keeps tracking off by default', async ({ page }) => {
  const [first] = builtPaths();
  await page.goto(first);
  const banner = page.locator('[data-cookie-banner]');
  await expect(banner).toBeVisible();

  const results = await new AxeBuilder({ page }).include('[data-cookie-banner]').analyze();
  expect(results.violations).toEqual([]);

  const consent = await page.evaluate(
    () => (window as unknown as { tillConsent: unknown }).tillConsent,
  );
  expect(consent).toMatchObject({ analytics: false, advertising: false });

  await page.getByRole('button', { name: 'Reject non-essential' }).click();
  await expect(banner).toBeHidden();
});

test('overlay menu opens and closes on Escape', async ({ page }) => {
  const [first] = builtPaths();
  await page.goto(first);
  const menuButton = page.locator('[data-menu-open]');
  await menuButton.click();
  await expect(page.locator('#site-menu')).toBeVisible();
  await expect(menuButton).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(page.locator('#site-menu')).toBeHidden();
  await expect(menuButton).toHaveAttribute('aria-expanded', 'false');
});

test('form errors are announced, summarised and accessible', async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      'till-consent-v1',
      JSON.stringify({ analytics: false, advertising: false, updated: 'test' }),
    ),
  );
  await page.goto('/dev/components/');
  await page.getByRole('button', { name: 'Send' }).click();

  const summary = page.locator('#demo-form [data-error-summary]');
  await expect(summary).toBeVisible();
  await expect(summary).toBeFocused();
  await expect(page.locator('#demo-email')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#demo-form-consent')).not.toBeChecked();

  const results = await new AxeBuilder({ page }).include('#demo-form').analyze();
  expect(results.violations).toEqual([]);
  // Nothing was submitted: still on the same page.
  await expect(page).toHaveURL(/\/dev\/components\/$/);
});
