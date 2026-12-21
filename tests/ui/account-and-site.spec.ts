import { test, expect, KNOWN_BUG } from '../../src/fixtures/ui';

test.describe('Login (user-facing)', () => {
  test('Verify a customer can log in and lands on My account', async ({ customer, loginPage, page }) => {
    await loginPage.open();
    await loginPage.login(customer.user.email, customer.user.password);
    await expect(page).toHaveURL(/#\/account/);
  });

  test('Verify a wrong password keeps the user on the login screen with an error', async ({ customer, loginPage, page }) => {
    await loginPage.open();
    await loginPage.login(customer.user.email, 'wrong-password');
    await expect(page).toHaveURL(/auth\/login/);
    await expect(loginPage.error).toBeVisible();
  });
});

test.describe('Profile and header (user-facing)', () => {
  test('[BUG-044] Verify the header shows the logged-in user\'s name', KNOWN_BUG, async ({ loggedIn, nav }) => {
    await expect(nav.userMenu).toContainText(`${loggedIn.user.first_name} ${loggedIn.user.last_name}`);
  });

  test('[BUG-045] Verify the profile shows first name and last name in the right fields', KNOWN_BUG, async ({ loggedIn, account }) => {
    await account.openProfile();
    await expect(account.profileField('first-name')).toHaveValue(loggedIn.user.first_name);
    await expect(account.profileField('last-name')).toHaveValue(loggedIn.user.last_name);
  });

  test('[BUG-046] Verify the profile shows the customer\'s real city', KNOWN_BUG, async ({ loggedIn, account }) => {
    await account.openProfile();
    await expect(account.profileField('city')).toHaveValue(loggedIn.user.city);
  });

  test('[BUG-050] Verify adding a product to favorites shows no error message', KNOWN_BUG, async ({ loggedIn, product, shopProduct, toasts }) => {
    void loggedIn;
    await product.open(shopProduct.id);
    await product.addToFavorites();
    expect(await toasts.firstText()).not.toMatch(/something went wrong|oeps|upps/i);
  });

  test('Verify a customer can add a product to favorites and sees it in My favorites', async ({ loggedIn, product, shopProduct, page }) => {
    void loggedIn;
    await product.open(shopProduct.id);
    await product.addToFavorites();
    await page.goto('/#/account/favorites');
    await expect(page.locator('[data-test="product-name"]', { hasText: shopProduct.name })).toBeVisible();
  });
});

test.describe('Site-wide text and contact', () => {
  test('[BUG-040] Verify the main menu link is spelled "Contact"', KNOWN_BUG, async ({ home, nav }) => {
    await home.open();
    await expect(nav.link('nav-contact')).toHaveText('Contact');
  });

  test('[BUG-041] Verify the sort control label reads "Sort"', KNOWN_BUG, async ({ home }) => {
    await home.open();
    await expect(home.sortLabel).toHaveText('Sort');
  });

  test('[BUG-042] Verify the search button reads "Search"', KNOWN_BUG, async ({ home }) => {
    await home.open();
    await expect(home.searchButton).toHaveText('Search');
  });

  test('[BUG-043] Verify no category menu item shows the text "UNDEFINED"', KNOWN_BUG, async ({ home, nav }) => {
    await home.open();
    expect((await nav.labels()).join(' | ')).not.toMatch(/undefined/i);
  });

  test('[BUG-059] Verify a guest can send a message through the contact form and sees a confirmation', KNOWN_BUG, async ({ contact }) => {
    await contact.open();
    await contact.send('Customer service', 'Hello, this is a message from the QE assessment, written to be over fifty characters.');
    await expect(contact.alert).toBeVisible();
  });

  test('[BUG-056] Verify the contact subject list only contains real subjects', KNOWN_BUG, async ({ contact }) => {
    await contact.open();
    expect((await contact.subjectOptions.allInnerTexts()).join(' | ')).not.toMatch(/error \d+/i);
  });
});
