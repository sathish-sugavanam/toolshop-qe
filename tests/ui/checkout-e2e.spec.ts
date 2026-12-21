import { test, expect } from '../../src/fixtures/ui';

test.describe('E2E: guest to paid order', () => {
  test('Verify a guest can add a product, log in during checkout, pay by credit card and then see the order in My Invoices', async ({
    page, customer, product, checkout, account, shopProduct,
  }) => {
    await test.step('Guest adds a product to the cart', async () => {
      await product.open(shopProduct.id);
      await product.addToCart();
      await checkout.open();
      await expect(checkout.lineQuantity).toHaveValue('1');
    });

    await test.step('Proceed to checkout shows the login step (US3411 UC1)', async () => {
      await checkout.proceed(1);
      await expect(page.locator('[data-test="login-submit"]')).toBeVisible();
    });

    await test.step('Log in and reach the address step', async () => {
      await page.locator('[data-test="email"]').fill(customer.user.email);
      await page.locator('[data-test="password"]').fill(customer.user.password);
      await page.locator('[data-test="login-submit"]').click();
      await checkout.proceed(2);
      await expect(checkout.field('address')).toHaveValue(customer.user.address);
    });

    await test.step('Complete address and pay by credit card', async () => {
      await checkout.field('postcode').fill(customer.user.postcode);
      await checkout.proceed(3);
      await checkout.payWith('Credit Card');
      await checkout.confirm();
      await expect(checkout.success).toBeVisible();
    });

    await test.step('The new order is listed in My Invoices', async () => {
      await account.openInvoices();
      await expect(account.invoiceRows).toHaveCount(1);
    });
  });

  test('Verify a logged-in customer goes straight to the address step when proceeding to checkout (US3411 UC2)', async ({
    loggedIn, product, checkout, shopProduct, page,
  }) => {
    void loggedIn;
    await product.open(shopProduct.id);
    await product.addToCart();
    await checkout.open();
    await checkout.proceed(1);
    // Logged in: no login form, the wizard moves on to the next step.
    await expect(page.locator('[data-test="login-submit"]')).toHaveCount(0);
    await expect(page.locator('[data-test="proceed-2"]')).toBeVisible();
  });
});
