# Manual Técnico — Sistema de Gestión de Citas SENA

**Versión:** 1.0  
**Fecha:** Julio 2026  
**Stack:** React 19 + Vite 8 + Supabase + Playwright

---

## 1. Stack Tecnológico

### 1.1 Dependencias de Producción

| Paquete | Versión | Función |
|---------|---------|---------|
| `react` / `react-dom` | ^19.2.4 | Framework de UI |
| `react-router-dom` | ^7.14.0 | Enrutamiento SPA |
| `@supabase/supabase-js` | ^2.103.0 | Cliente Supabase (Auth + DB) |
| `react-hook-form` | ^7.72.1 | Manejo de formularios |
| `@hookform/resolvers` | ^5.2.2 | Integración Zod + RHF |
| `zod` | ^4.3.6 | Validación de esquemas |
| `date-fns` | ^4.1.0 | Utilidades de fecha |
| `lucide-react` | ^1.8.0 | Iconografía |
| `recharts` | ^3.8.1 | Gráficas (barras, líneas, donut) |
| `sonner` | ^2.0.7 | Notificaciones toast |
| `docx` | ^9.7.1 | Generación de documentos Word |
| `pdfnative` | ^1.4.0 | Generación de PDF |

### 1.2 Dependencias de Desarrollo

| Paquete | Versión | Función |
|---------|---------|---------|
| `vite` | ^8.0.4 | Bundler y dev server |
| `@vitejs/plugin-react` | ^6.0.1 | Plugin React para Vite |
| `eslint` | ^9.39.4 | Linting |
| `eslint-plugin-react-hooks` | ^7.0.1 | Reglas React Hooks |
| `eslint-plugin-react-refresh` | ^0.5.2 | Reglas React Refresh |
| `@playwright/test` | ^1.60.0 | Testing E2E |
| `globals` | ^17.4.0 | Globales ESLint |

---

## 2. Arquitectura del Sistema

### 2.1 Patrones de Arquitectura

El proyecto sigue un enfoque **feature-based** con los siguientes patrones:

| Patrón | Implementación |
|--------|----------------|
| **Repository Pattern** | Clases estáticas que encapsulan acceso a datos Supabase |
| **Custom Hooks** | Hooks que encapsulan lógica de estado y negocio |
| **RBAC** | Control de acceso basado en roles (Role-Based Access Control) |
| **Context Provider** | AuthProvider con React Context para estado global de auth |
| **Lazy Loading** | Code splitting por ruta con React.lazy() |
| **Design System** | CSS Custom Properties con tokens (variables.css) |

### 2.2 Estructura de Directorios

```
gestion-citas/
├── src/
│   ├── main.jsx                          # Entry point
│   ├── App.jsx                           # Delega a AppRoutes
│   │
│   ├── lib/
│   │   └── supabase.js                   # Cliente Supabase
│   │
│   ├── providers/
│   │   └── AuthProvider.jsx              # Context + RBAC (250 líneas)
│   │
│   ├── routes/
│   │   ├── AppRoutes.jsx                 # Rutas con lazy loading
│   │   └── ProtectedRoute.jsx            # Guard de rutas
│   │
│   ├── features/
│   │   ├── auth/pages/                   # Login, Register, ForgotPassword, ResetPassword
│   │   ├── appointments/
│   │   │   ├── pages/                    # Dashboards por dependencia
│   │   │   ├── components/               # AppointmentForm, Card, ReportGenerator
│   │   │   ├── hooks/                    # useAppointments, useReports
│   │   │   ├── api/                      # AppointmentRepository
│   │   │   └── validations/             # appointment.schema.js (Zod)
│   │   ├── dashboard/
│   │   │   ├── pages/                    # CoordinationDashboard
│   │   │   ├── components/               # KPICard, ProfessionalTable, Charts
│   │   │   └── api/                      # dashboard.repository.js, useDashboard
│   │   └── admin/
│   │       ├── pages/                    # AdminDashboard
│   │       ├── components/               # 8 componentes de admin
│   │       ├── hooks/                    # useAdmin
│   │       └── api/                      # AdminRepository
│   │
│   └── shared/
│       ├── components/                   # UI reutilizable
│       │   ├── Sidebar/                  # Sidebar.jsx + subcomponentes
│       │   ├── AuthLayout.jsx            # Layout de autenticación
│       │   ├── UserAvatar.jsx            # Avatar con iniciales
│       │   ├── UserSidebar.jsx           # Sidebar de usuario
│       │   ├── SearchSidebar.jsx         # Sidebar de búsqueda/filtros
│       │   ├── Skeleton.jsx              # Loading skeleton
│       │   ├── EmptyState.jsx            # Estado vacío
│       │   ├── ErrorBoundary.jsx         # Error boundary (class component)
│       │   ├── LoadingScreen.jsx         # Pantalla de carga
│       │   └── Unauthorized.jsx          # Página 403
│       ├── styles/                       # 16 archivos CSS
│       │   ├── variables.css             # Design tokens (145 líneas)
│       │   ├── global.css                # Reset + estilos base
│       │   ├── tokens.json               # Tokens en formato JSON
│       │   ├── cards.css, buttons.css, forms.css, badges.css
│       │   ├── tables.css, dashboard.css, admin.css
│       │   ├── auth.css, auth-layout.css, appointments.css
│       │   ├── professional.css, skeleton.css
│       │   ├── user-sidebar.css, search-sidebar.css
│       │   └── animations.css
│       └── utils/
│           └── audit.js                  # Función logAction()
│
├── tests/                                # Suite E2E (Playwright)
├── docs/
│   ├── images/                          # Capturas originales
│   └── screenshots/                     # Screenshots automatizados (Playwright)
├── dist/                                 # Build de producción
├── manual_usuario.md                     # Este documento
├── manual_tecnico.md                     # Este documento
├── vite.config.js
├── eslint.config.js
└── playwright.config.js
```

---

## 3. Sistema de Autenticación

### 3.1 Cliente Supabase

**Archivo:** `src/lib/supabase.js`

```javascript
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    storage: localStorage,
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
  },
});
```

**Variables de entorno requeridas:**

| Variable | Descripción |
|----------|-------------|
| `VITE_SUPABASE_URL` | URL del proyecto Supabase |
| `VITE_SUPABASE_ANON_KEY` | Clave anónima de Supabase |

### 3.2 AuthProvider

**Archivo:** `src/providers/AuthProvider.jsx` (250 líneas)

El AuthProvider gestiona todo el estado de autenticación usando React Context:

**Estado que maneja:**
- `user` — Objeto de usuario de Supabase Auth
- `profile` — Perfil completo (profiles + roles + dependencies)
- `loading` — Estado de carga inicial de auth
- `profileLoaded` — Indica si el perfil ya fue cargado
- `error` — Mensaje de error de auth

**Métodos disponibles:**

| Método | Descripción |
|--------|-------------|
| `signIn(email, password)` | Iniciar sesión |
| `signUp(email, password, userData)` | Registrar usuario |
| `signOut()` | Cerrar sesión |
| `resetPassword(email)` | Enviar enlace de recuperación |
| `updatePassword(newPassword)` | Actualizar contraseña |

**Funciones de RBAC:**

| Función | Retorna true si el usuario tiene rol |
|---------|--------------------------------------|
| `isAdmin()` | SUPERADMIN |
| `isCoordination()` | COORDINACION o SUPERADMIN |
| `isProfessional()` | PSICOLOGIA, ENFERMERIA o TRABAJO_SOCIAL |
| `isAprendiz()` | APRENDIZ |
| `isPsicologia()` | PSICOLOGIA |
| `isEnfermeria()` | ENFERMERIA |
| `isTrabajoSocial()` | TRABAJO_SOCIAL |
| `hasRole(roles)` | Verificación genérica (acepta string o array) |

**Flujo de eventos Auth:**

```
INITIAL_SESSION → setUser + fetchProfile → setProfileLoaded
SIGNED_IN       → setUser + fetchProfile
SIGNED_OUT      → setUser(null) + setProfile(null)
```

El perfil se obtiene de la tabla `profiles` con joins a `roles` y `dependencies`. Si el perfil no existe, se crea automáticamente con `upsert`. Si el `role_id` del `user_metadata` difiere del perfil, se actualiza.

### 3.3 ProtectedRoute

**Archivo:** `src/routes/ProtectedRoute.jsx`

```jsx
export function ProtectedRoute({ children, requiredRoles = null, fallback = "/login" }) {
  const { user, profile, loading, profileLoaded, hasRole } = useAuth();
  const location = useLocation();

  if (loading && !profileLoaded && !user) return <LoadingScreen />;
  if (!user) return <Navigate to={fallback} state={{ from: location }} replace />;
  if (!profile) return <Navigate to={fallback} replace />;
  if (requiredRoles && !hasRole(requiredRoles)) return <Navigate to="/unauthorized" replace />;

  return children;
}
```

---

## 4. Sistema de Rutas

### 4.1 Configuración de Rutas

**Archivo:** `src/routes/AppRoutes.jsx`

Todas las páginas usan `React.lazy()` para code splitting:

```javascript
// Públicas
const Login = lazy(() => import("../features/auth/pages/Login"));
const Register = lazy(() => import("../features/auth/pages/Register"));
const ForgotPassword = lazy(() => import("../features/auth/pages/ForgotPassword"));
const ResetPassword = lazy(() => import("../features/auth/pages/ResetPassword"));
const Unauthorized = lazy(() => import("../shared/components/Unauthorized"));

// Privadas
const AprendizDashboard = lazy(() => import("../features/appointments/pages/AprendizDashboard"));
const PsychologyDashboard = lazy(() => import("../features/appointments/pages/PsychologyDashboard"));
const NursingDashboard = lazy(() => import("../features/appointments/pages/NursingDashboard"));
const SocialWorkDashboard = lazy(() => import("../features/appointments/pages/SocialWorkDashboard"));
const CoordinationDashboard = lazy(() => import("../features/dashboard/pages/CoordinationDashboard"));
const AdminDashboard = lazy(() => import("../features/admin/pages/AdminDashboard"));
```

### 4.2 Tabla de Rutas

| Ruta | Componente | Roles Permitidos |
|------|-----------|-----------------|
| `/login` | Login | Público |
| `/register` | Register | Público |
| `/recuperar` | ForgotPassword | Público |
| `/reset-password` | ResetPassword | Público |
| `/unauthorized` | Unauthorized | Público |
| `/dashboard` | AprendizDashboard | APRENDIZ |
| `/psychology` | PsychologyDashboard | PSICOLOGIA |
| `/nursing` | NursingDashboard | ENFERMERIA |
| `/social-work` | SocialWorkDashboard | TRABAJO_SOCIAL |
| `/coordination` | CoordinationDashboard | COORDINACION, SUPERADMIN |
| `/admin` | AdminDashboard | SUPERADMIN |
| `/` | HomeRedirect | Redirige según rol |
| `*` | 404 | — |

### 4.3 HomeRedirect

El componente `HomeRedirect` en `AppRoutes.jsx` redirige al usuario al dashboard correspondiente según su rol:

```
isAdmin()       → /admin
isCoordination() → /coordination
isPsicologia()  → /psychology
isEnfermeria()  → /nursing
isTrabajoSocial() → /social-work
default         → /dashboard (aprendiz)
```

---

## 5. Repository Pattern

### 5.1 AppointmentRepository

**Archivo:** `src/features/appointments/api/appointments.repository.js` (129 líneas)

Clase estática que encapsula todas las operaciones CRUD de citas:

| Método | Descripción |
|--------|-------------|
| `create(data)` | Crear nueva cita |
| `fetch(filters)` | Obtener citas con filtros dinámicos |
| `update(id, updates)` | Actualizar cita |
| `checkAvailability(depId, date, time, excludeId?)` | Verificar disponibilidad de horario |
| `countPending(userId)` | Contar citas pendientes de un usuario |
| `fetchApprenticeHistory(userId, depId)` | Historial de un aprendiz |

**Filtros disponibles en `fetch()`:**
- `userId` — Citas de un usuario específico
- `dependencyId` — Citas de una dependencia
- `professionalId` — Citas de un profesional
- `status` — Filtrar por estado
- `dateFrom` / `dateTo` — Rango de fechas
- `search` — Búsqueda por nombre o documento (ILIKE)
- `documentNumber` / `fullName` — Filtros individuales

### 5.2 AdminRepository

**Archivo:** `src/features/admin/api/admin.repository.js` (678 líneas)

Clase estática con todas las operaciones de administración:

| Método | Descripción |
|--------|-------------|
| `getUsers(filters)` | Lista paginada de usuarios |
| `createUser(data, adminId)` | Crear usuario (auth + perfil) |
| `updateUser(userId, updates, adminId)` | Actualizar usuario |
| `getAuditLogs(filters)` | Logs de auditoría paginados |
| `getConfig()` / `updateConfig(key, value)` | Configuración del sistema |
| `getGlobalStats()` | Estadísticas globales |
| `getUserStats()` | Distribución por rol |
| `getAppointmentStatusStats()` | Citas por estado |
| `getRecentActivity(limit)` | Actividad reciente |
| `getAllAppointments(filters)` | Citas globales con paginación |
| `reassignAppointment(id, profId, adminId)` | Reasignar profesional |
| `cancelAppointment(id, adminId)` | Cancelar cita |
| `getDependencyStats()` | Estadísticas por dependencia |
| `createDependency()`, `updateDependency()`, `deleteDependency()` | CRUD dependencias |
| `getProfessionalsByDependency(depId)` | Profesionales de una dependencia |
| `getAdmins()` | Lista de admin/coordinadores |
| `getAppointmentsByDependency(dateRange)` | Citas agrupadas por dependencia |
| `getMonthlyEvolution(year)` | Evolución mensual de citas |

### 5.3 Auditoría

**Archivo:** `src/shared/utils/audit.js`

Cada operación admin registra en la tabla `audit_logs`:

```javascript
await logAction({
  userId: adminId,
  action: "UPDATE_USER",         // Tipo de acción
  entityType: "user",            // Entidad afectada
  entityId: userId,              // ID de la entidad
  oldData: { ... },              // Datos anteriores
  newData: { ... },              // Datos nuevos
});
```

---

## 6. Hooks Personalizados

### 6.1 useAppointments

**Archivo:** `src/features/appointments/hooks/useAppointments.js` (313 líneas)

Hook principal para la gestión de citas. Expone:

**Estado:**
- `appointments` — Lista de citas
- `status` — Estado de carga granular (IDLE, CREATING, FETCHING, UPDATING, ERROR)
- `error` — Mensaje de error
- `isLoading` / `isCreating` — Booleanos de conveniencia

**Métodos de fetching:**
- `fetchAppointments(filters)` — Fetch con loading state completo
- `fetchAppointmentsSilent(filters)` — Fetch sin loading (para refresh silencioso)
- `fetchMyAppointments(filters)` — Citas de la dependencia del profesional
- `fetchApprenticeHistory(userId, depId)` — Historial de un aprendiz
- `fetchWithSearch(tabFilters)` — Combina filtros de tabs + búsqueda

**Métodos de mutación:**
- `createAppointment(formData)` — Crea cita con validaciones:
  - Verifica límite de 5 citas pendientes (aprendiz)
  - Verifica disponibilidad de horario
- `updateAppointment(id, updates)` — Actualización general
- `updateStatus(id, newStatus, notes?)` — Cambio de estado
- `cancelAppointment(id)` — Cancelación (solo si status=pending)

**Búsqueda con debounce:**
- `searchFilters` — Estado actual de filtros
- `updateSearchFilters(filters)` — Actualiza filtros con debounce de 300ms
- `clearSearchFilters()` — Limpia todos los filtros

### 6.2 useDashboard

**Archivo:** `src/features/dashboard/api/hooks/useDashboard.js`

Hook para el panel de coordinación:
- `kpis` — Métricas clave (total, completadas, tiempo promedio, no shows)
- `byDependency` — Datos agrupados por dependencia
- `monthlyTrend` — Tendencia mensual
- `professionals` — Lista de profesionales con métricas
- `fetchAllMetrics(dateRange)` — Carga todas las métricas
- `exportToCSV(dateRange)` — Exporta datos a CSV

### 6.3 useAdmin

**Archivo:** `src/features/admin/hooks/useAdmin.js`

Hook para el panel de administración con funciones CRUD de usuarios, dependencias, configuración y auditoría.

### 6.4 useReports

**Archivo:** `src/features/appointments/hooks/useReports.js`

Hook para el generador de reportes:
- `reportData` — Datos del reporte generado
- `summary` — Resumen con métricas (total, completadas, activas, etc.)
- `generateReport(filters)` — Genera reporte con filtros
- `exportToCSV(data, filename)` — Exporta a CSV
- `exportToPDF(data, title)` — Exporta a PDF/impresión

---

## 7. Validación de Formularios

### 7.1 Esquema de Citas

**Archivo:** `src/features/appointments/validations/appointment.schema.js`

```javascript
import { z } from "zod";
import { isWeekend, isPast, addDays, startOfDay } from "date-fns";

export const appointmentSchema = z.object({
  dependency_id: z.coerce.number().int().positive("Selecciona una dependencia"),

  scheduled_date: z.string()
    .refine((date) => !isWeekend(new Date(date)), {
      message: "No se agendan citas los fines de semana",
    })
    .refine((date) => !isPast(startOfDay(new Date(date))), {
      message: "No puedes agendar en fechas pasadas",
    })
    .refine((date) => new Date(date) >= startOfDay(addDays(new Date(), 1)), {
      message: "Debes agendar con mínimo 24 horas de anticipación",
    }),

  scheduled_time: z.string()
    .regex(/^([0-9]{2}):([0-9]{2})$/, "Formato de hora inválido")
    .refine((time) => {
      const [hours] = time.split(":").map(Number);
      return hours >= 8 && hours < 17;
    }, { message: "Horario debe ser entre 8:00 AM y 5:00 PM" }),

  reason: z.string()
    .min(10, "Describe tu situación en al menos 10 caracteres")
    .max(500, "Máximo 500 caracteres"),

  notes: z.string().max(1000).optional(),
});
```

### 7.2 Integración con React Hook Form

```javascript
const { register, handleSubmit, formState: { errors } } = useForm({
  resolver: zodResolver(appointmentSchema),
  defaultValues: { scheduled_date: "", scheduled_time: "08:00", reason: "" },
});
```

---

## 8. Design System (CSS Tokens)

### 8.1 Variables CSS

**Archivo:** `src/shared/styles/variables.css` (145 líneas)

El sistema de diseño utiliza CSS Custom Properties organizadas en categorías:

**Colores de marca (SENA):**
```css
--sena-green: #39a900;
--sena-green-dark: #2d8600;
--sena-green-light: #e8f5e0;
```

**Escala neutra (WCAG AAA verificada):**
```css
--neutral-50:  #f7f8fa;    --neutral-100: #eef0f4;
--neutral-200: #e1e5ed;    --neutral-300: #c5cad6;
--neutral-500: #7c8399;    --neutral-700: #4a5064;
--neutral-800: #2d3142;    --neutral-900: #1a1d29;
```

**Colores por rol:**
```css
--role-psicologia:     #166534;
--role-enfermeria:     #6b21a8;
--role-trabajo-social: #c2410c;
--role-coordinacion:   #1e40af;
--role-aprendiz:       #15803d;
```

**Estados semánticos:**
```css
--color-success: #15803d;
--color-warning: #b45309;
--color-error:   #b91c1c;
--color-info:    #1d4ed8;
```

### 8.2 Tipografía Fluida

```css
--text-display: clamp(1.5rem, 3vw, 2.25rem);
--text-h1:      clamp(1.25rem, 2.5vw, 1.75rem);
--text-body:    clamp(0.875rem, 1.2vw, 1rem);
```

### 8.3 Sombras Jerárquicas

```css
--shadow-card-sm:   0 1px 3px rgba(0,0,0,0.06);   /* Cards planas */
--shadow-card-md:   0 4px 12px rgba(0,0,0,0.08);   /* Cards elevadas */
--shadow-card-lg:   0 8px 24px rgba(0,0,0,0.10);   /* Cards destacadas */
--shadow-modal:     0 20px 60px rgba(0,0,0,0.20);  /* Modales */
--shadow-sidebar:   -4px 0 24px rgba(0,0,0,0.12);  /* Sidebar */
```

### 8.4 Tokens JSON

**Archivo:** `src/shared/styles/tokens.json`

Los mismos tokens están disponibles en formato JSON para herramientas de diseño y generación de documentación.

---

## 9. Base de Datos (Supabase)

### 9.1 Schema Inferido

Las tablas inferidas del código fuente son:

```
profiles
├── id              (uuid, FK → auth.users)
├── full_name       (text)
├── document_number (text)
├── role_id         (int, FK → roles)
├── dependency_id   (int, FK → dependencies)
├── is_active       (boolean)
├── created_at      (timestamp)
└── updated_at      (timestamp)

roles
├── id              (int, PK)
├── name            (text)    — SUPERADMIN, COORDINACION, PSICOLOGIA, ENFERMERIA, TRABAJO_SOCIAL, APRENDIZ
├── description     (text)
└── permissions     (jsonb)

dependencies
├── id              (int, PK)
├── name            (text)
└── color           (text)    — Color hex para badges

appointments
├── id              (uuid, PK)
├── user_id         (uuid, FK → profiles)        — Aprendiz
├── professional_id (uuid, FK → profiles)        — Profesional asignado
├── dependency_id   (int, FK → dependencies)
├── scheduled_date  (date)
├── scheduled_time  (time)
├── status          (text)    — pending, confirmed, completed, cancelled, no_show
├── reason          (text)
├── notes           (text)
├── created_at      (timestamp)
└── updated_at      (timestamp)

audit_logs
├── id              (uuid, PK)
├── user_id         (uuid, FK → profiles)        — Admin que realizó la acción
├── action          (text)    — CREATE_USER, UPDATE_USER, UPDATE_CONFIG, etc.
├── entity_type     (text)    — user, config, dependency, appointment
├── entity_id       (text)
├── old_data        (jsonb)
├── new_data        (jsonb)
├── user_agent      (text)
└── created_at      (timestamp)

system_config
├── key             (text, PK)
├── value           (jsonb)
├── updated_by      (uuid, FK → profiles)
└── updated_at      (timestamp)
```

### 9.2 Row Level Security (RLS)

Supabase RLS gestiona la seguridad a nivel de fila. Las políticas permiten:
- Aprendices: ven solo sus propias citas
- Profesionales: ven citas de su dependencia
- Coordinadores: ven todas las citas
- Admins: acceso completo

---

## 10. Configuración de Desarrollo

### 10.1 Scripts npm

```json
{
  "dev": "vite",
  "build": "vite build",
  "lint": "eslint .",
  "preview": "vite preview",
  "test": "playwright test",
  "test:ui": "playwright test --ui",
  "test:report": "playwright show-report",
  "test:install": "playwright install"
}
```

### 10.2 Vite

**Archivo:** `vite.config.js`

```javascript
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
});
```

### 10.3 ESLint

**Archivo:** `eslint.config.js`

```javascript
import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import { defineConfig, globalIgnores } from "eslint/config";

export default defineConfig([
  globalIgnores(["dist"]),
  {
    files: ["**/*.{js,jsx}"],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
      parserOptions: { ecmaVersion: "latest", ecmaFeatures: { jsx: true }, sourceType: "module" },
    },
    rules: {
      "no-unused-vars": ["error", { varsIgnorePattern: "^[A-Z_]" }],
    },
  },
]);
```

---

## 11. Testing E2E

### 11.1 Configuración de Playwright

**Archivo:** `playwright.config.js`

- **Directorio de tests:** `./tests`
- **Base URL:** `http://localhost:5173`
- **Workers:** 1 (secuencial)
- **Retries:** 2 en CI, 0 en local
- **Proyectos:** Chromium, Firefox, Mobile Chrome (Pixel 5)
- **Web Server:** `npm run dev` con auto-reuse

**Reporteros:**
- HTML (carpeta `playwright-report`)
- Consola (lista)
- JSON (`test-results/results.json`)

**Timeouts:**
- Acción: 10s
- Navegación: 30s

### 11.2 Estructura de Tests

| Archivo | Descripción | Tests |
|---------|-------------|-------|
| `01-public-pages.spec.js` | Páginas públicas (login, registro, recuperar, 404) | ~20 |
| `02-authentication.spec.js` | Auth (login, logout, protección rutas, persistencia) | ~15 |
| `03-dashboard.spec.js` | Dashboard aprendiz (estructura, citas, sidebar, responsive) | ~20 |
| `04-navigation-accessibility.spec.js` | Navegación, accesibilidad, responsive | ~15 |

Ver `TESTING.md` para documentación completa de la suite de testing.

---

## 12. Build y Despliegue

### 12.1 Build de Producción

```bash
npm run build
```

Genera la carpeta `dist/` con assets optimizados y code splitting automático por rutas.

### 12.2 Variables de Entorno

```bash
# .env (requerido)
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu-clave-anon
```

### 12.3 Preview Local

```bash
npm run preview
# Servidor en http://localhost:4173
```

---

## 13. Guía de Mantenimiento

### 13.1 Agregar un Nuevo Rol

1. Crear el rol en la tabla `roles` de Supabase
2. Agregar color en `variables.css`: `--role-nombre: #color;`
3. Agregar función helper en `AuthProvider.jsx`: `isNombre()`
4. Crear dashboard en `features/` con página, componente y ruta
5. Agregar ruta en `AppRoutes.jsx` con `ProtectedRoute`
6. Actualizar `HomeRedirect` para el nuevo rol

### 13.2 Agregar una Nueva Dependencia

1. Usar el panel de admin → Dependencias → "Crear Dependencia"
2. O insertar directamente en Supabase: `INSERT INTO dependencies (name, color) VALUES ('Nombre', '#hex');`

### 13.3 Agregar un Nuevo Tab al Admin

1. Crear componente en `src/features/admin/components/`
2. Agregar entrada al array `TABS` en `AdminDashboard.jsx`
3. Agregar renderizado condicional en `admin-content`

---

*Manual Técnico — Sistema de Gestión de Citas SENA v1.0*
