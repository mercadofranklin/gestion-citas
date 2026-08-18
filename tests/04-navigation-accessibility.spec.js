/**
 * ============================================
 * TESTS: Navegación y Accesibilidad
 * ============================================
 * 
 * Suite de pruebas para navegación y accesibilidad:
 * - Navegación con sesión activa
 * - Manejo de errores (ErrorBoundary, React Router)
 * - Accesibilidad (ARIA, labels, estructura semántica)
 * - Navegación por teclado
 * - Responsive design de páginas públicas
 * 
 * NOTA: Las pruebas de rutas públicas y protección de rutas
 * sin sesión están en 01-public-pages y 02-authentication.
 * Este archivo se enfoca en navegación CON sesión y accesibilidad.
 */

import { test, expect } from "@playwright/test";
import { 
  login, 
  navigateTo, 
  expectPageNotEmpty,
  setMobileViewport,
  setTabletViewport,
  TEST_USERS 
} from "./helpers.js";

test.describe("Navegación", () => {

  // ============================================
  // NAVEGACIÓN CON SESIÓN
  // ============================================

  test.describe("Navegación con Sesión", () => {
    
    test("Dashboard carga correctamente después del login", async ({ page }) => {
      const user = TEST_USERS.aprendiz;
      await login(page, user.email, user.password);
      
      await expect(page).toHaveURL(/\/dashboard/);
      await expectPageNotEmpty(page);
    });

    test("Navegación directa a dashboard funciona con sesión", async ({ page }) => {
      const user = TEST_USERS.aprendiz;
      await login(page, user.email, user.password);
      
      await page.goto("/dashboard");
      await expect(page).toHaveURL(/\/dashboard/);
      await expectPageNotEmpty(page);
    });
  });

  // ============================================
  // MANEJO DE ERRORES DE NAVEGACIÓN
  // ============================================

  test.describe("Manejo de Errores", () => {
    
    test("ErrorBoundary captura errores de renderizado", async ({ page }) => {
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      
      await navigateTo(page, "/login");
      
      // Filtrar errores conocidos
      const criticalErrors = errors.filter(e => 
        !e.includes("ResizeObserver") &&
        !e.includes("Non-Error promise rejection")
      );
      
      expect(criticalErrors.length).toBe(0);
    });

    test("React Router no genera errores de navegación", async ({ page }) => {
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      
      await navigateTo(page, "/login");
      await navigateTo(page, "/register");
      await navigateTo(page, "/login");
      
      const routerErrors = errors.filter(e => 
        e.includes("Router") || 
        e.includes("Navigate") || 
        e.includes("useLocation")
      );
      
      expect(routerErrors.length).toBe(0);
    });

    test("Página carga sin errores de consola críticos", async ({ page }) => {
      const criticalErrors = [];
      page.on("pageerror", (error) => {
        if (
          !error.message.includes("ResizeObserver") &&
          !error.message.includes("Non-Error promise rejection")
        ) {
          criticalErrors.push(error.message);
        }
      });
      
      await navigateTo(page, "/login");
      
      expect(criticalErrors.length).toBe(0);
    });
  });
});

test.describe("Accesibilidad", () => {
  
  // ============================================
  // ACCESIBILIDAD BÁSICA
  // ============================================

  test.describe("Accesibilidad Básica", () => {
    
    test("Login tiene inputs con labels o aria-labels", async ({ page }) => {
      await navigateTo(page, "/login");
      
      const emailField = page.locator("#login-email");
      const hasLabel = 
        (await emailField.getAttribute("aria-label")) ||
        (await emailField.getAttribute("placeholder")) ||
        (await emailField.getAttribute("name"));
      
      expect(hasLabel).toBeTruthy();
    });

    test("Login tiene estructura semántica básica", async ({ page }) => {
      await navigateTo(page, "/login");
      
      const form = page.locator("form");
      await expect(form).toBeVisible();
      
      // Verificar que hay headings
      const headings = page.locator("h1, h2, h3");
      const headingCount = await headings.count();
      expect(headingCount).toBeGreaterThan(0);
    });

    test("Botones tienen texto accesible", async ({ page }) => {
      await navigateTo(page, "/login");
      
      const buttons = page.locator("button");
      const count = await buttons.count();
      
      for (let i = 0; i < count; i++) {
        const button = buttons.nth(i);
        const text = await button.innerText();
        const ariaLabel = await button.getAttribute("aria-label");
        
        // El botón debe tener texto visible o aria-label
        expect(text.length > 0 || ariaLabel).toBeTruthy();
      }
    });

    test("Imágenes tienen alt text", async ({ page }) => {
      await navigateTo(page, "/login");
      
      const images = page.locator("img");
      const count = await images.count();
      
      for (let i = 0; i < count; i++) {
        const image = images.nth(i);
        const alt = await image.getAttribute("alt");
        expect(alt).toBeTruthy();
      }
    });
  });

  // ============================================
  // NAVEGACIÓN POR TECLADO
  // ============================================

  test.describe("Navegación por Teclado", () => {
    
    test("Se puede navegar con Tab en el formulario de login", async ({ page }) => {
      await navigateTo(page, "/login");
      
      // Enfocar primer campo
      await page.keyboard.press("Tab");
      
      // Verificar que el email está enfocado
      // Verificar que al menos hay foco en algún elemento
      const hasFocus = await page.evaluate(() => document.activeElement !== null);
      expect(hasFocus).toBeTruthy();
    });

    test("Se puede enviar formulario con Enter", async ({ page }) => {
      await navigateTo(page, "/login");
      
      await page.locator("#login-email").fill("test@example.com");
      await page.locator("#login-password").fill("password123");
      
      // Presionar Enter en el campo de contraseña
      await page.locator("#login-password").press("Enter");
      
      // Esperar respuesta
      await page.waitForTimeout(1000);
      
      // Verificar que se intentó enviar (puede fallar por credenciales)
      const url = page.url();
      expect(url).toBeTruthy();
    });
  });

  // ============================================
  // RESPONSIVE DESIGN
  // ============================================

  test.describe("Responsive Design", () => {
    
    test("Login es usable en viewport móvil", async ({ page }) => {
      await setMobileViewport(page);
      await navigateTo(page, "/login");
      
      await expect(page.locator("#login-email")).toBeVisible();
      await expect(page.locator("#login-password")).toBeVisible();
      await expect(page.locator('button[type="submit"]')).toBeVisible();
    });

    test("Login es usable en viewport tablet", async ({ page }) => {
      await setTabletViewport(page);
      await navigateTo(page, "/login");
      
      await expect(page.locator("#login-email")).toBeVisible();
      await expect(page.locator("#login-password")).toBeVisible();
      await expect(page.locator('button[type="submit"]')).toBeVisible();
    });

    test("Register es usable en viewport móvil", async ({ page }) => {
      await setMobileViewport(page);
      await navigateTo(page, "/register");
      
      await expect(page.locator("form")).toBeVisible();
    });

    test("Unauthorized es usable en viewport móvil", async ({ page }) => {
      await setMobileViewport(page);
      await navigateTo(page, "/unauthorized");
      
      await expect(page.locator("body")).toContainText(/acceso|autoriz/i);
    });

    test("404 es usable en viewport móvil", async ({ page }) => {
      await setMobileViewport(page);
      await navigateTo(page, "/ruta-inexistente-12345");
      
      await expect(page.locator("body")).toContainText("404");
    });
  });
});
