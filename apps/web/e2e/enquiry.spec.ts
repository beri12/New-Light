import { expect, test } from '@playwright/test';

test('a tour enquiry is validated, stored and confirmed in the visitor’s language', async ({ page }) => {
  await page.goto('/es/tours/simien-mountains-trek');
  await page.waitForLoadState('networkidle'); // the form validates once hydrated
  const form = page.locator('form:has([name="tourSlug"])');
  await form.scrollIntoViewIfNeeded();

  await form.getByRole('button', { name: /enviar/i }).click();
  await expect(form.locator('[aria-invalid="true"]').first()).toBeVisible();
  await expect(form.getByText('Este campo es obligatorio').first()).toBeVisible();

  const date = new Date(Date.now() + 60 * 86_400_000).toISOString().slice(0, 10);
  await form.locator('[name="fullName"]').fill('Prueba Automática');
  await form.locator('[name="email"]').fill('e2e@example.com');
  await form.locator('[name="phone"]').fill('+34 600 000 000');
  await form.locator('[name="country"]').fill('España');
  await form.locator('[name="travelDate"]').fill(date);
  await form.locator('[name="consent"]').check();
  await form.getByRole('button', { name: /enviar/i }).click();

  await expect(page.getByText('Gracias, hemos recibido tu consulta')).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText(/SV-[A-Z0-9]{6}/).first()).toBeVisible();
});
