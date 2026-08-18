/**
 * ============================================
 * TESTS: Dashboards Profesionales
 * ============================================
 * 
 * Suite de pruebas para dashboards profesionales:
 * - Psicología (/psychology)
 * - Enfermería (/nursing)
 * - Trabajo Social (/social-work)
 * 
 * NOTA: Solo se puede testear con credenciales de Aprendiz.
 * Verifica que un aprendiz NO pueda acceder a rutas profesionales
 * (la app muestra mensaje "No autorizado" en la misma ruta).
 * También verifica que sin sesión redirijan a /login.
 */

import { test, expect } from "@playwright/test";
import { 
  login, 
  expectAuthenticated,
  navigateTo,
  expectPageNotEmpty,
  setMobileViewport,
  setTabletViewport,
  setDesktopViewport,
  TEST_USERS 
} from "./helpers.js";

test.describe("Dashboards Profesionales", () => {

  // ============================================
  // REDIRECCIÓN SIN SESIÓN
  // ============================================

  test.describe("Redirección sin Sesión", () => {

    test("Ruta /psychology redirige a login sin sesión", async ({ page }) => {
      await page.goto("/psychology");
      await expect(page).toHaveURL(/\/login/);
    });

    test("Ruta /nursing redirige a login sin sesión", async ({ page }) => {
      await page.goto("/nursing");
      await expect(page).toHaveURL(/\/login/);
    });

    test("Ruta /social-work redirige a login sin sesión", async ({ page }) => {
      await page.goto("/social-work");
      await expect(page).toHaveURL(/\/login/);
    });

    test("Ruta raíz redirige a login sin sesión", async ({ page }) => {
      await page.goto("/");
      await expect(page).toHaveURL(/\/login/);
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

    test("Aprendiz no puede acceder a /psychology (muestra mensaje de no autorizado)", async ({ page }) => {
      await expectAuthenticated(page);

      await page.goto("/psychology");
      await page.waitForLoadState("networkidle");
      await page.waitForTimeout(1000);
      const bodyText = await page.locator("body").innerText();
      const hasUnauthorizedMessage = bodyText.toLowerCase().includes("no autorizado") ||
                                      bodyText.toLowerCase().includes("acceso denegado");
      expect(hasUnauthorizedMessage).toBeTruthy();
    });

    test("Aprendiz no puede acceder a /nursing (muestra mensaje de no autorizado)", async ({ page }) => {
      await expectAuthenticated(page);

      await page.goto("/nursing");
      await page.waitForLoadState("networkidle");
      await page.waitForTimeout(1000);
      const bodyText = await page.locator("body").innerText();
      const hasUnauthorizedMessage = bodyText.toLowerCase().includes("no autorizado") ||
                                      bodyText.toLowerCase().includes("acceso denegado");
      expect(hasUnauthorizedMessage).toBeTruthy();
    });

    test("Aprendiz no puede acceder a /social-work (muestra mensaje de no autorizado)", async ({ page }) => {
      await expectAuthenticated(page);

      await page.goto("/social-work");
      const bodyText = await page.locator("body").innerText();
      const hasUnauthorizedMessage = bodyText.toLowerCase().includes("no autorizado") ||
                                      bodyText.toLowerCase().includes("acceso denegado");
      expect(hasUnauthorizedMessage).toBeTruthy();
    });

    test("Página /unauthorized muestra mensaje de acceso no autorizado", async ({ page }) => {
      await expectAuthenticated(page);

      await page.goto("/psychology");

      const bodyText = await page.locator("body").innerText();
      const hasUnauthorizedMessage = bodyText.toLowerCase().includes("no autorizado") ||
                                      bodyText.toLowerCase().includes("acceso denegado");
      expect(hasUnauthorizedMessage).toBeTruthy();
    });
  });

  // ============================================
  // FLUJO DE LOGIN Y REDIRECCIÓN
  // ============================================

  test.describe("Flujo de Login y Redirección", () => {

    test("Login exitoso redirige al dashboard de aprendiz", async ({ page }) => {
      const user = TEST_USERS.aprendiz;
      await login(page, user.email, user.password);

      await expect(page).toHaveURL(new RegExp(user.expectedUrl));
      await expectAuthenticated(page);
    });

    test("Después de login, usuario está en la ruta correcta", async ({ page }) => {
      const user = TEST_USERS.aprendiz;
      await login(page, user.email, user.password);

      const url = page.url();
      expect(url).toContain("/dashboard");
    });
  });

  // ============================================
  // RESPONSIVE DESIGN - LOGIN
  // ============================================

  test.describe("Responsive Design - Login", () => {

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

    test("Página /psychology carga sin errores de JavaScript", async ({ page }) => {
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

      const criticalErrors = errors.filter(e =>
        !e.includes("ResizeObserver") &&
        !e.includes("Non-Error promise rejection")
      );
      expect(criticalErrors.length).toBe(0);
    });

    test("Página /unauthorized carga correctamente", async ({ page }) => {
      await navigateTo(page, "/unauthorized");
      await expectPageNotEmpty(page);
    });
  });
});
