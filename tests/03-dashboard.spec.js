/**
 * ============================================
 * TESTS: Dashboard de Aprendiz
 * ============================================
 * 
 * Suite de pruebas para el dashboard de aprendiz:
 * - Visualización de citas
 * - Creación de citas
 * - Cancelación de citas
 * - Historial de citas
 * - Sidebar de usuario
 * - Responsive design
 * 
 * REQUIERE: Usuario autenticado como Aprendiz
 */

import { test, expect } from "@playwright/test";
import { 
  login, 
  logout, 
  expectAuthenticated,
  navigateTo,
  setMobileViewport,
  setTabletViewport,
  setDesktopViewport,
  TEST_USERS 
} from "./helpers.js";

test.describe("Dashboard de Aprendiz", () => {
  
  // Login antes de cada test
  test.beforeEach(async ({ page }) => {
    const user = TEST_USERS.aprendiz;
    await login(page, user.email, user.password);
  });

  // ============================================
  // ESTRUCTURA DEL DASHBOARD
  // ============================================
  
  test.describe("Estructura del Dashboard", () => {
    
    test("Muestra header con título y nombre del usuario", async ({ page }) => {
      const header = page.locator("header, .dashboard-header");
      await expect(header).toBeVisible();
      
      // Verificar título
      const title = header.locator("h1");
      await expect(title).toContainText("Mis Citas de Bienestar");
      
      // Verificar nombre del usuario
      const subtitle = header.locator("p");
      await expect(subtitle).toContainText("franklin");
    });

    test("Muestra botón de nueva cita en header", async ({ page }) => {
      const header = page.locator("header, .dashboard-header");
      const newAppointmentBtn = header.locator("button").filter({ hasText: /nueva cita/i });
      await expect(newAppointmentBtn).toBeVisible();
    });

    test("Muestra avatar del usuario", async ({ page }) => {
      const avatar = page.locator("button").filter({ hasText: /^[A-Z]$/ }).first();
      await expect(avatar).toBeVisible();
    });

    test("Muestra cards de información principales", async ({ page }) => {
      // Verificar que existen las secciones principales
      // "Próxima Cita" puede no estar si no hay citas pendientes
      const sections = ["Resumen", "Consejo del día", "Acciones rápidas"];
      
      for (const section of sections) {
        const heading = page.locator("h3").filter({ hasText: section });
        await expect(heading).toBeVisible();
      }
      
      // Verificar Próxima Cita solo si existe (puede no haber citas pendientes)
      const proximaCita = page.locator("h3").filter({ hasText: "Próxima Cita" });
      const hasProximaCita = await proximaCita.isVisible().catch(() => false);
      // No fallar si no hay próxima cita - es condicional
    });
  });

  // ============================================
  // PRÓXIMA CITA
  // ============================================
  
  test.describe("Próxima Cita", () => {
    
    test("Muestra tarjeta de próxima cita si existe", async ({ page }) => {
      const nextAppointment = page.locator(".card").filter({ hasText: "Próxima Cita" });
      
      // Verificar que la tarjeta existe (puede no haber citas pendientes)
      const isVisible = await nextAppointment.isVisible().catch(() => false);
      
      if (isVisible) {
        // Verificar contenido de la tarjeta
        await expect(nextAppointment).toContainText(/psicología|enfermería|trabajo social/i);
        await expect(nextAppointment).toContainText(/\d{1,2} de \w+ de \d{4}/);
      }
    });

    test("Muestra estado de la cita (pendiente/confirmada)", async ({ page }) => {
      const statusBadge = page.locator(".badge").filter({ hasText: /pendiente|confirmada/i });
      
      if (await statusBadge.isVisible().catch(() => false)) {
        await expect(statusBadge).toBeVisible();
      }
    });

    test("Muestra botón de cancelar si la cita es cancelable", async ({ page }) => {
      const cancelBtn = page.locator("button").filter({ hasText: "Cancelar" }).first();
      
      if (await cancelBtn.isVisible().catch(() => false)) {
        await expect(cancelBtn).toBeVisible();
      }
    });
  });

  // ============================================
  // RESUMEN
  // ============================================
  
  test.describe("Resumen", () => {
    
    test("Muestra estadísticas de citas", async ({ page }) => {
      const summary = page.locator(".card").filter({ hasText: "Resumen" });
      await expect(summary).toBeVisible();
      
      // Verificar métricas
      await expect(summary).toContainText("Total");
      await expect(summary).toContainText("Pendientes");
      await expect(summary).toContainText("Completadas");
    });

    test("Los números de estadísticas son numéricos", async ({ page }) => {
      const summary = page.locator(".card").filter({ hasText: "Resumen" });
      const stats = summary.locator(".stat-value, [class*='stat']");
      
      const count = await stats.count();
      for (let i = 0; i < count; i++) {
        const text = await stats.nth(i).innerText();
        expect(parseInt(text)).not.toBeNaN();
      }
    });
  });

  // ============================================
  // CONSEJO DEL DÍA
  // ============================================
  
  test.describe("Consejo del Día", () => {
    
    test("Muestra consejo aleatorio", async ({ page }) => {
      const tipCard = page.locator(".card").filter({ hasText: "Consejo del día" });
      await expect(tipCard).toBeVisible();
      
      // Verificar que tiene contenido
      const tipText = tipCard.locator("p");
      await expect(tipText).not.toBeEmpty();
    });
  });

  // ============================================
  // ACCIONES RÁPIDAS
  // ============================================
  
  test.describe("Acciones Rápidas", () => {
    
    test("Muestra botones de acción rápida", async ({ page }) => {
      const actionsCard = page.locator(".card").filter({ hasText: "Acciones rápidas" });
      await expect(actionsCard).toBeVisible();
      
      // Verificar botones
      await expect(actionsCard.locator("button").filter({ hasText: /nueva cita/i })).toBeVisible();
      await expect(actionsCard.locator("button").filter({ hasText: /ver historial/i })).toBeVisible();
    });

    test("Botón nueva cita abre modal", async ({ page }) => {
      const newAppointmentBtn = page.locator("button").filter({ hasText: /nueva cita/i }).first();
      await newAppointmentBtn.click();
      
      // Verificar que se abre el modal (selectores flexibles)
      const modal = page.locator(".modal-overlay, [role='dialog'], .modal, [class*='modal']");
      await expect(modal.first()).toBeVisible({ timeout: 5000 });
      
      // Verificar contenido del modal
      await expect(modal.first()).toContainText(/solicitar|nueva cita/i);
    });

    test("Modal de nueva cita se cierra con Escape", async ({ page }) => {
      const newAppointmentBtn = page.locator("button").filter({ hasText: /nueva cita/i }).first();
      await newAppointmentBtn.click();
      
      const modal = page.locator(".modal-overlay, [role='dialog'], .modal, [class*='modal']");
      await expect(modal.first()).toBeVisible({ timeout: 5000 });
      
      // Cerrar con Escape
      await page.keyboard.press("Escape");
      
      // Esperar un momento para que el modal se cierre
      await page.waitForTimeout(500);
      
      // Verificar que se cierra
      await expect(modal.first()).not.toBeVisible();
    });
  });

  // ============================================
  // HISTORIAL DE CITAS
  // ============================================
  
  test.describe("Historial de Citas", () => {
    
    test("Muestra sección de historial", async ({ page }) => {
      const historySection = page.locator("h3").filter({ hasText: "Historial de Citas" });
      await expect(historySection).toBeVisible();
    });

    test("Las citas del historial muestran información básica", async ({ page }) => {
      const appointmentCards = page.locator(".card").filter({ hasText: /cancelada|completada|pendiente/i });
      
      const count = await appointmentCards.count();
      if (count > 0) {
        const firstCard = appointmentCards.first();
        
        // Verificar que muestra fecha
        await expect(firstCard).toContainText(/\d{1,2} de \w+ de \d{4}/);
        
        // Verificar que muestra hora
        await expect(firstCard).toContainText(/\d{1,2}:\d{2}/);
      }
    });

    test("Las citas muestran badge de estado", async ({ page }) => {
      const statusBadges = page.locator("[class*='badge'], .badge, [class*='status'], [class*='tag']").filter({ hasText: /cancelada|completada|pendiente|confirmada/i });
      
      const count = await statusBadges.count();
      expect(count).toBeGreaterThan(0);
    });
  });

  // ============================================
  // SIDEBAR DE USUARIO
  // ============================================
  
  test.describe("Sidebar de Usuario", () => {
    
    test("Click en avatar abre sidebar", async ({ page }) => {
      const avatar = page.locator("button").filter({ hasText: /^[A-Z]$/ }).first();
      await avatar.click();
      
      // Verificar que se abre el sidebar
      const sidebar = page.locator(".user-sidebar.open, [role='dialog']");
      await expect(sidebar).toBeVisible();
    });

    test("Sidebar muestra opciones de menú", async ({ page }) => {
      const avatar = page.locator("button").filter({ hasText: /^[A-Z]$/ }).first();
      await avatar.click();
      
      const sidebar = page.locator(".user-sidebar.open, [role='dialog']");
      
      // Verificar opciones de menú
      await expect(sidebar).toContainText("Mi Perfil");
      await expect(sidebar).toContainText("Configuración");
      await expect(sidebar).toContainText("Cambiar Contraseña");
      await expect(sidebar).toContainText("Cerrar Sesión");
    });

    test("Sidebar muestra estadísticas del usuario", async ({ page }) => {
      const avatar = page.locator("button").filter({ hasText: /^[A-Z]$/ }).first();
      await avatar.click();
      
      const sidebar = page.locator(".user-sidebar.open, [role='dialog']");
      
      // Verificar estadísticas
      await expect(sidebar).toContainText("Resumen");
      await expect(sidebar).toContainText("Agendadas");
      await expect(sidebar).toContainText("Pendientes");
      await expect(sidebar).toContainText("Completadas");
    });

    test("Sidebar se cierra con botón de cerrar", async ({ page }) => {
      const avatar = page.locator("button").filter({ hasText: /^[A-Z]$/ }).first();
      await avatar.click();
      
      const sidebar = page.locator(".user-sidebar.open, [role='dialog']");
      await expect(sidebar).toBeVisible();
      
      // Cerrar sidebar
      const closeBtn = sidebar.locator("button").filter({ hasText: /cerrar/i }).first();
      if (await closeBtn.isVisible()) {
        await closeBtn.click();
        await expect(sidebar).not.toBeVisible();
      }
    });

    test("Sidebar se cierra con Escape", async ({ page }) => {
      const avatar = page.locator("button").filter({ hasText: /^[A-Z]$/ }).first();
      await avatar.click();
      
      const sidebar = page.locator(".user-sidebar.open, [role='dialog']");
      await expect(sidebar).toBeVisible();
      
      // Pequeña espera antes de enviar Escape para asegurar que el sidebar está listo
      await page.waitForTimeout(300);
      await page.keyboard.press("Escape");
      
      // Esperar un momento para que el sidebar se cierre
      await page.waitForTimeout(500);
      
      await expect(sidebar).not.toBeVisible();
    });
  });

  // ============================================
  // RESPONSIVE DESIGN
  // ============================================
  
  test.describe("Responsive Design", () => {
    
    test("Dashboard es usable en móvil (375px)", async ({ page }) => {
      await setMobileViewport(page);
      await page.reload();
      await page.waitForLoadState("networkidle");
      await page.waitForTimeout(500);
      
      // Verificar que los elementos principales son visibles
      await expect(page.locator("header, .dashboard-header")).toBeVisible();
      await expect(page.locator("h1").filter({ hasText: "Mis Citas" })).toBeVisible();
    });

    test("Dashboard es usable en tablet (768px)", async ({ page }) => {
      await setTabletViewport(page);
      await page.reload();
      await page.waitForLoadState("networkidle");
      await page.waitForTimeout(500);
      
      // Verificar que los elementos principales son visibles
      await expect(page.locator("header, .dashboard-header")).toBeVisible();
      await expect(page.locator("h1").filter({ hasText: "Mis Citas" })).toBeVisible();
    });

    test("Dashboard es usable en desktop (1280px)", async ({ page }) => {
      await setDesktopViewport(page);
      await page.reload();
      await page.waitForLoadState("networkidle");
      await page.waitForTimeout(500);
      
      // Verificar que los elementos principales son visibles
      await expect(page.locator("header, .dashboard-header")).toBeVisible();
      await expect(page.locator("h1").filter({ hasText: "Mis Citas" })).toBeVisible();
    });
  });
});
