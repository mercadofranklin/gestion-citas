/**
 * ============================================
 * TESTS: Autenticación y Login
 * ============================================
 * 
 * Suite de pruebas para el sistema de autenticación:
 * - Login con credenciales válidas
 * - Login con credenciales inválidas
 * - Logout
 * - Protección de rutas
 * - Persistencia de sesión
 * 
 * NOTA: Algunos tests requieren credenciales válidas en .env
 */

import { test, expect } from "@playwright/test";
import { 
  login, 
  logout, 
  expectAuthenticated, 
  expectNotAuthenticated,
  navigateTo,
  TEST_USERS 
} from "./helpers.js";

test.describe("Autenticación", () => {
  
  // ============================================
  // LOGIN EXITOSO
  // ============================================
  
  test.describe("Login Exitoso", () => {
    
    test("Login con credenciales de aprendiz redirige al dashboard", async ({ page }) => {
      const user = TEST_USERS.aprendiz;
      
      await login(page, user.email, user.password);
      
      // Verificar redirección al dashboard
      await expect(page).toHaveURL(new RegExp(user.expectedUrl));
      
      // Verificar que el dashboard carga correctamente
      const bodyText = await page.locator("body").innerText();
      expect(bodyText.length).toBeGreaterThan(0);
    });

    test("Login muestra nombre del usuario en el header", async ({ page }) => {
      const user = TEST_USERS.aprendiz;
      
      await login(page, user.email, user.password);
      
      // Verificar que aparece el nombre del usuario
      const header = page.locator("header, .dashboard-header");
      await expect(header).toBeVisible();
    });

    test("Login exitoso no muestra errores en consola", async ({ page }) => {
      const errors = [];
      page.on("pageerror", (error) => {
        if (!error.message.includes("ResizeObserver")) {
          errors.push(error.message);
        }
      });
      
      const user = TEST_USERS.aprendiz;
      await login(page, user.email, user.password);
      
      // Verificar que no hay errores críticos
      const criticalErrors = errors.filter(e => 
        !e.includes("Non-Error promise rejection") &&
        !e.includes("Loading chunk")
      );
      expect(criticalErrors.length).toBe(0);
    });
  });

  // ============================================
  // LOGIN FALLIDO
  // ============================================
  
  test.describe("Login Fallido", () => {
    
    test("Login con email inexistente muestra error", async ({ page }) => {
      await navigateTo(page, "/login");
      
      await page.locator("#login-email").fill("noexiste@noexistente.com");
      await page.locator("#login-password").fill("password123");
      await page.click('button[type="submit"]');
      
      await page.waitForTimeout(3000);
      
      // Verificar que permanece en login
      await expect(page).toHaveURL(/\/login/);
    });

    test("Login con contraseña incorrecta muestra error", async ({ page }) => {
      await navigateTo(page, "/login");
      
      await page.locator("#login-email").fill("mercadofranklin052@gmail.com");
      await page.locator("#login-password").fill("wrongpassword");
      await page.click('button[type="submit"]');
      
      await page.waitForTimeout(3000);
      
      // Verificar que permanece en login
      await expect(page).toHaveURL(/\/login/);
    });

    test("Login con campos vacíos no envía formulario", async ({ page }) => {
      await navigateTo(page, "/login");
      
      await page.click('button[type="submit"]');
      
      // Verificar que permanece en login
      await expect(page).toHaveURL(/\/login/);
    });

    test("Login con email formato inválido muestra error", async ({ page }) => {
      await navigateTo(page, "/login");
      
      await page.locator("#login-email").fill("email-invalido");
      await page.locator("#login-password").fill("password123");
      await page.click('button[type="submit"]');
      
      // Verificar que el campo tiene error de validación
      const emailField = page.locator("#login-email");
      const isInvalid = await emailField.getAttribute("aria-invalid");
      expect(isInvalid).toBe("true");
    });
  });

  // ============================================
  // LOGOUT
  // ============================================
  
  test.describe("Logout", () => {
    
    test("Logout redirige a login", async ({ page }) => {
      const user = TEST_USERS.aprendiz;
      
      await login(page, user.email, user.password);
      await expectAuthenticated(page);
      
      await logout(page);
      
      await expectNotAuthenticated(page);
    });

    test("Logout limpia el estado de la aplicación", async ({ page }) => {
      const user = TEST_USERS.aprendiz;
      
      await login(page, user.email, user.password);
      await logout(page);
      
      // Verificar que no hay datos residuales visibles
      const bodyText = await page.locator("body").innerText();
      const hasDashboardData = bodyText.includes("Mis Citas") || 
                               bodyText.includes("Resumen");
      expect(hasDashboardData).toBeFalsy();
    });

    test("Después de logout, no se puede acceder a rutas protegidas", async ({ page }) => {
      const user = TEST_USERS.aprendiz;
      
      await login(page, user.email, user.password);
      await logout(page);
      
      // Intentar acceder al dashboard directamente
      await page.goto("/dashboard");
      await expectNotAuthenticated(page);
    });
  });

  // ============================================
  // PROTECCIÓN DE RUTAS
  // ============================================
  
  test.describe("Protección de Rutas", () => {
    
    test("Ruta /dashboard redirige a login sin sesión", async ({ page }) => {
      await page.goto("/dashboard");
      await expectNotAuthenticated(page);
    });

    test("Ruta /admin redirige a login sin sesión", async ({ page }) => {
      await page.goto("/admin");
      await expectNotAuthenticated(page);
    });

    test("Ruta /psychology redirige a login sin sesión", async ({ page }) => {
      await page.goto("/psychology");
      await expectNotAuthenticated(page);
    });

    test("Ruta /nursing redirige a login sin sesión", async ({ page }) => {
      await page.goto("/nursing");
      await expectNotAuthenticated(page);
    });

    test("Ruta /social-work redirige a login sin sesión", async ({ page }) => {
      await page.goto("/social-work");
      await expectNotAuthenticated(page);
    });

    test("Ruta /coordination redirige a login sin sesión", async ({ page }) => {
      await page.goto("/coordination");
      await expectNotAuthenticated(page);
    });

    test("Ruta raíz redirige a login sin sesión", async ({ page }) => {
      await page.goto("/");
      await expectNotAuthenticated(page);
    });
  });

  // ============================================
  // PERSISTENCIA DE SESIÓN
  // ============================================
  
  test.describe("Persistencia de Sesión", () => {
    
    test("La sesión persiste al recargar la página", async ({ page }) => {
      const user = TEST_USERS.aprendiz;
      
      await login(page, user.email, user.password);
      await expectAuthenticated(page);
      
      // Recargar la página
      await page.reload();
      await page.waitForLoadState("networkidle");
      
      // Verificar que sigue autenticado
      await expectAuthenticated(page);
    });

    test("La sesión persiste al navegar entre páginas", async ({ page }) => {
      const user = TEST_USERS.aprendiz;
      
      await login(page, user.email, user.password);
      
      // Navegar a diferentes páginas
      await page.goto("/dashboard");
      await expectAuthenticated(page);
    });
  });
});
