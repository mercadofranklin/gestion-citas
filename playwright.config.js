/**
 * ============================================
 * CONFIGURACIÓN DE TESTS - Playwright
 * ============================================
 * 
 * Sistema de Gestión de Citas SENA
 * Suite de pruebas E2E (End-to-End)
 * 
 * Ejecutar tests:
 *   npm run test              # Ejecutar todos los tests
 *   npm run test:ui           # Abrir UI de Playwright
 *   npm run test:report       # Ver reporte HTML
 * 
 * Variables de entorno para tests:
 *   TEST_USER_EMAIL    - Email de usuario de prueba
 *   TEST_USER_PASSWORD - Contraseña de usuario de prueba
 *   CI                 - Flag para ejecución en CI/CD
 */

import { defineConfig, devices } from "@playwright/test";

const testUserEmail = process.env.TEST_USER_EMAIL || "mercadofranklin052@gmail.com";
const testUserPassword = process.env.TEST_USER_PASSWORD || "123456";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  
  reporter: [
    ["html", { open: "never", outputFolder: "playwright-report" }],
    ["list"],
    ["json", { outputFile: "test-results/results.json" }],
  ],

  use: {
    baseURL: "http://localhost:5173",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
    actionTimeout: 10000,
    navigationTimeout: 30000,
  },

  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "firefox",
      use: { ...devices["Desktop Firefox"] },
    },
    {
      name: "mobile-chrome",
      use: { ...devices["Pixel 5"] },
    },
  ],

  webServer: {
    command: "npm run dev",
    url: "http://localhost:5173",
    reuseExistingServer: !process.env.CI,
    timeout: 30000,
  },

  // Exportar variables de entorno para tests
  env: {
    TEST_USER_EMAIL: testUserEmail,
    TEST_USER_PASSWORD: testUserPassword,
  },
});
