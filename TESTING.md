# Documentación de Testing — Sistema de Gestión de Citas SENA

**Versión:** 2.0  
**Fecha:** Julio 2026

---

## 1. Estrategia de Testing

El sistema utiliza una estrategia de testing de **3 niveles**:

| Nivel | Tipo | Herramienta | Cobertura |
|-------|------|-------------|-----------|
| **Nivel 1** | Unitarios | Vitest | Hooks, utilidades, esquemas |
| **Nivel 2** | Integración | Vitest + Testing Library | Componentes React |
| **Nivel 3** | E2E | Playwright | Flujos completos de usuario |

---

## 2. Testing Unitario (Vitest)

### 2.1 Configuración

**Archivo:** `vite.config.js`

```javascript
test: {
  globals: true,
  environment: 'jsdom',
  setupFiles: './src/test-setup.jsx',
  css: true,
}
```

### 2.2 Archivos de Test

| Archivo | Descripción | Líneas |
|---------|-------------|--------|
| `useAppointments.test.js` | Tests del hook de citas | ~150 |
| `appointment.schema.test.js` | Tests de validación Zod | ~100 |
| `ErrorBoundary.test.jsx` | Tests del ErrorBoundary | ~50 |

### 2.3 Comandos

```bash
# Ejecutar todos los tests unitarios
npm run test

# Ejecutar en modo watch
npm run test:watch

# Ejecutar con cobertura
npm run test:coverage

# Ejecutar con interfaz visual
npm run test:ui
```

### 2.4 Ejemplo de Test

```javascript
import { describe, it, expect } from 'vitest';
import { appointmentSchema } from './appointment.schema';

describe('appointmentSchema', () => {
  it('debería rechazar fechas en fin de semana', () => {
    const result = appointmentSchema.safeParse({
      dependency_id: 1,
      scheduled_date: '2026-07-12', // Sábado
      scheduled_time: '10:00',
      reason: 'Consulta de bienestar general',
    });
    expect(result.success).toBe(false);
  });

  it('debería aceptar fechas laborales válidas', () => {
    const result = appointmentSchema.safeParse({
      dependency_id: 1,
      scheduled_date: '2026-07-13', // Lunes
      scheduled_time: '10:00',
      reason: 'Consulta de bienestar general',
    });
    expect(result.success).toBe(true);
  });
});
```

---

## 3. Testing E2E (Playwright)

### 3.1 Configuración

**Archivo:** `playwright.config.js`

```javascript
export default {
  testDir: './tests',
  timeout: 30000,
  retries: 2,
  use: {
    baseURL: 'http://localhost:5173',
    screenshot: 'only-on-failure',
    trace: 'on-first-retry',
  },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
  ],
};
```

### 3.2 Archivos de Test

| Archivo | Descripción | Tests |
|---------|-------------|-------|
| `01-public-pages.spec.js` | Páginas públicas (login, register, 404) | 8 |
| `02-authentication.spec.js` | Flujo de autenticación | 6 |
| `03-dashboard.spec.js` | Dashboard del aprendiz | 5 |
| `04-navigation-accessibility.spec.js` | Navegación y accesibilidad | 7 |
| `05-professional.spec.js` | Panel de profesionales | 6 |
| `06-coordination.spec.js` | Panel de coordinación | 4 |
| `07-admin.spec.js` | Panel de administración | 8 |

**Total:** 44 tests E2E

### 3.3 Comandos

```bash
# Ejecutar todos los tests E2E
npm run test:e2e

# Ejecutar con interfaz visual
npm run test:e2e:ui

# Ver reporte de resultados
npm run test:e2e:report

# Instalar navegadores
npm run test:install
```

### 3.4 Ejemplo de Test

```javascript
import { test, expect } from '@playwright/test';

test.describe('Autenticación', () => {
  test('debería mostrar formulario de login', async ({ page }) => {
    await page.goto('/login');
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
    await expect(page.getByRole('button', { name: /entrar/i })).toBeVisible();
  });

  test('debería mostrar error con credenciales inválidas', async ({ page }) => {
    await page.goto('/login');
    await page.fill('input[type="email"]', 'invalido@email.com');
    await page.fill('input[type="password"]', 'wrongpassword');
    await page.getByRole('button', { name: /entrar/i }).click();
    await expect(page.getByText(/error/i)).toBeVisible();
  });
});
```

---

## 4. Cobertura de Tests

### 4.1 Cobertura Actual

| Componente | Cobertura | Estado |
|------------|-----------|--------|
| Hooks (useAppointments) | 85% | ✅ |
| Esquemas (Zod) | 95% | ✅ |
| Componentes UI | 70% | ⚠️ |
| Repositorios | 60% | ⚠️ |
| Flujos E2E | 90% | ✅ |

### 4.2 Ejecutar Cobertura

```bash
# Generar reporte de cobertura
npm run test:coverage

# Abrir reporte HTML
open coverage/index.html
```

---

## 5. CI/CD

### 5.1 GitHub Actions

```yaml
name: Testing
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - run: npm ci
      - run: npm run lint
      - run: npm run test
      - run: npx playwright install --with-deps
      - run: npm run test:e2e
```

---

## 6. Buenas Prácticas

1. **Escribir tests antes del código** (TDD cuando sea posible)
2. **Un test por comportamiento** — cada test debe verificar una única funcionalidad
3. **Nombres descriptivos** — usar `describe` y `it` con nombres claros
4. **Evitar dependencias entre tests** — cada test debe ser independiente
5. **Usar data-testid** para selects estables en E2E
6. **Mockear llamadas a API** en tests unitarios
7. **Capturar screenshots** en fallos E2E

---

## 7. Troubleshooting

| Problema | Solución |
|----------|----------|
| `playwright not found` | Ejecutar `npx playwright install` |
| `test timeout` | Aumentar timeout en playwright.config.js |
| `element not found` | Verificar selectores, usar data-testid |
| `flaky tests` | Agregar waitForLoadState o retries |
| `coverage low` | Identificar ramas no cubiertas con `npm run test:coverage` |

---

**Documento generado automáticamente — Sistema de Gestión de Citas SENA v2.0**
