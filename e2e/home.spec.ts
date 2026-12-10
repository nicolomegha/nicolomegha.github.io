import { expect, test } from '@playwright/test';

test.describe('viaggio 3D', () => {
  test('carica, mostra il nome e nessun errore', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto('/');
    await expect(page.locator('.journey .stage canvas')).toBeVisible();
    await expect(page.locator('.journey.ready')).toHaveCount(1, { timeout: 60_000 });
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Megha');
    expect(errors).toEqual([]);
  });

  test('la barra in basso porta ai contatti e segna la sezione attiva', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.journey.ready')).toHaveCount(1, { timeout: 60_000 });
    const nav = page.getByRole('navigation', { name: 'Sezioni' });
    await nav.getByRole('link', { name: 'Contatti' }).click();
    await expect(page.locator('#contatti')).toBeInViewport();
    await expect(page.getByRole('link', { name: 'nico030702@gmail.com' })).toBeVisible();
    await expect(nav.getByRole('link', { name: 'Contatti' })).toHaveAttribute('aria-current', 'true');
  });

  test('il menu si apre e si chiude con Esc', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.journey.ready')).toHaveCount(1, { timeout: 60_000 });
    await page.getByRole('button', { name: 'Apri il menu' }).click();
    await expect(page.getByRole('dialog', { name: 'Menu' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });

  test('nessuno scorrimento orizzontale', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.journey.ready')).toHaveCount(1, { timeout: 60_000 });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
});

test.describe('parti interattive', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.journey.ready')).toHaveCount(1, { timeout: 60_000 });
  });

  test('la richiesta dal browser al database parte e avanza', async ({ page }) => {
    await page.getByRole('button', { name: 'Cerca un prodotto' }).click();
    await expect(page.locator('.flow-now')).toContainText('/8');
    await expect(page.locator('.flow-now')).toContainText('8/8', { timeout: 25_000 });
  });

  test("un'area dello stack si apre e mostra tecnologie e dettagli", async ({ page }) => {
    const backend = page.locator('.areas button', { hasText: 'Backend' });
    await backend.click();
    await expect(backend).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#area-detail').getByText('Spring Boot', { exact: true })).toBeVisible();
    await backend.click();
    await expect(backend).toHaveAttribute('aria-expanded', 'false');
  });

  test('come lavoro e deploy: scegliere una voce porta alla sua carta', async ({ page }) => {
    const metodo = page.locator('#metodo');
    await metodo.getByRole('button', { name: /^Sicurezza:/ }).click();
    await expect(metodo.getByRole('button', { name: /^Sicurezza:/ })).toHaveAttribute('aria-current', 'step', { timeout: 10_000 });
    await expect(metodo.locator('.show-detail')).toContainText('refresh token');
    const rilasci = page.locator('#rilasci');
    await rilasci.getByRole('button', { name: /Siti WordPress/ }).click();
    await expect(rilasci.locator('.show-detail')).toContainText('ANIEF Puglia', { timeout: 10_000 });
    await expect(rilasci.getByRole('link', { name: /aniefpuglia.it/ })).toBeVisible();
    await rilasci.getByRole('button', { name: /Knowledge Graph/ }).click();
    await expect(rilasci.locator('.show-detail')).toContainText('Obsidian', { timeout: 10_000 });
  });

  test('la linea del tempo mostra l\'esperienza scelta', async ({ page }) => {
    await page.locator('.tl-rows button', { hasText: 'Shopify' }).click();
    await expect(page.locator('.tl-card h3')).toHaveText('Shopify Developer');
    await page.getByRole('button', { name: 'Esperienza successiva' }).click();
    await expect(page.locator('.tl-card h3')).not.toHaveText('Shopify Developer');
  });
});
