import { expect, test } from '@playwright/test';

test('la pagina si apre senza scorrimento orizzontale e con le immagini caricate', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Nicolò Megha');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  const broken = await page.$$eval('img', (imgs) =>
    imgs.filter((i) => { i.loading = 'eager'; return i.complete && i.naturalWidth === 0; }).map((i) => i.src));
  expect(broken).toEqual([]);
});

test('il menu porta alle sezioni e il CV è raggiungibile', async ({ page, request }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Contatti' }).click();
  await expect(page.locator('#contatti')).toBeInViewport();
  const cv = await page.getByRole('link', { name: 'Scarica il CV' }).getAttribute('href');
  const res = await request.get(cv!);
  expect(res.status()).toBe(200);
  expect(res.headers()['content-type']).toContain('pdf');
});
