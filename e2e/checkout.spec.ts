import { expect, test } from '@playwright/test';

test('add to cart → checkout → place order', async ({ page }) => {
  await page.goto('/p/abb-s201-c16');
  await page.getByRole('button', { name: /Add to cart: ABB S200 MCB/ }).click();

  const drawer = page.getByRole('dialog', { name: 'Added to cart' });
  await expect(drawer).toBeVisible();
  await expect(drawer).toContainText('1 line');
  await drawer.getByRole('link', { name: 'View cart & checkout' }).click();

  await expect(page).toHaveURL(/\/cart/);
  await expect(page.getByText('S201-C16').first()).toBeVisible();

  // Submitting empty shows errors
  await page.getByRole('button', { name: 'Place order' }).click();
  await expect(page.getByText('Enter your company name')).toBeVisible();

  await page.getByLabel('Company', { exact: true }).fill('Test Panels Pty Ltd');
  await page.getByLabel('Contact name', { exact: true }).fill('Sam Tester');
  await page.getByLabel('Email', { exact: true }).fill('sam@example.com');
  await page.getByLabel('Phone', { exact: true }).fill('0400000000');
  await page.getByLabel('PO number', { exact: true }).fill('PO-1234');
  await page.getByText('Pick up from our warehouse').click();

  // $18.90 + 10% GST = $20.79
  await expect(page.getByText('$20.79')).toBeVisible();
  await page.getByRole('button', { name: 'Place order' }).click();
  await expect(page.getByText(/Order NV\d+ is in/)).toBeVisible();
  await expect(page.getByLabel(/Cart, 0 lines/)).toBeVisible();
});
