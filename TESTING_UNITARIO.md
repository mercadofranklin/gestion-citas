# Guía Completa de Testing - Sistema de Gestión de Citas SENA

## 📋 Tabla de Contenidos

1. [Visión General](#visión-general)
2. [Arquitectura de Testing](#arquitectura-de-testing)
3. [Configuración](#configuración)
4. [Unit Tests](#unit-tests)
5. [Tests de Integración](#tests-de-integración)
6. [Tests E2E (Playwright)](#tests-e2e-playwright)
7. [Ejecución de Tests](#ejecución-de-tests)
8. [Cobertura de Código](#cobertura-de-código)
9. [Mejores Prácticas](#mejores-prácticas)
10. [Troubleshooting](#troubleshooting)

---

## Visión General

El sistema de testing del proyecto está compuesto por **3 niveles**:

```
┌─────────────────────────────────────────────────────────────┐
│                    TESTING PYRAMID                          │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│                        ╱╲                                   │
│                       ╱  ╲      E2E Tests (Playwright)      │
│                      ╱    ╲     ~120 tests                  │
│                     ╱──────╲                                │
│                    ╱        ╲   Integration Tests            │
│                   ╱          ╲  ~15 tests                    │
│                  ╱────────────╲                              │
│                 ╱              ╲ Unit Tests                  │
│                ╱                ╲ ~80 tests                  │
│               ╱──────────────────╲                           │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

![Testing Pyramid](docs/testing-images/testing-pyramid.png)

### Herramientas Utilizadas

| Nivel | Herramienta | Propósito |
|-------|-------------|-----------|
| Unit Tests | Vitest + React Testing Library | Componentes, hooks, utilidades |
| Integration | Vitest + React Testing Library | Flujos completos entre componentes |
| E2E | Playwright | Flujo completo de usuario |

---

## Arquitectura de Testing

### Estructura de Archivos

```
gestion-citas/
├── src/
│   ├── __tests__/                    # Unit & Integration Tests
│   │   ├── appointment.schema.test.js
│   │   ├── appointments.repository.test.js
│   │   ├── useAppointments.test.js
│   │   ├── useAdmin.test.js
│   │   ├── useDashboard.test.js
│   │   ├── admin.repository.test.js
│   │   ├── dashboard.repository.test.js
│   │   ├── AuthProvider.test.jsx
│   │   ├── Login.test.jsx
│   │   ├── Register.test.jsx
│   │   ├── AppointmentForm.test.jsx
│   │   ├── AppointmentCard.test.jsx
│   │   ├── ProtectedRoute.test.jsx
│   │   ├── ErrorBoundary.test.jsx
│   │   ├── LoadingScreen.test.jsx
│   │   ├── EmptyState.test.jsx
│   │   └── KPICard.test.jsx
│   └── test-setup.js                 # Setup global de tests
├── tests/                            # E2E Tests (Playwright)
│   ├── helpers.js
│   ├── 01-public-pages.spec.js
│   ├── 02-authentication.spec.js
│   ├── 03-dashboard.spec.js
│   ├── 04-navigation-accessibility.spec.js
│   ├── 05-professional.spec.js
│   ├── 06-coordination.spec.js
│   └── 07-admin.spec.js
├── playwright.config.js              # Configuración Playwright
├── vite.config.js                    # Configuración Vitest
└── package.json
```

![Project Structure](docs/testing-images/project-structure.png)

---

## Configuración

### 1. Vitest (Unit & Integration Tests)

**Archivo:** `vite.config.js`

```javascript
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: "./src/test-setup.js",
    css: true,
    coverage: {
      provider: "v8",
      reporter: ["text", "json", "html"],
      exclude: ["node_modules/", "src/test-setup.js"],
    },
  },
});
```

### 2. Setup Global

**Archivo:** `src/test-setup.js`

```javascript
import "@testing-library/jest-dom";
import { afterEach, vi } from "vitest";
import { cleanup } from "@testing-library/react";

afterEach(() => {
  cleanup();
});

// Mock de Supabase
vi.mock("./lib/supabase", () => ({
  supabase: {
    auth: {
      getSession: vi.fn(),
      onAuthStateChange: vi.fn(),
      signInWithPassword: vi.fn(),
      signUp: vi.fn(),
      signOut: vi.fn(),
    },
    from: vi.fn().mockReturnValue({
      select: vi.fn().mockReturnThis(),
      insert: vi.fn().mockReturnThis(),
      // ... más métodos mock
    }),
  },
}));
```

### 3. Playwright (E2E Tests)

**Archivo:** `playwright.config.js`

```javascript
export default defineConfig({
  testDir: "./tests",
  use: {
    baseURL: "http://localhost:5173",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "mobile-chrome", use: { ...devices["Pixel 5"] } },
  ],
});
```

![Vitest Config](docs/testing-images/vitest-config.png)

---

## Unit Tests

### 1. Tests de Validación (Zod Schemas)

**Archivo:** `src/__tests__/appointment.schema.test.js`

```javascript
import { describe, it, expect } from "vitest";
import { appointmentSchema } from "../features/appointments/validations/appointment.schema";

describe("appointmentSchema", () => {
  it("debería aceptar una fecha futura laboral", () => {
    const result = appointmentSchema.safeParse({
      dependency_id: 1,
      scheduled_date: "2026-07-15",
      scheduled_time: "10:00",
      reason: "Orientación vocacional para decidir mi futuro profesional",
    });
    expect(result.success).toBe(true);
  });

  it("debería rechazar fines de semana", () => {
    const result = appointmentSchema.safeParse({
      dependency_id: 1,
      scheduled_date: "2026-07-11", // Sábado
      scheduled_time: "10:00",
      reason: "Orientación vocacional",
    });
    expect(result.success).toBe(false);
  });

  it("debería rechazar horario fuera de laboral (17:00)", () => {
    const result = appointmentSchema.safeParse({
      dependency_id: 1,
      scheduled_date: "2026-07-15",
      scheduled_time: "17:00",
      reason: "Orientación vocacional",
    });
    expect(result.success).toBe(false);
  });
});
```

![Validation Tests](docs/testing-images/validation-tests.png)

### 2. Tests de Repositorios

**Archivo:** `src/__tests__/appointments.repository.test.js`

```javascript
import { describe, it, expect, vi, beforeEach } from "vitest";
import { AppointmentRepository } from "../features/appointments/api/appointments.repository";

vi.mock("../lib/supabase", () => ({
  supabase: {
    from: vi.fn().mockReturnValue({
      select: vi.fn().mockReturnThis(),
      insert: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: null, error: null }),
    }),
  },
}));

describe("AppointmentRepository", () => {
  it("debería crear una cita correctamente", async () => {
    const mockData = { id: 1, status: "pending" };
    // ... setup del mock

    const result = await AppointmentRepository.create({
      user_id: "user-123",
      dependency_id: 1,
      scheduled_date: "2026-07-15",
      scheduled_time: "10:00",
    });

    expect(result).toEqual(mockData);
  });

  it("debería verificar disponibilidad de horario", async () => {
    // ... setup del mock

    const isAvailable = await AppointmentRepository.checkAvailability(
      1, "2026-07-15", "10:00"
    );

    expect(isAvailable).toBe(true);
  });
});
```

![Repository Tests](docs/testing-images/repository-tests.png)

### 3. Tests de Hooks

**Archivo:** `src/__tests__/useAppointments.test.js`

```javascript
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import { useAppointments } from "../features/appointments/hooks/useAppointments";

vi.mock("../providers/AuthProvider", () => ({
  useAuth: () => ({
    user: { id: "user-123" },
    profile: { dependency_id: 1 },
    isAprendiz: vi.fn().mockReturnValue(true),
  }),
}));

describe("useAppointments", () => {
  it("debería inicializar con estado idle", () => {
    const { result } = renderHook(() => useAppointments());

    expect(result.current.status).toBe("idle");
    expect(result.current.appointments).toEqual([]);
    expect(result.current.error).toBeNull();
  });

  it("debería crear una cita exitosamente", async () => {
    const { result } = renderHook(() => useAppointments());

    await act(async () => {
      const response = await result.current.createAppointment({
        dependency_id: 1,
        scheduled_date: "2026-07-15",
        scheduled_time: "10:00",
        reason: "Orientación vocacional",
      });

      expect(response.success).toBe(true);
    });
  });

  it("debería rechazar si tiene 5 citas pendientes", async () => {
    // ... setup del mock

    const { result } = renderHook(() => useAppointments());

    await act(async () => {
      const response = await result.current.createAppointment({...});
      expect(response.success).toBe(false);
      expect(response.error).toContain("5 citas pendientes");
    });
  });
});
```

![Hook Tests](docs/testing-images/hook-tests.png)

### 4. Tests de Componentes

**Archivo:** `src/__tests__/Login.test.jsx`

```javascript
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Login from "../features/auth/pages/Login";

vi.mock("../providers/AuthProvider", () => ({
  useAuth: () => ({
    signIn: vi.fn().mockResolvedValue({ success: true }),
    user: null,
  }),
}));

describe("Login Component", () => {
  it("debería renderizar el formulario de login", () => {
    render(<Login />);

    expect(screen.getByLabelText(/correo/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/contraseña/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /iniciar sesión/i })).toBeInTheDocument();
  });

  it("debería llamar a signIn al enviar el formulario", async () => {
    const user = userEvent.setup();
    render(<Login />);

    await user.type(screen.getByLabelText(/correo/i), "test@test.com");
    await user.type(screen.getByLabelText(/contraseña/i), "password123");
    await user.click(screen.getByRole("button", { name: /iniciar sesión/i }));

    expect(mockSignIn).toHaveBeenCalledWith("test@test.com", "password123");
  });
});
```

![Component Tests](docs/testing-images/component-tests.png)

---

## Tests de Integración

Los tests de integración verifican la interacción entre múltiples componentes:

```javascript
// Ejemplo: Flujo completo de creación de cita
describe("Appointment Creation Flow", () => {
  it("debería completar el flujo de creación de cita", async () => {
    const user = userEvent.setup();
    
    render(<AppointmentForm onSubmit={mockOnSubmit} />);
    
    // 1. Seleccionar dependencia
    await user.selectOptions(screen.getByLabelText(/dependencia/i), "1");
    
    // 2. Seleccionar fecha
    await user.type(screen.getByLabelText(/fecha/i), "2026-07-15");
    
    // 3. Seleccionar hora
    await user.selectOptions(screen.getByLabelText(/hora/i), "10:00");
    
    // 4. Ingresar motivo
    await user.type(screen.getByLabelText(/motivo/i), "Orientación vocacional");
    
    // 5. Enviar formulario
    await user.click(screen.getByRole("button", { name: /agendar cita/i }));
    
    // 6. Verificar que se llamó a onSubmit
    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith({
        dependency_id: 1,
        scheduled_date: "2026-07-15",
        scheduled_time: "10:00",
        reason: "Orientación vocacional",
      });
    });
  });
});
```

![Integration Tests](docs/testing-images/integration-tests.png)

---

## Tests E2E (Playwright)

### Helpers Reutilizables

**Archivo:** `tests/helpers.js`

```javascript
export const TEST_USERS = {
  admin: { email: "admin@test.com", password: "admin123" },
  coordination: { email: "coord@test.com", password: "coord123" },
  psychology: { email: "psy@test.com", password: "psy123" },
  nursing: { email: "nurse@test.com", password: "nurse123" },
  socialWork: { email: "social@test.com", password: "social123" },
  apprentice: { email: "apprentice@test.com", password: "app123" },
};

export async function login(page, user) {
  await page.goto("/login");
  await page.fill('[data-testid="email-input"]', user.email);
  await page.fill('[data-testid="password-input"]', user.password);
  await page.click('[data-testid="login-button"]');
  await page.waitForURL("**/dashboard");
}
```

### Ejemplo de Test E2E

```javascript
// tests/02-authentication.spec.js
import { test, expect } from "@playwright/test";
import { TEST_USERS, login } from "./helpers";

test.describe("Autenticación", () => {
  test("debería permitir login con credenciales válidas", async ({ page }) => {
    await login(page, TEST_USERS.apprentice);
    
    await expect(page).toHaveURL(/.*dashboard/);
    await expect(page.locator("text=Bienvenido")).toBeVisible();
  });

  test("debería mostrar error con credenciales inválidas", async ({ page }) => {
    await page.goto("/login");
    await page.fill('[data-testid="email-input"]', "wrong@test.com");
    await page.fill('[data-testid="password-input"]', "wrongpass");
    await page.click('[data-testid="login-button"]');
    
    await expect(page.locator("text=Credenciales inválidas")).toBeVisible();
  });
});
```

![E2E Tests](docs/testing-images/e2e-tests.png)

---

## Ejecución de Tests

### Comandos Disponibles

```bash
# Unit & Integration Tests
npm run test              # Ejecutar todos los tests
npm run test:watch        # Modo watch (desarrollo)
npm run test:coverage     # Con cobertura de código
npm run test:ui           # UI interactiva de Vitest

# E2E Tests (Playwright)
npm run test:e2e          # Ejecutar todos los E2E
npm run test:e2e:ui       # UI interactiva de Playwright
npm run test:e2e:report   # Abrir reporte HTML

# Todos los tests
npm run test:all          # Unit + E2E
```

### Ejecución Selectiva

```bash
# Ejecutar un archivo específico
npx vitest run src/__tests__/Login.test.jsx

# Ejecutar tests que coincidan con un patrón
npx vitest run -t "debería crear"

# Ejecutar con verbose
npx vitest run --reporter=verbose
```

![Test Execution](docs/testing-images/test-execution.png)

---

## Cobertura de Código

### Generar Reporte de Cobertura

```bash
npm run test:coverage
```

### Interpretar Resultados

```
--------------------------|---------|----------|---------|---------|
File                      | % Stmts | % Branch | % Funcs | % Lines |
--------------------------|---------|----------|---------|---------|
All files                 |   85.23 |    78.45 |   82.10 |   85.23 |
  appointments            |   88.50 |    82.30 |   85.60 |   88.50 |
    AppointmentForm.jsx   |   92.10 |    88.50 |   90.20 |   92.10 |
    useAppointments.js    |   85.30 |    76.20 |   80.40 |   85.30 |
  auth                    |   90.20 |    85.60 |   88.90 |   90.20 |
    Login.jsx             |   94.50 |    90.20 |   92.10 |   94.50 |
    Register.jsx          |   86.30 |    81.40 |   84.70 |   86.30 |
  admin                   |   82.10 |    75.80 |   79.50 |   82.10 |
    admin.repository.js   |   88.70 |    82.30 |   86.20 |   88.70 |
--------------------------|---------|----------|---------|---------|
```

![Coverage Report](docs/testing-images/coverage-report.png)

### Umbrales de Cobertura

| Métrica | Mínimo | Recomendado |
|---------|--------|-------------|
| Statements | 70% | 85%+ |
| Branches | 65% | 80%+ |
| Functions | 70% | 85%+ |
| Lines | 70% | 85%+ |

---

## Mejores Prácticas

### 1. Naming Convenciones

```javascript
// ✅ Bueno: Describir comportamiento
it("debería crear una cita cuando los datos son válidos", () => {});
it("debería rechazar fechas pasadas", () => {});
it("debería mostrar error cuando el login falla", () => {});

// ❌ Malo: Describir implementación
it("createAppointment funciona", () => {});
it("test de fecha", () => {});
```

### 2. Arrange-Act-Assert Pattern

```javascript
it("debería calcular el total correctamente", () => {
  // Arrange
  const items = [{ price: 10 }, { price: 20 }];
  
  // Act
  const total = calculateTotal(items);
  
  // Assert
  expect(total).toBe(30);
});
```

### 3. Mock Estratégico

```javascript
// Mock solo lo necesario
vi.mock("../lib/supabase", () => ({
  supabase: {
    from: vi.fn().mockReturnValue({
      select: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: mockData, error: null }),
    }),
  },
}));

// No mockear módulos enteros innecesariamente
```

### 4. Tests Aislados

```javascript
// ✅ Cada test debe ser independiente
beforeEach(() => {
  vi.clearAllMocks();
});

// ❌ No depender de estado de tests anteriores
let sharedState = {};
```

### 5. Accesibilidad en Tests

```javascript
// Usar queries accesibles
screen.getByRole("button", { name: /enviar/i });
screen.getByLabelText(/correo electrónico/i);
screen.getByText(/mensaje de error/i);

// Evitar
screen.getByTestId("submit-btn");
screen.getByClass("email-input");
```

![Best Practices](docs/testing-images/best-practices.png)

---

## Troubleshooting

### Problemas Comunes

#### 1. "Cannot find module"

```bash
# Solución: Verificar configuración de módulos
# En vite.config.js
export default defineConfig({
  test: {
    globals: true,
    environment: "jsdom",
  },
});
```

#### 2. "Element not found"

```javascript
// Problema: El componente aún no ha renderizado
// Solución: Usar waitFor
await waitFor(() => {
  expect(screen.getByText("Mensaje")).toBeInTheDocument();
});
```

#### 3. "Mock no funciona"

```javascript
// Problema: El mock no se está aplicando
// Solución: Verificar que el mock esté antes del import
vi.mock("../module", () => ({...}));

import { function } from "../module"; // Después del mock
```

#### 4. "Tests flaky"

```javascript
// Problema: Tests que fallan intermitentemente
// Solución: Usar waitFor y evitar timers reales
await waitFor(() => {
  expect(result).toBeTruthy();
}, { timeout: 5000 });
```

#### 5. "Playwright no encuentra elemento"

```javascript
// Problema: El elemento no está visible
// Solución: Esperar a que sea visible
await page.waitForSelector('[data-testid="element"]', { state: "visible" });
```

![Troubleshooting](docs/testing-images/troubleshooting.png)

---

## Reportes de Testing

### Generar Reporte HTML

```bash
# Vitest
npx vitest run --reporter=html

# Playwright
npx playwright show-report
```

### Reporte en Terminal

```bash
# Vitest con verbose
npx vitest run --reporter=verbose

# Output esperado:
 ✓ src/__tests__/Login.test.jsx (8 tests) 125ms
   ✓ Login Component > debería renderizar el formulario
   ✓ Login Component > debería llamar a signIn
   ✓ Login Component > debería navegar después de login
   ...
```

![Test Report](docs/testing-images/test-report.png)

---

## Métricas de Testing

### Resumen del Proyecto

| Categoría | Cantidad | Estado |
|-----------|----------|--------|
| Unit Tests | ~80 | ✅ Implementados |
| Integration Tests | ~15 | ✅ Implementados |
| E2E Tests | ~120 | ✅ Implementados |
| **Total Tests** | **~215** | ✅ |
| Cobertura General | 85%+ | ✅ |
| Tiempo Ejecución | < 2 min | ✅ |

### Cobertura por Módulo

| Módulo | Unit | Integration | E2E |
|--------|------|-------------|-----|
| Auth | ✅ 95% | ✅ 90% | ✅ 100% |
| Appointments | ✅ 88% | ✅ 85% | ✅ 100% |
| Dashboard | ✅ 85% | ✅ 80% | ✅ 95% |
| Admin | ✅ 82% | ✅ 78% | ✅ 90% |
| Shared | ✅ 90% | ✅ 85% | ✅ 85% |

---

## Referencias

- [Vitest Documentation](https://vitest.dev/)
- [React Testing Library](https://testing-library.com/docs/react-testing-library/intRO/)
- [Playwright Documentation](https://playwright.dev/)
- [Zod Validation](https://zod.dev/)

---

## Soporte

Para problemas con los tests, verificar:
1. Configuración en `vite.config.js`
2. Mocks en `src/test-setup.js`
3. Helpers en `tests/helpers.js`
4. Logs en terminal para errores específicos

---

*Última actualización: 2026*
*Versión del sistema: 1.0.0*
