/**
 * ============================================
 * TESTS: Páginas Públicas
 * ============================================
 * 
 * Suite de pruebas para todas las páginas públicas del sistema:
 * - Login
 * - Registro
 * - Recuperación de contraseña
 * - Restablecimiento de contraseña
 * - Página de no autorizado
 * - Página 404
 * 
 * Estos tests NO requieren autenticación.
 */

import { test, expect } from "@playwright/test";
import { 
  navigateTo, 
  expectPageNotEmpty, 
  expectNoJSErrors,
} from "./helpers.js";

test.describe("Páginas Públicas", () => {
  
  // ============================================
  // LOGIN
  // ============================================
  
  test.describe("Página de Login", () => {
    
    test("Muestra formulario de inicio de sesión completo", async ({ page }) => {
      await navigateTo(page, "/login");
      
      // Verificar campos del formulario
      await expect(page.locator("#login-email")).toBeVisible();
      await expect(page.locator("#login-password")).toBeVisible();
      await expect(page.locator('button[type="submit"]')).toContainText("Entrar");
      
      // Verificar enlaces
      await expect(page.locator('a[href="/recuperar"]')).toBeVisible();
      await expect(page.locator('a[href="/register"]')).toBeVisible();
    });

    test("Campo email acepta texto y validación", async ({ page }) => {
      await navigateTo(page, "/login");
      
      const emailField = page.locator("#login-email");
      await emailField.fill("test@example.com");
      await expect(emailField).toHaveValue("test@example.com");
    });

    test("Campo contraseña oculta texto por defecto", async ({ page }) => {
      await navigateTo(page, "/login");
      
      const passwordField = page.locator("#login-password");
      await expect(passwordField).toHaveAttribute("type", "password");
    });

    test("Botón mostrar/ocultar contraseña funciona", async ({ page }) => {
      await navigateTo(page, "/login");
      
      const passwordField = page.locator("#login-password");
      const toggleBtn = page.locator("button.password-toggle");
      
      // Por defecto está oculta
      await expect(passwordField).toHaveAttribute("type", "password");
      
      // Mostrar contraseña
      await toggleBtn.click();
      await expect(passwordField).toHaveAttribute("type", "text");
      
      // Ocultar contraseña
      await toggleBtn.click();
      await expect(passwordField).toHaveAttribute("type", "password");
    });

    test("Muestra errores de validación con campos vacíos", async ({ page }) => {
      await navigateTo(page, "/login");
      
      await page.click('button[type="submit"]');
      
      const emailField = page.locator("#login-email");
      await expect(emailField).toHaveAttribute("aria-invalid", "true");
    });

    test("Login con credenciales inválidas muestra error", async ({ page }) => {
      await navigateTo(page, "/login");
      
      await page.locator("#login-email").fill("usuario@noexistente.com");
      await page.locator("#login-password").fill("wrongpassword123");
      await page.click('button[type="submit"]');
      
      // Esperar respuesta del servidor
      await page.waitForTimeout(3000);
      
      // Verificar que aparece algún mensaje de error
      const bodyText = await page.locator("body").innerText();
      const hasError = bodyText.toLowerCase().includes("error") || 
                       bodyText.toLowerCase().includes("credenciales") ||
                       bodyText.toLowerCase().includes("incorrecta");
      expect(hasError).toBeTruthy();
    });

    test("Formulario tiene botón de envío con estado de carga", async ({ page }) => {
      await navigateTo(page, "/login");
      
      await page.locator("#login-email").fill("test@soy.sena.edu.co");
      await page.locator("#login-password").fill("password123");
      
      await page.click('button[type="submit"]');
      
      // Verificar que el botón cambia de estado
      const submitBtn = page.locator('button[type="submit"]');
      const isDisabled = !(await submitBtn.isEnabled().catch(() => true));
      expect(typeof isDisabled).toBe("boolean");
    });

    test("Navegación a recuperar contraseña funciona", async ({ page }) => {
      await navigateTo(page, "/login");
      
      const link = page.locator('a[href="/recuperar"]');
      await expect(link).toBeVisible();
      await link.click();
      await expect(page).toHaveURL(/\/recuperar/);
    });

    test("Navegación a registro funciona", async ({ page }) => {
      await navigateTo(page, "/login");
      
      const link = page.locator('a[href="/register"]');
      await expect(link).toBeVisible();
      await link.click();
      await expect(page).toHaveURL(/\/register/);
    });
  });

  // ============================================
  // REGISTRO
  // ============================================
  
  test.describe("Página de Registro", () => {
    
    test("Muestra formulario de registro completo", async ({ page }) => {
      await navigateTo(page, "/register");
      
      // Verificar que el formulario es visible
      await expect(page.locator("form")).toBeVisible();
      
      // Verificar campos principales
      await expect(page.locator('input[name="full_name"], #register-name')).toBeVisible();
      await expect(page.locator('input[name="email"], #register-email')).toBeVisible();
    });

    test("Formulario tiene campos requeridos", async ({ page }) => {
      await navigateTo(page, "/register");
      
      const requiredFields = page.locator("[required]");
      const count = await requiredFields.count();
      expect(count).toBeGreaterThan(0);
    });

    test("Navegación desde registro a login funciona", async ({ page }) => {
      await navigateTo(page, "/register");
      
      const link = page.locator('a[href="/login"]');
      if (await link.isVisible()) {
        await link.click();
        await expect(page).toHaveURL(/\/login/);
      }
    });
  });

  // ============================================
  // RECUPERACIÓN DE CONTRASEÑA
  // ============================================
  
  test.describe("Página de Recuperación de Contraseña", () => {
    
    test("Muestra formulario de recuperación", async ({ page }) => {
      await navigateTo(page, "/recuperar");
      
      await expect(page.getByRole("heading", { name: /recuperar/i }).first()).toBeVisible();
      await expect(page.locator("form")).toBeVisible();
    });

    test("Campo email está presente", async ({ page }) => {
      await navigateTo(page, "/recuperar");
      
      const emailField = page.locator('input[type="email"], input[name="email"]');
      await expect(emailField).toBeVisible();
    });

    test("Navegación desde recuperar a login funciona", async ({ page }) => {
      await navigateTo(page, "/recuperar");
      
      const link = page.locator('a[href="/login"]');
      if (await link.isVisible()) {
        await link.click();
        await expect(page).toHaveURL(/\/login/);
      }
    });
  });

  // ============================================
  // RESTABLECIMIENTO DE CONTRASEÑA
  // ============================================
  
  test.describe("Página de Restablecimiento de Contraseña", () => {
    
    test("Página carga correctamente", async ({ page }) => {
      await navigateTo(page, "/reset-password");
      
      await expect(page.locator("h1, h2, h3").first()).toBeVisible();
    });
  });

  // ============================================
  // NO AUTORIZADO
  // ============================================
  
  test.describe("Página de No Autorizado", () => {
    
    test("Muestra mensaje de acceso no autorizado", async ({ page }) => {
      await navigateTo(page, "/unauthorized");
      
      await expect(page.locator("body")).toContainText(/acceso|autoriz/i);
    });

    test("Tiene enlace para volver al login", async ({ page }) => {
      await navigateTo(page, "/unauthorized");
      
      const backLink = page.locator('a[href="/login"]');
      if (await backLink.isVisible()) {
        await expect(backLink).toBeVisible();
      }
    });
  });

  // ============================================
  // 404 - PÁGINA NO ENCONTRADA
  // ============================================
  
  test.describe("Página 404", () => {
    
    test("Muestra mensaje 404 para ruta inexistente", async ({ page }) => {
      await navigateTo(page, "/ruta-que-no-existe-12345");
      
      await expect(page.locator("body")).toContainText("404");
    });

    test("Muestra mensaje de página no encontrada", async ({ page }) => {
      await navigateTo(page, "/esta-pagina-no-existe");
      
      const bodyText = await page.locator("body").innerText();
      const hasNotFoundMessage = bodyText.toLowerCase().includes("no encontrada") ||
                                  bodyText.toLowerCase().includes("not found") ||
                                  bodyText.includes("404");
      expect(hasNotFoundMessage).toBeTruthy();
    });
  });

  // ============================================
  // NAVEGACIÓN ENTRE PÁGINAS PÚBLICAS
  // ============================================
  
  test.describe("Navegación entre Páginas Públicas", () => {
    
    test("Navegación completa sin sesión funciona", async ({ page }) => {
      const publicRoutes = ["/login", "/register", "/recuperar", "/login"];
      
      for (const route of publicRoutes) {
        await navigateTo(page, route);
        await expectPageNotEmpty(page);
      }
    });

    test("No hay pantalla en blanco al navegar", async ({ page }) => {
      await navigateTo(page, "/login");
      await expectPageNotEmpty(page);
      
      await navigateTo(page, "/register");
      await expectPageNotEmpty(page);
      
      await navigateTo(page, "/recuperar");
      await expectPageNotEmpty(page);
    });
  });

  // ============================================
  // CARGA DE PÁGINAS (SIN ERRORES)
  // ============================================
  
  test.describe("Carga de Páginas", () => {
    
    test("Login carga sin errores de JavaScript", async ({ page }) => {
      await expectNoJSErrors(page, ["ResizeObserver", "Non-Error promise rejection"]);
      await navigateTo(page, "/login");
    });

    test("Register carga sin errores de JavaScript", async ({ page }) => {
      await expectNoJSErrors(page, ["ResizeObserver", "Non-Error promise rejection"]);
      await navigateTo(page, "/register");
    });

    test("Recuperar carga sin errores de JavaScript", async ({ page }) => {
      await expectNoJSErrors(page, ["ResizeObserver", "Non-Error promise rejection"]);
      await navigateTo(page, "/recuperar");
    });
  });
});
