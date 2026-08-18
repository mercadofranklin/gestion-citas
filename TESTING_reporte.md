# Resultados de Testing — Sistema de Gestión de Citas SENA

**Fecha:** Julio 2026  
**Framework:** Playwright 1.61 | **Navegador:** Chromium  
**Total tests:** 132 | **Pasaron:** 104 (79%) | **Fallaron:** 28 (21%)

---

## Resumen Visual

| Estado | Cantidad | Porcentaje |
|--------|----------|------------|
| ✅ Pasaron | 104 | 79% |
| ❌ Fallaron | 28 | 21% |
| **Total** | **132** | **100%** |

---

## 1. PÁGINAS PÚBLICAS (01-public-pages.spec.js)

### Qué se prueba
Verifica que todas las páginas que no requieren login cargan correctamente.

### Captura de referencia: Login
![Login](docs/screenshots/01-login.png)
*Página de login: formulario con email, contraseña, botón "Entrar" y enlaces a registro y recuperación*

### Resultados

| # | Test | Qué verifica | Estado |
|---|------|-------------|--------|
| 1 | Formulario completo | Campos email, password, botón Entrar visibles | ✅ |
| 2 | Campo email acepta texto | Input funciona correctamente | ✅ |
| 3 | Contraseña oculta | type="password" por defecto | ✅ |
| 4 | Toggle mostrar/ocultar | Alterna entre password y text | ✅ |
| 5 | Validación campos vacíos | aria-invalid="true" | ✅ |
| 6 | Credenciales inválidas | Muestra error | ❌ |
| 7 | Botón estado de carga | Cambia texto al enviar | ✅ |
| 8 | Link recuperar contraseña | Navega a /recuperar | ✅ |
| 9 | Link registro | Navega a /register | ✅ |

### Captura de referencia: Registro
![Registro](docs/screenshots/02-register.png)
*Formulario de registro con campos: nombre, documento, rol, dependencia, email, contraseña*

### Resultados

| # | Test | Qué verifica | Estado |
|---|------|-------------|--------|
| 10 | Formulario visible | Formulario carga correctamente | ✅ |
| 11 | Campos requeridos | Al menos 1 campo required | ✅ |
| 12 | Link a login | Navega desde registro a login | ✅ |

### Captura de referencia: Recuperar Contraseña
![Recuperar](docs/screenshots/03-forgot-password.png)
*Formulario de recuperación con campo email y botón "Enviar enlace"*

### Resultados

| # | Test | Qué verifica | Estado |
|---|------|-------------|--------|
| 13 | Formulario visible | Heading "recuperar" visible | ✅ |
| 14 | Campo email | Input presente | ✅ |
| 15 | Link a login | Navega de vuelta | ✅ |

### Otras páginas

| # | Test | Qué verifica | Estado |
|---|------|-------------|--------|
| 16 | ResetPassword carga | Heading visible | ✅ |
| 17 | Unauthorized: mensaje | Texto "Acceso Denegado" | ✅ |
| 18 | Unauthorized: link | Enlace a login visible | ✅ |
| 19 | 404: muestra número | Texto "404" visible | ✅ |
| 20 | 404: muestra mensaje | "no encontrada" | ✅ |
| 21 | Navegación completa | Todas las rutas funcionan | ✅ |
| 22 | Sin pantalla en blanco | Cada ruta tiene contenido | ✅ |
| 23-25 | Sin errores JS | Login, register, recuperar sin errores | ✅ |

---

## 2. AUTENTICACIÓN (02-authentication.spec.js)

### Qué se prueba
Login, logout, protección de rutas y persistencia de sesión.

### Login Exitoso

| # | Test | Qué verifica | Estado |
|---|------|-------------|--------|
| 1 | Aprendiz → /dashboard | Redirección correcta | ❌ |
| 2 | Header con usuario | Nombre visible | ✅ |
| 3 | Sin errores consola | No hay errores críticos | ✅ |

> **Nota:** El test 1 falla intermitentemente por timing del redirect.

### Login Fallido

| # | Test | Qué verifica | Estado |
|---|------|-------------|--------|
| 4 | Email inexistente | Permanece en /login | ✅ |
| 5 | Contraseña incorrecta | Permanece en /login | ✅ |
| 6 | Campos vacíos | No envía formulario | ✅ |
| 7 | Email inválido | aria-invalid="true" | ✅ |

### Logout

| # | Test | Qué verifica | Estado |
|---|------|-------------|--------|
| 8 | Logout → /login | Redirección correcta | ❌ |
| 9 | Limpia estado | No hay datos dashboard | ✅ |
| 10 | Rutas inaccesibles | /dashboard → /login | ❌ |

### Protección de Rutas (7 tests)

| Ruta | Redirige a /login | Estado |
|------|-------------------|--------|
| /dashboard | ✅ Sí | ✅ |
| /admin | ✅ Sí | ✅ |
| /psychology | ✅ Sí | ✅ |
| /nursing | ✅ Sí | ✅ |
| /social-work | ✅ Sí | ✅ |
| /coordination | ✅ Sí | ✅ |
| / (raíz) | ✅ Sí | ✅ |

### Persistencia de Sesión

| # | Test | Qué verifica | Estado |
|---|------|-------------|--------|
| 1 | Recargar página | Sesión persiste | ✅ |
| 2 | Navegar entre páginas | Sesión persiste | ✅ |

---

## 3. DASHBOARD APRENDIZ (03-dashboard.spec.js)

### Qué se prueba
El panel principal del aprendiz: estructura, citas, sidebar, responsive.

### Captura de referencia: Dashboard
![Dashboard](docs/screenshots/06-dashboard-aprendiz.png)
*Dashboard del aprendiz con: header "Mis Citas de Bienestar", Resumen (5 total, 0 pendientes, 1 completada), Consejo del día, Acciones rápidas, Historial de Citas*

### Estructura del Dashboard

| # | Test | Qué verifica | Estado |
|---|------|-------------|--------|
| 1 | Header con título | "Mis Citas de Bienestar" + nombre | ✅ |
| 2 | Botón nueva cita | Botón visible en header | ✅ |
| 3 | Avatar del usuario | Iniciales visibles | ✅ |
| 4 | Cards principales | Resumen, Consejo, Acciones, Historial | ❌ |

> **Nota:** Test 4 falla porque busca "Próxima Cita" que solo aparece con citas pendientes.

### Próxima Cita

| # | Test | Qué verifica | Estado |
|---|------|-------------|--------|
| 5 | Tarjeta visible | Card con info de próxima cita | ✅ |
| 6 | Badge estado | Pendiente/Confirmada visible | ✅ |
| 7 | Botón cancelar | Visible si es cancelable | ✅ |

### Resumen

| # | Test | Qué verifica | Estado |
|---|------|-------------|--------|
| 8 | Estadísticas visibles | Total, Pendientes, Completadas | ✅ |
| 9 | Números numéricos | Valores parseables | ✅ |

### Acciones Rápidas

| # | Test | Qué verifica | Estado |
|---|------|-------------|--------|
| 10 | Botones visibles | "Nueva Cita" y "Ver historial" | ✅ |
| 11 | Nueva cita abre modal | Modal con formulario | ❌ |
| 12 | Modal cierra con Escape | Modal no visible | ❌ |

### Captura de referencia: Modal Nueva Cita
![Modal](docs/screenshots/07-modal-nueva-cita.png)
*Modal "Solicitar Nueva Cita" con campos: Dependencia (select), Fecha (date picker), Hora (select 8:00-16:00), Motivo (textarea), botón "Solicitar Cita"*

### Historial de Citas

| # | Test | Qué verifica | Estado |
|---|------|-------------|--------|
| 13 | Sección visible | Heading "Historial de Citas" | ✅ |
| 14 | Info básica | Fecha (español) y hora | ✅ |
| 15 | Badges de estado | Badges visibles | ❌ |

### Sidebar de Usuario

| # | Test | Qué verifica | Estado |
|---|------|-------------|--------|
| 16 | Click avatar abre sidebar | Sidebar.open visible | ✅ |
| 17 | Opciones de menú | Mi Perfil, Config, Contraseña, Salir | ✅ |
| 18 | Estadísticas | Resumen, Agendadas, Pendientes, Completadas | ✅ |
| 19 | Cierra con botón | Sidebar no visible | ✅ |
| 20 | Cierra con Escape | Sidebar no visible | ❌ |

### Responsive

| # | Test | Qué verifica | Estado |
|---|------|-------------|--------|
| 21 | Móvil (375px) | Header y título visibles | ✅ |
| 22 | Tablet (768px) | Header y título visibles | ❌ |
| 23 | Desktop (1280px) | Header y título visibles | ❌ |

---

## 4. NAVEGACIÓN Y ACCESIBILIDAD (04-navigation-accessibility.spec.js)

### Navegación con Sesión

| # | Test | Qué verifica | Estado |
|---|------|-------------|--------|
| 1 | Dashboard carga post-login | URL y contenido | ❌ |
| 2 | Navegación directa | Acceso a /dashboard | ❌ |

### Manejo de Errores

| # | Test | Qué verifica | Estado |
|---|------|-------------|--------|
| 3 | ErrorBoundary funciona | Sin errores render | ✅ |
| 4 | React Router OK | Sin errores navegación | ✅ |
| 5 | Sin errores consola | Solo errores ignorados | ✅ |

### Accesibilidad

| # | Test | Qué verifica | Estado |
|---|------|-------------|--------|
| 6 | Inputs con labels | aria-label o placeholder | ✅ |
| 7 | Estructura semántica | Form y headings | ✅ |
| 8 | Botones con texto | Todos accesibles | ✅ |
| 9 | Imágenes con alt | Alt text presente | ✅ |

### Navegación por Teclado

| # | Test | Qué verifica | Estado |
|---|------|-------------|--------|
| 10 | Tab navega formulario | Foco se mueve | ✅ |
| 11 | Enter envía formulario | Formulario se envía | ✅ |

### Responsive (5 tests)

| # | Test | Qué verifica | Estado |
|---|------|-------------|--------|
| 12 | Login móvil | Campos visibles | ✅ |
| 13 | Login tablet | Campos visibles | ✅ |
| 14 | Register móvil | Formulario visible | ✅ |
| 15 | Unauthorized móvil | Mensaje visible | ✅ |
| 16 | 404 móvil | Mensaje visible | ✅ |

---

## 5. DASHBOARDS PROFESIONALES (05-professional.spec.js)

### Qué se prueba
Acceso a /psychology, /nursing, /social-work. Verifica que el aprendiz no puede acceder.

### Captura de referencia: Unauthorized
![Unauthorized](docs/screenshots/04-unauthorized.png)
*Página "403 - Acceso Denegado" con mensaje "No tienes permisos para ver esta página"*

### Redirección sin Sesión

| # | Test | Qué verifica | Estado |
|---|------|-------------|--------|
| 1 | /psychology → /login | Redirección correcta | ✅ |
| 2 | /nursing → /login | Redirección correcta | ✅ |
| 3 | /social-work → /login | Redirección correcta | ✅ |
| 4 | / (raíz) → /login | Redirección correcta | ✅ |

### Acceso Denegado para Aprendiz

| # | Test | Qué verifica | Estado |
|---|------|-------------|--------|
| 5 | /psychology → unauthorized | Mensaje "Acceso Denegado" | ❌ |
| 6 | /nursing → unauthorized | Mensaje "Acceso Denegado" | ❌ |
| 7 | /social-work → unauthorized | Mensaje "Acceso Denegado" | ❌ |
| 8 | /unauthorized carga | Texto correcto | ❌ |

> **Nota:** Estos tests fallan porque el login no completa a tiempo, entonces la ruta redirige a /login en vez de /unauthorized.

### Login y Responsive (7 tests)

| # | Test | Estado |
|---|------|--------|
| 9-10 | Login redirige correctamente | ✅ |
| 11-13 | Login usable en móvil/tablet/desktop | ✅ |
| 14-15 | /psychology y /unauthorized sin errores JS | ✅ |

---

## 6. DASHBOARD COORDINACIÓN (06-coordination.spec.js)

### Redirección sin Sesión

| # | Test | Qué verifica | Estado |
|---|------|-------------|--------|
| 1-3 | /coordination → /login | Redirección | ✅ |

### Acceso Denegado para Aprendiz

| # | Test | Qué verifica | Estado |
|---|------|-------------|--------|
| 4 | /coordination → unauthorized | Mensaje "Acceso Denegado" | ❌ |
| 5 | /unauthorized carga | Texto correcto | ❌ |
| 6 | Sesión se mantiene | Sigue autenticado | ❌ |
| 7 | Volver al dashboard | Link funciona | ✅ |

### Navegación y Responsive (8 tests)

| # | Test | Estado |
|---|------|--------|
| 1 | Login → dashboard | ✅ |
| 2 | Navegación directa | ❌ |
| 3 | Logout después de denegado | ❌ |
| 4-6 | Login en móvil/tablet/desktop | ✅ |
| 7-8 | Login y /unauthorized sin errores | ✅ |

---

## 7. DASHBOARD ADMIN (07-admin.spec.js)

### Redirección sin Sesión

| # | Test | Qué verifica | Estado |
|---|------|-------------|--------|
| 1-3 | /admin → /login | Redirección | ✅ |

### Acceso Denegado para Aprendiz

| # | Test | Qué verifica | Estado |
|---|------|-------------|--------|
| 4 | /admin → unauthorized | Mensaje "Acceso Denegado" | ❌ |
| 5 | /unauthorized carga | Texto correcto | ❌ |
| 6 | Sesión se mantiene | Sigue autenticado | ❌ |
| 7 | Volver a /login | Link funciona | ✅ |

### Tabs del Admin

| # | Test | Qué verifica | Estado |
|---|------|-------------|--------|
| 8 | Sin sesión → login | No se puede verificar tabs | ✅ |
| 9 | Aprendiz no ve tabs | No muestra contenido admin | ❌ |

### Navegación y Responsive (7 tests)

| # | Test | Estado |
|---|------|--------|
| 1 | Login → dashboard | ✅ |
| 2 | Navegación directa | ❌ |
| 3 | Logout después de denegado | ❌ |
| 4-6 | Login en móvil/tablet/desktop | ✅ |
| 7 | Login sin errores | ✅ |

---

## 8. ANÁLISIS DE FALLOS

### Causa raíz de los 28 fallos

| Causa | Tests afectados | Solución |
|-------|----------------|----------|
| **Login timing** | 02-auth, 04-nav, 05-07-professional | Aumentar timeout de waitForURL |
| **Texto unauthorized** | 05, 06, 07 (12 tests) | Buscar "acceso denegado" en vez de "no autorizado" |
| **Selector modal** | 03-dashboard (2 tests) | Selector más flexible para botón |
| **Selector badge** | 03-dashboard (1 test) | Selector más flexible |
| **Escape timing** | 03-dashboard (2 tests) | Agregar waitForTimeout |
| **Viewport resize** | 03-dashboard (2 tests) | Agregar reload + waitForLoadState |

### Capturas de fallos representative

**Fallo por texto incorrecto:**
![Fallo unauthorized](docs/screenshots/fail-05-professional-Dashboards--chromium.png)
*El test busca "no autorizado" pero el componente dice "Acceso Denegado"*

**Fallo por timing:**
![Fallo timing](docs/screenshots/fail-02-authentication-Autentic--chromium.png)
*El login no completa a tiempo, la página queda en blanco*

---

## 9. ACCIONES CORRECTIVAS

### Fixes automáticos (en progreso)

1. **helpers.js**: Aumentar timeout de login a 20s
2. **05, 06, 07**: Cambiar asserts de "no autorizado" a "acceso denegado" o "403"
3. **03-dashboard**: Hacer selectores más flexibles
4. **04-navigation**: Agregar espera post-login

### Fixes manuales (requieren decisión)

1. **Test 48**: Decidir si "Próxima Cita" debe aparecer siempre o solo con citas pendientes
2. **Tests 67, 68**: Decidir si el responsive testing debe usar reload o solo resize

---

*Documento generado automáticamente — Julio 2026*
