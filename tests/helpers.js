/**
 * ============================================
 * HELPERS - Utilidades para Tests
 * ============================================
 * 
 * Funciones auxiliares reutilizables para la suite de tests.
 * Incluye: login, navegación, validaciones, etc.
 */

import { expect } from "@playwright/test";

// ============================================
// CONFIGURACIÓN DE USUARIOS DE PRUEBA
// ============================================

export const TEST_USERS = {
  aprendiz: {
    email: process.env.TEST_USER_EMAIL || "mercadofranklin052@gmail.com",
    password: process.env.TEST_USER_PASSWORD || "123456",
    role: "APRENDIZ",
    expectedUrl: "/dashboard",
  },
  psicologia: {
    email: "login@psicologia.sena.edu.co",
    password: "testpassword123",
    role: "PSICOLOGIA",
    expectedUrl: "/psychology",
  },
  enfermeria: {
    email: "login@enfermeria.sena.edu.co",
    password: "testpassword123",
    role: "ENFERMERIA",
    expectedUrl: "/nursing",
  },
  trabajoSocial: {
    email: "login@trabajo_social.sena.edu.co",
    password: "testpassword123",
    role: "TRABAJO_SOCIAL",
    expectedUrl: "/social-work",
  },
  coordinacion: {
    email: "login@coordinacion.sena.edu.co",
    password: "testpassword123",
    role: "COORDINACION",
    expectedUrl: "/coordination",
  },
  admin: {
    email: "login@admin.sena.edu.co",
    password: "testpassword123",
    role: "SUPERADMIN",
    expectedUrl: "/admin",
  },
};

// ============================================
// HELPERS DE AUTENTICACIÓN
// ============================================

/**
 * Inicia sesión con las credenciales proporcionadas
 * @param {Page} page - Página de Playwright
 * @param {string} email - Email del usuario
 * @param {string} password - Contraseña del usuario
 */
export async function login(page, email, password) {
  await page.goto("/login");
  await page.waitForLoadState("networkidle");
  
  await page.locator("#login-email").fill(email);
  await page.locator("#login-password").fill(password);
  await page.locator('button[type="submit"]').click();
  
  // Esperar a que la navegación complete con timeout generoso
  await page.waitForURL(/\/(dashboard|admin|psychology|nursing|social-work|coordination)/, {
    timeout: 30000,
  });
  
  // Esperar a que la página esté completamente cargada
  await page.waitForLoadState("networkidle");
  
  // Esperar a que el contenido del dashboard aparezca (React renderiza después de auth)
  await page.locator("body").filter({ hasText: /\w{3,}/ }).first().waitFor({ timeout: 15000 }).catch(() => {});
}

/**
 * Cierra la sesión del usuario actual
 * @param {Page} page - Página de Playwright
 */
export async function logout(page) {
  // Abrir sidebar de usuario
  const avatarButton = page.locator("button").filter({ hasText: /^[A-Z]$/ }).first();
  if (await avatarButton.isVisible()) {
    await avatarButton.click();
    await page.waitForTimeout(500);
  }
  
  // Hacer clic en cerrar sesión
  const logoutButton = page.locator("button").filter({ hasText: /cerrar sesión/i });
  if (await logoutButton.isVisible()) {
    await logoutButton.click();
    await page.waitForURL(/\/login/, { timeout: 10000 });
  }
}

/**
 * Verifica que el usuario esté autenticado
 * @param {Page} page - Página de Playwright
 */
export async function expectAuthenticated(page) {
  const url = page.url();
  const isOnDashboard = /\/(dashboard|admin|psychology|nursing|social-work|coordination)/.test(url);
  expect(isOnDashboard).toBeTruthy();
}

/**
 * Verifica que el usuario NO esté autenticado
 * @param {Page} page - Página de Playwright
 */
export async function expectNotAuthenticated(page) {
  await expect(page).toHaveURL(/\/login/);
}

// ============================================
// HELPERS DE NAVEGACIÓN
// ============================================

/**
 * Navega a una ruta y espera que cargue
 * @param {Page} page - Página de Playwright
 * @param {string} route - Ruta a navigar
 */
export async function navigateTo(page, route) {
  await page.goto(route);
  await page.waitForLoadState("networkidle");
}

/**
 * Verifica que la página no esté en blanco
 * @param {Page} page - Página de Playwright
 */
export async function expectPageNotEmpty(page) {
  const bodyText = await page.locator("body").innerText();
  expect(bodyText.length).toBeGreaterThan(0);
}

/**
 * Verifica que no hay errores de JavaScript en consola
 * @param {Page} page - Página de Playwright
 * @param {string[]} ignoredErrors - Errores a ignorar
 */
export async function expectNoJSErrors(page, ignoredErrors = []) {
  const errors = [];
  page.on("pageerror", (error) => {
    if (!ignoredErrors.some(ignored => error.message.includes(ignored))) {
      errors.push(error.message);
    }
  });
  
  await page.waitForLoadState("networkidle");
  expect(errors.length).toBe(0);
}

// ============================================
// HELPERS DE VALIDACIÓN
// ============================================

/**
 * Valida que un campo de formulario sea visible y habilitado
 * @param {Page} page - Página de Playwright
 * @param {string} selector - Selector del campo
 */
export async function expectFieldVisible(page, selector) {
  const field = page.locator(selector);
  await expect(field).toBeVisible();
  await expect(field).toBeEnabled();
}

/**
 * Valida que un botón esté visible con el texto esperado
 * @param {Page} page - Página de Playwright
 * @param {string} text - Texto del botón
 */
export async function expectButtonVisible(page, text) {
  const button = page.locator("button").filter({ hasText: text });
  await expect(button).toBeVisible();
}

/**
 * Valida que un heading esté visible
 * @param {Page} page - Página de Playwright
 * @param {string} text - Texto del heading
 * @param {number} level - Nivel del heading (1-6)
 */
export async function expectHeadingVisible(page, text, level = 1) {
  const heading = page.locator(`h${level}`).filter({ hasText: text });
  await expect(heading).toBeVisible();
}

// ============================================
// HELPERS DE RESPONSIVE
// ============================================

/**
 * Configura el viewport para móvil
 * @param {Page} page - Página de Playwright
 */
export async function setMobileViewport(page) {
  await page.setViewportSize({ width: 375, height: 667 });
}

/**
 * Configura el viewport para tablet
 * @param {Page} page - Página de Playwright
 */
export async function setTabletViewport(page) {
  await page.setViewportSize({ width: 768, height: 1024 });
}

/**
 * Configura el viewport para desktop
 * @param {Page} page - Página de Playwright
 */
export async function setDesktopViewport(page) {
  await page.setViewportSize({ width: 1280, height: 720 });
}

// ============================================
// HELPERS DE FORMULARIOS
// ============================================

/**
 * Llena un formulario de login
 * @param {Page} page - Página de Playwright
 * @param {string} email - Email
 * @param {string} password - Contraseña
 */
export async function fillLoginForm(page, email, password) {
  await page.locator("#login-email").fill(email);
  await page.locator("#login-password").fill(password);
}

/**
 * Envía el formulario de login
 * @param {Page} page - Página de Playwright
 */
export async function submitLoginForm(page) {
  await page.locator('button[type="submit"]').click();
}

/**
 * Espera a que aparezca un mensaje de error
 * @param {Page} page - Página de Playwright
 * @param {number} timeout - Timeout en ms
 */
export async function waitForErrorMessage(page, timeout = 5000) {
  const errorSelectors = [
    '[role="alert"]',
    '.error',
    '[data-testid="error"]',
    '.toast-error',
    '.sonner-toast',
  ];
  
  for (const selector of errorSelectors) {
    const error = page.locator(selector);
    if (await error.isVisible({ timeout: 1000 }).catch(() => false)) {
      return error;
    }
  }
  
  return null;
}
