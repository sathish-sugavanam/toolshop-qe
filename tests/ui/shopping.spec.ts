import { test, expect, KNOWN_BUG } from '../../src/fixtures/ui';

test.describe('Catalog (user-facing)', () => {
  test('Verify searching for "hammer" shows only hammer products', async ({ home }) => {
    await home.open();
    await home.search('hammer');
    await expect(home.productNames.first()).toContainText(/hammer/i);
    for (const name of await home.productNames.allInnerTexts()) expect(name).toMatch(/hammer/i);
  });

  test('Verify the search result count message matches the number of products the API returns', async ({ home, request }) => {
    const apiTotal = (await (await request.get('/api/products/search?q=hammer')).json()).total as number;
    await home.open();
    await home.search('hammer');
    await expect(home.resultCount).toContainText(`${apiTotal}`);
    await expect(home.resultCount).toContainText(/hammer/i);
  });

  test('[BUG-055] Verify sorting by price low to high orders the products by ascending price', KNOWN_BUG, async ({ home }) => {
    await home.open();
    await home.sortBy('Price (Low - High)');
    await expect.poll(async () => {
      const p = await home.prices();
      return p.length > 1 && p.every((v, i) => i === 0 || v >= p[i - 1]);
    }).toBe(true);
  });

  test('[BUG-055] Verify sorting by name A to Z orders the products alphabetically', KNOWN_BUG, async ({ home }) => {
    await home.open();
    await home.sortBy('Name (A - Z)');
    await expect.poll(async () => {
      const n = (await home.productNames.allInnerTexts()).map((s) => s.trim());
      return JSON.stringify(n) === JSON.stringify([...n].sort());
    }).toBe(true);
  });

  test('[BUG-058] Verify the Chainsaws category opens a product list instead of a 404 page', KNOWN_BUG, async ({ home, nav, page }) => {
    await home.open();
    await nav.link('nav-categories').click();
    await nav.link('nav-special-tools').click();
    await expect(page.getByText('404 Error')).toHaveCount(0);
  });

  test('[BUG-057] Verify the Home link in the main menu leads to the home page', KNOWN_BUG, async ({ product, nav, page, shopProduct }) => {
    await product.open(shopProduct.id);
    await nav.link('nav-home').click();
    await expect(page).not.toHaveURL(/contact/);
  });
});

test.describe('Cart (user-facing)', () => {
  test('[BUG-048] Verify adding a product to the cart shows no error message', KNOWN_BUG, async ({ product, toasts, shopProduct }) => {
    await product.open(shopProduct.id);
    await product.addToCart();
    expect(await toasts.firstText()).not.toMatch(/something went wrong|oeps|upps/i);
  });

  test('[BUG-047] Verify the plus button increases the quantity to 2', KNOWN_BUG, async ({ product, shopProduct }) => {
    await product.open(shopProduct.id);
    await product.increase();
    await expect(product.quantity).toHaveValue('2');
  });

  test('[BUG-049] Verify the cart line price equals unit price x quantity', KNOWN_BUG, async ({ product, checkout, shopProduct }) => {
    await product.open(shopProduct.id);
    await product.setQuantity(2);
    await product.addToCart();
    await checkout.open();
    await expect(checkout.linePrice).toHaveText(`$${(shopProduct.price * 2).toFixed(2)}`);
  });

  test('Verify the cart total equals unit price x quantity', async ({ product, checkout, shopProduct }) => {
    await product.open(shopProduct.id);
    await product.setQuantity(2);
    await product.addToCart();
    await checkout.open();
    await expect(checkout.cartTotal).toHaveText(`$${(shopProduct.price * 2).toFixed(2)}`);
  });

  test('[BUG-054] Verify more than 10 pieces of a product can be added to the cart', KNOWN_BUG, async ({ product, checkout, shopProduct }) => {
    await product.open(shopProduct.id);
    await product.setQuantity(11);
    await product.addToCart();
    await checkout.open();
    await expect(checkout.lineQuantity).toHaveValue('11');
  });
});

test.describe('Checkout details (user-facing)', () => {
  test('[BUG-051] Verify the address step prefills the postcode from the customer profile, not "missing value"', KNOWN_BUG, async ({
    loggedIn, product, checkout, shopProduct,
  }) => {
    await product.open(shopProduct.id);
    await product.addToCart();
    await checkout.open();
    await checkout.proceed(1);
    await checkout.proceed(2);
    await expect(checkout.field('postcode')).toHaveValue(loggedIn.user.postcode);
  });

  test('[BUG-052] Verify the payment list only offers real payment methods', KNOWN_BUG, async ({ loggedIn, product, checkout, shopProduct }) => {
    void loggedIn;
    await product.open(shopProduct.id);
    await product.addToCart();
    await checkout.open();
    await checkout.proceed(1);
    await checkout.proceed(2);
    await checkout.field('postcode').fill('1010');
    await checkout.proceed(3);
    expect((await checkout.paymentOptions()).join(' | ')).not.toMatch(/error|missing/i);
  });
});
