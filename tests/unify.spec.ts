import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('./');
  await expect(page).toHaveURL(/\/UnifikatorTS\/$/);
});

for (const metric of ['token_set_ratio', 'levenshtein', 'jaro_winkler']) {
  test(`unifies values with ${metric} from the Pages subdirectory`, async ({ page }) => {
    await page.locator('#valuesInput').fill('Acme\nAcmee\nBanana');
    await page.locator('#distanceMetric').selectOption(metric);
    await page.getByRole('button', { name: 'Unify' }).click();

    await expect(page.locator('#resultOutput')).toHaveValue('Acme\nAcme\nBanana');
    await expect(page.getByRole('status')).toHaveText('Processed 3 rows. Changed 1.');
  });
}

test('preserves blank rows and values that preprocess to an empty string', async ({ page }) => {
  await page.locator('#valuesInput').fill('ACME\n---\n\n...\nAcme\n');
  await page.getByRole('button', { name: 'Unify' }).click();
  await expect(page.locator('#resultOutput')).toHaveValue('ACME\n---\n\n...\nACME\n');

  const unchangedValues = '---\n\n...';
  await page.locator('#valuesInput').fill(unchangedValues);
  await page.getByRole('button', { name: 'Unify' }).click();
  await expect(page.locator('#resultOutput')).toHaveValue(unchangedValues);
  await expect(page.getByRole('status')).toHaveText('Processed 3 rows. Changed 0.');
});

test('rejects invalid settings and clears the previous result', async ({ page }) => {
  const threshold = page.locator('#distanceThreshold');
  const clusterSize = page.locator('#minClusterSize');
  const unify = page.getByRole('button', { name: 'Unify' });
  const result = page.locator('#resultOutput');
  const error = page.getByRole('alert');

  await page.locator('#valuesInput').fill('Acme\nAcmee');
  await unify.click();
  await expect(result).toHaveValue('Acme\nAcme');

  for (const invalidThreshold of ['', '-0.1', '1.1']) {
    await threshold.fill(invalidThreshold);
    await unify.click();
    await expect(error).toHaveText('Enter a distance threshold between 0 and 1.');
    await expect(result).toHaveValue('');
    await expect(page.getByRole('status')).toBeEmpty();
  }

  await threshold.fill('0');
  await clusterSize.fill('1.5');
  await unify.click();
  await expect(error).toHaveText('Enter a whole number of at least 1 for minimum cluster size.');

  await clusterSize.fill('1');
  await unify.click();
  await expect(error).toBeHidden();
  await expect(result).toHaveValue('Acme\nAcmee');
  await expect(page.getByRole('status')).toHaveText('Processed 2 rows. Changed 0.');
});

test('asks for input when there are no values', async ({ page }) => {
  await page.getByRole('button', { name: 'Unify' }).click();
  await expect(page.getByRole('alert')).toHaveText('Enter at least one value to unify.');
});
