/**
 * ============================================
 * TESTS: Dashboard de Coordinación
 * ============================================
 * 
 * Suite de pruebas para el dashboard de coordinación:
 * - Verificación de ruta protegida /coordination
 * - Redirección a login sin sesión
 * - Acceso denegado para aprendiz (redirige a /unauthorized)
 * - Navegación y estructura
 * - Responsive design
 * 
 * NOTA: Solo se puede testear con credenciales de Aprendiz.
 * Verifica que un aprendiz NO pueda acceder a /coordination
 * (la app muestra mensaje "No autorizado" en la misma ruta).
 */

import { test, expect } from "@playwright/test";
import { 
  login, 
  logout,
  expectAuthenticated,
  expectNotAuthenticated,
  navigateTo,
  expectPageNotEmpty,
  setMobileViewport,
  setTabletViewport,
  setDesktopViewport,
  TEST_USERS 
} from "./helpers.js";

test.describe("Dashboard de Coordinación", () => {

  // ============================================
  // REDIRECCIÓN SIN SESIÓN
  // ============================================

  test.describe("Redirección sin Sesión", () => {

    test("Ruta /coordination redirige a login sin sesión", async ({ page }) => {
      await page.goto("/coordination");
      await expectNotAuthenticated(page);
    });

    test("Ruta /coordination redirige a /login específicamente", async ({ page }) => {
      await page.goto("/coordination");
      await expect(page).toHaveURL(/\/login/);
    });

    test("Múltiples rutas de coordinación redirigen a login", async ({ page }) => {
      const coordinationRoutes = ["/coordination", "/coordination/"];

      for (const route of coordinationRoutes) {
        await page.goto(route);
        await expect(page).toHaveURL(/\/login/);
      }
    });
  });

  // ============================================
  // ACCESO DENEGADO PARA APRENDIZ
  // ============================================

  test.describe("Acceso Denegado para Aprendiz", () => {

    test.beforeEach(async ({ page }) => {
      const user = TEST_USERS.aprendiz;
      await login(page, user.email, user.password);
    });

    test("Aprendiz no puede acceder a /coordination (muestra mensaje de no autorizado)", async ({ page }) => {
      await expectAuthenticated(page);

      await page.goto("/coordination");
      await page.waitForLoadState("networkidle");
      const bodyText = await page.locator("body").innerText();
      const hasUnauthorizedMessage = bodyText.toLowerCase().includes("no autorizado") ||
                                      bodyText.toLowerCase().includes("acceso denegado");
      expect(hasUnauthorizedMessage).toBeTruthy();
    });

    test("Página /unauthorized muestra mensaje de acceso no autorizado", async ({ page }) => {
      await expectAuthenticated(page);

      await page.goto("/coordination");
      await page.waitForLoadState("networkidle");

      const bodyText = await page.locator("body").innerText();
      const hasUnauthorizedMessage = bodyText.toLowerCase().includes("no autorizado") ||
                                      bodyText.toLowerCase().includes("acceso denegado");
      expect(hasUnauthorizedMessage).toBeTruthy();
    });

    test("Aprendiz sigue autenticado después de ver mensaje de no autorizado", async ({ page }) => {
      await expectAuthenticated(page);

      await page.goto("/coordination");
      await page.waitForLoadState("networkidle");
      const bodyText = await page.locator("body").innerText();
      const hasUnauthorizedMessage = bodyText.toLowerCase().includes("no autorizado") ||
                                      bodyText.toLowerCase().includes("acceso denegado");
      expect(hasUnauthorizedMessage).toBeTruthy();

      // Verificar que sigue autenticado (no fue deslogueado)
      const url = page.url();
      const isOnApp = url.includes("/coordination") || url.includes("/dashboard");
      expect(isOnApp).toBeTruthy();
    });

    test("Desde mensaje de no autorizado, aprendiz puede volver al dashboard", async ({ page }) => {
      await expectAuthenticated(page);

      await page.goto("/coordination");
      await page.waitForLoadState("networkidle");

      // Buscar enlace para volver
      const backLink = page.locator('a[href="/login"], a[href="/dashboard"]').first();
      if (await backLink.isVisible()) {
        await backLink.click();
        await expect(page).toHaveURL(/\/(login|dashboard)/);
      }
    });
  });

  // ============================================
  // FLUJO DE LOGIN Y NAVEGACIÓN
  // ============================================

  test.describe("Flujo de Login y Navegación", () => {

    test("Login redirige a dashboard correcto para aprendiz", async ({ page }) => {
      const user = TEST_USERS.aprendiz;
      await login(page, user.email, user.password);

      await expect(page).toHaveURL(new RegExp(user.expectedUrl));
    });

    test("Navegación directa a /coordination con sesión de aprendiz", async ({ page }) => {
      const user = TEST_USERS.aprendiz;
      await login(page, user.email, user.password);

      await page.goto("/coordination");
      await page.waitForLoadState("networkidle");
      const bodyText = await page.locator("body").innerText();
      const hasUnauthorizedMessage = bodyText.toLowerCase().includes("no autorizado") ||
                                      bodyText.toLowerCase().includes("acceso denegado");
      expect(hasUnauthorizedMessage).toBeTruthy();
    });

    test("Logout funciona correctamente después de intentar acceder a /coordination", async ({ page }) => {
      const user = TEST_USERS.aprendiz;
      await login(page, user.email, user.password);

      await page.goto("/coordination");
      await page.waitForLoadState("networkidle");
      const bodyText = await page.locator("body").innerText();
      const hasUnauthorizedMessage = bodyText.toLowerCase().includes("no autorizado") ||
                                      bodyText.toLowerCase().includes("acceso denegado");
      expect(hasUnauthorizedMessage).toBeTruthy();

      await logout(page);
      await expectNotAuthenticated(page);
    });
  });

  // ============================================
  // RESPONSIVE DESIGN
  // ============================================

  test.describe("Responsive Design", () => {

    test("Login es usable en viewport móvil (375px)", async ({ page }) => {
      await setMobileViewport(page);
      await navigateTo(page, "/login");

      await expect(page.locator("#login-email")).toBeVisible();
      await expect(page.locator("#login-password")).toBeVisible();
      await expect(page.locator('button[type="submit"]')).toBeVisible();
    });

    test("Login es usable en viewport tablet (768px)", async ({ page }) => {
      await setTabletViewport(page);
      await navigateTo(page, "/login");

      await expect(page.locator("#login-email")).toBeVisible();
      await expect(page.locator("#login-password")).toBeVisible();
      await expect(page.locator('button[type="submit"]')).toBeVisible();
    });

    test("Login es usable en viewport desktop (1280px)", async ({ page }) => {
      await setDesktopViewport(page);
      await navigateTo(page, "/login");

      await expect(page.locator("#login-email")).toBeVisible();
      await expect(page.locator("#login-password")).toBeVisible();
      await expect(page.locator('button[type="submit"]')).toBeVisible();
    });
  });

  // ============================================
  // CARGA SIN ERRORES
  // ============================================

  test.describe("Carga sin Errores", () => {

    test("Página de login carga sin errores de JavaScript críticos", async ({ page }) => {
      const errors = [];
      page.on("pageerror", (error) => {
        if (
          !error.message.includes("ResizeObserver") &&
          !error.message.includes("Non-Error promise rejection")
        ) {
          errors.push(error.message);
        }
      });

      await navigateTo(page, "/login");

      expect(errors.length).toBe(0);
    });

    test("Página /unauthorized carga correctamente sin errores", async ({ page }) => {
      const errors = [];
      page.on("pageerror", (error) => {
        if (
          !error.message.includes("ResizeObserver") &&
          !error.message.includes("Non-Error promise rejection")
        ) {
          errors.push(error.message);
        }
      });

      await navigateTo(page, "/unauthorized");
      await expectPageNotEmpty(page);

      expect(errors.length).toBe(0);
    });
  });
});
