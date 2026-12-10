import { expect, test } from '@playwright/test';

test.describe('viaggio 3D', () => {
  test('carica, mostra il nome e nessun errore', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto('/');
    await expect(page.locator('.journey .stage canvas')).toBeVisible();
    await expect(page.getByRole('status')).toHaveCount(0, { timeout: 60_000 });
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Megha');
    expect(errors).toEqual([]);
  });

  test('la barra in basso porta ai contatti e segna la sezione attiva', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('status')).toHaveCount(0, { timeout: 60_000 });
    const nav = page.getByRole('navigation', { name: 'Sezioni' });
    await nav.getByRole('link', { name: 'Contatti' }).click();
    await expect(page.locator('#contatti')).toBeInViewport();
    await expect(page.getByRole('link', { name: 'nico030702@gmail.com' })).toBeVisible();
    await expect(nav.getByRole('link', { name: 'Contatti' })).toHaveAttribute('aria-current', 'true');
  });

  test('il menu si apre e si chiude con Esc', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('status')).toHaveCount(0, { timeout: 60_000 });
    await page.getByRole('button', { name: 'Apri il menu' }).click();
    await expect(page.getByRole('dialog', { name: 'Menu' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });

  test('nessuno scorrimento orizzontale', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('status')).toHaveCount(0, { timeout: 60_000 });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
});

test.describe('scrivania 3D', () => {
  test('si apre con la scena, la presentazione e nessun errore', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto('/?versione=scrivania');
    await expect(page.locator('.world canvas')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Nicolò Megha');
    await expect(page.getByRole('status')).toHaveCount(0, { timeout: 20_000 });
    expect(errors).toEqual([]);
  });

  test('un oggetto apre il suo pannello, Esc torna alla scrivania', async ({ page }) => {
    await page.goto('/?versione=scrivania');
    await page.getByRole('navigation', { name: 'Oggetti della scrivania' }).getByRole('button', { name: 'Contatti' }).click();
    await expect(page).toHaveURL(/#contatti$/);
    const panel = page.getByRole('complementary');
    await expect(panel.getByRole('link', { name: 'nico030702@gmail.com' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(panel).toHaveCount(0);
  });

  test('un link diretto apre subito la sezione', async ({ page }) => {
    await page.goto('/?versione=scrivania#competenze');
    await expect(page.getByRole('complementary').getByRole('heading', { level: 2, name: 'Competenze' })).toBeVisible();
  });
});

test.describe('versione testo', () => {
  test('si apre senza scorrimento orizzontale e con le immagini caricate', async ({ page }) => {
    await page.goto('/?versione=testo');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Nicolò Megha');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    const broken = await page.$$eval('img', (imgs) =>
      imgs.filter((i) => { i.loading = 'eager'; return i.complete && i.naturalWidth === 0; }).map((i) => i.src));
    expect(broken).toEqual([]);
  });

  test('il menu porta alle sezioni e il CV è raggiungibile', async ({ page, request }) => {
    await page.goto('/?versione=testo');
    await page.getByRole('link', { name: 'Contatti' }).click();
    await expect(page.locator('#contatti')).toBeInViewport();
    const cv = await page.getByRole('link', { name: 'Scarica il CV' }).getAttribute('href');
    const res = await request.get(cv!);
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toContain('pdf');
  });
});
