import { test, expect } from '@playwright/test';

test('should load meters page and select a meter', async ({ page }) => {
  // Go to the app
  await page.goto('http://localhost:4200');

  // Wait for the toolbar to load
  await expect(page.locator('mat-toolbar span')).toContainText('EnergyCAP Meters');

  // Then wait for meters to load
  await page.waitForSelector('mat-nav-list', { timeout: 10000 });

  // Then check if we have some meters in the list
  const meterItems = page.locator('mat-list-item');
  await expect(meterItems.first()).toBeVisible();

  // Then click on the first meter
  await meterItems.first().click();

  // Then Wait for the details to show up its the form here
  await page.waitForSelector('form', { timeout: 5000 });

  // Then check if form is visible
  await expect(page.locator('form')).toBeVisible();

  // Last check that we have the meter info field
  await expect(page.locator('input[formControlName="meterInfo"]')).toBeVisible();

  console.log("Passed!");
});
