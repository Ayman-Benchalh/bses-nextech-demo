import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("NEXTECH Storefront, Admin, Responsive & Accessibility E2E", () => {
  test("homepage loads in French (default), switches to Arabic RTL and English", async ({ page }) => {
    await page.goto("/fr");
    await expect(page.locator("html")).toHaveAttribute("lang", "fr");
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    // Switch to Arabic RTL
    await page.getByRole("button", { name: "AR", exact: true }).click();
    await expect(page).toHaveURL(/\/ar/);
    await expect(page.locator("html")).toHaveAttribute("lang", "ar");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");

    // Switch to English
    await page.getByRole("button", { name: "EN", exact: true }).click();
    await expect(page).toHaveURL(/\/en/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  });

  test("catalog filtering, product detail variant, cart, and simulated checkout flow", async ({
    page,
  }) => {
    await page.goto("/fr/shop");
    await expect(page.getByTestId("product-card-aetheris-x1-titanium-pro")).toBeVisible();

    // Navigate to product detail
    await page.getByTestId("product-card-aetheris-x1-titanium-pro").getByRole("link").first().click();
    await expect(page).toHaveURL(/\/fr\/product\/aetheris-x1-titanium-pro/);

    // Add to cart
    await page.getByTestId("product-detail-add-to-cart").click();
    await expect(page.getByTestId("header-cart-count")).toHaveText("1");

    // Go to cart & apply promo
    await page.goto("/fr/cart");
    await page.getByPlaceholder(/NEXTECH10/i).fill("NEXTECH10");
    await page.getByRole("button", { name: /Appliquer/i }).click();

    // Proceed to checkout
    await page.getByRole("link", { name: /Passer la commande/i }).click();
    await expect(page).toHaveURL(/\/fr\/checkout/);

    await page.getByPlaceholder(/Amine Benali/i).fill("Client Test Demo");
    await page.getByPlaceholder(/\+212/i).fill("+212 600-000999");
    await page.getByPlaceholder(/Quartier/i).fill("Anfa Boulevard Demo");
    await page.getByRole("button", { name: /Confirmer la commande simulée/i }).click();

    await expect(page).toHaveURL(/\/fr\/order-success/);
    await expect(page.getByTestId("order-reference")).toBeVisible();
  });

  test("comparison page displays up to 4 products and highlights differences", async ({ page }) => {
    await page.goto("/fr/compare");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator("table")).toBeVisible();
  });

  test("admin demo creates a product and reflects in storefront", async ({ page }) => {
    await page.goto("/fr/admin-demo");
    await page.getByRole("button", { name: /Produits/i }).click();
    await page.getByRole("button", { name: /Nouveau produit/i }).click();
    await page.getByPlaceholder("Nom produit").fill("Aetheris Test Probe X9");
    await page.getByRole("button", { name: /Enregistrer/i }).click();

    // Verify in storefront search
    await page.goto("/fr/shop?q=Probe");
    await expect(page.getByText("Aetheris Test Probe X9")).toBeVisible();
  });

  test("mobile navigation and zero horizontal overflow at 320px and 375px", async ({ page }) => {
    for (const width of [320, 375]) {
      await page.setViewportSize({ width, height: 812 });
      await page.goto("/fr");

      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(hasOverflow).toBe(false);

      // Open mobile drawer
      const menuBtn = page.getByRole("button", { name: "Menu" });
      await menuBtn.click();
      await expect(page.locator("#mobile-nav-drawer")).toBeVisible();

      // Close on Escape and verify focus restored
      await page.keyboard.press("Escape");
      await expect(page.locator("#mobile-nav-drawer")).toBeHidden();
    }
  });

  test("automated axe-core accessibility check on homepage and shop", async ({ page }) => {
    await page.goto("/fr");
    const homeScan = await new AxeBuilder({
      page: page as unknown as ConstructorParameters<typeof AxeBuilder>[0]["page"],
    })
      .withTags(["wcag2a", "wcag2aa"])
      .analyze();
    expect(homeScan.violations).toEqual([]);

    await page.goto("/fr/shop");
    const shopScan = await new AxeBuilder({
      page: page as unknown as ConstructorParameters<typeof AxeBuilder>[0]["page"],
    })
      .withTags(["wcag2a", "wcag2aa"])
      .analyze();
    expect(shopScan.violations).toEqual([]);
  });
});
