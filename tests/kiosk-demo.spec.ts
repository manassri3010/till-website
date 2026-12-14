import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/**
 * Interactive kiosk demo on Home: a full sample order, accessibility at
 * each screen, and proof that nothing leaves the browser. Screenshots of every screen land
 * in test-results/screens/ for review.
 */

const axeTags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function checkScreen(page: Page, name: string, project: string) {
  const results = await new AxeBuilder({ page }).include('#try-it').withTags(axeTags).analyze();
  await page.locator('#try-it').screenshot({
    path: `test-results/screens/kiosk-${name}-${project}.png`,
  });
  expect(results.violations.map((v) => `${name}: ${v.id} (${v.nodes.length})`)).toEqual([]);
}

test('kiosk demo: a sample order from start to finish, sending nothing', async ({
  page,
}, testInfo) => {
  await page.addInitScript(() =>
    localStorage.setItem(
      'till-consent-v1',
      JSON.stringify({ analytics: false, advertising: false, updated: 'test' }),
    ),
  );
  await page.emulateMedia({ reducedMotion: 'reduce' });

  const outgoing: string[] = [];
  page.on('request', (req) => {
    const url = new URL(req.url());
    if (req.method() !== 'GET' || url.hostname !== 'localhost') outgoing.push(req.url());
  });

  await page.goto('/');
  const demo = page.locator('#try-it');
  const kiosk = demo.locator('[data-kiosk]');
  await demo.scrollIntoViewIfNeeded();
  const project = testInfo.project.name;

  // 1. Welcome
  await expect(kiosk.getByRole('heading', { name: 'Order here' })).toBeVisible();
  await checkScreen(page, '1-welcome', project);

  await expect(kiosk.locator('[data-kiosk-hint]')).toBeVisible();

  // 2. Menu (the "Tap to try" hint goes once the kiosk is used)
  await kiosk.getByRole('button', { name: 'Tap to start' }).click();
  await expect(kiosk.locator('[data-kiosk-hint]')).toBeHidden();
  await expect(kiosk.getByRole('heading', { name: 'Menu' })).toBeFocused();
  await expect(demo.locator('[aria-current="step"]')).toHaveText(/Choose/);
  await checkScreen(page, '2-menu', project);

  // 3. Item options: a burger as a meal with extra cheese, two of them
  await kiosk.getByRole('button', { name: /Classic burger/ }).click();
  const form = kiosk.locator('[data-kiosk-form="classic-burger"]');
  await expect(form.getByRole('heading', { name: 'Classic burger' })).toBeFocused();
  await form.getByText('With fries').click();
  await form.getByText('Extra cheese').click();
  await form.getByRole('button', { name: 'One more' }).click();
  await expect(form.getByRole('button', { name: /Add/ })).toHaveText('Add · $33.00');
  await checkScreen(page, '3-item', project);
  await form.getByRole('button', { name: /Add/ }).click();

  // Back on the menu with a running total; add a drink too
  await expect(kiosk.locator('[data-kiosk-summary]')).toHaveText('2 items · $33.00');
  await kiosk.getByRole('button', { name: 'Drinks' }).click();
  await kiosk.getByRole('button', { name: /Latte/ }).click();
  await kiosk.locator('[data-kiosk-form="latte"]').getByRole('button', { name: /Add/ }).click();
  await expect(kiosk.locator('[data-kiosk-summary]')).toHaveText('3 items · $37.50');

  // 4. Your order: remove one burger
  await kiosk.getByRole('button', { name: 'View order' }).click();
  await expect(kiosk.getByRole('heading', { name: 'Your order' })).toBeFocused();
  await kiosk.getByRole('button', { name: 'One fewer Classic burger' }).click();
  await expect(kiosk.locator('[data-kiosk-subtotal]')).toHaveText('$21.00');
  await checkScreen(page, '4-order', project);

  // 5. Tip: 20% of $21.00 is $4.20
  await kiosk.getByRole('button', { name: 'Continue', exact: true }).click();
  await expect(kiosk.getByRole('heading', { name: 'Add a tip?' })).toBeFocused();
  await kiosk.getByRole('button', { name: /20%/ }).click();
  await expect(kiosk.locator('[data-kiosk-grand-total]')).toHaveText('Total $25.20');
  await checkScreen(page, '5-tip', project);

  // 6. Pay
  await kiosk.getByRole('button', { name: 'Continue to pay' }).click();
  await expect(kiosk.locator('[data-kiosk-pay-total]')).toHaveText('$25.20');
  await checkScreen(page, '6-pay', project);
  await kiosk.getByRole('button', { name: 'Tap here to pay (demo)' }).click();

  // 7. Confirmed, with the nudge beside it
  await expect(kiosk.getByRole('heading', { name: /Order #\d{3}/ })).toBeFocused();
  await expect(demo.getByRole('link', { name: 'Get started' })).toBeVisible();
  await checkScreen(page, '7-done', project);

  // Start again empties the order
  await kiosk.getByRole('button', { name: 'Start again' }).click();
  await expect(kiosk.getByRole('heading', { name: 'Order here' })).toBeFocused();
  await expect(kiosk.locator('[data-kiosk-summary]')).toHaveText('Your order is empty');

  expect(outgoing).toEqual([]);
});
