import { test, expect } from '@playwright/test';
import { mockApi } from './fixtures';

test('manual queue selection emits one GA4 event per actual change; reload and refresh do not', async ({ page }) => {
  await mockApi(page);
  // Keep the real inline gtag stub and dataLayer, but don't send test telemetry.
  await page.route('https://www.googletagmanager.com/gtag/js**', route =>
    route.fulfill({ contentType: 'application/javascript', body: '' }));
  await page.route('https://**.google-analytics.com/**', route => route.abort());
  const selections = () => page.evaluate(() => {
    const layer = (window as unknown as {dataLayer: ArrayLike<unknown>[]}).dataLayer;
    return layer.map(item => Array.from(item)).filter(entry => entry[0] === 'event' && entry[1] === 'queue_selected');
  });

  await page.goto('/index.html');
  await expect(page.locator('#queueSelect')).toHaveValue('1.1');
  expect(await selections()).toEqual([]);
  await page.locator('#queueSelect').selectOption('4.1');
  await expect(page).toHaveTitle('Графік 4.1 — 24 години');
  expect(await selections()).toEqual([['event', 'queue_selected', { queue: '4.1', previous_queue: '1.1' }]]);
  await page.locator('#refreshBtn').click();
  expect(await selections()).toHaveLength(1);
  await page.reload();
  await expect(page.locator('#queueSelect')).toHaveValue('4.1');
  expect(await selections()).toEqual([]);
  await page.locator('#queueSelect').selectOption('1.1');
  expect(await selections()).toEqual([['event', 'queue_selected', { queue: '1.1', previous_queue: '4.1' }]]);
});
