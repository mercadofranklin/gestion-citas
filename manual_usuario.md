# Manual de Usuario — Sistema de Gestión de Citas SENA

**Versión:** 1.0  
**Fecha:** Julio 2026  
**Plataforma:** React + Vite + Supabase

---

## 1. Información General

El **Sistema de Gestión de Citas** es una aplicación web diseñada para administrar citas de bienestar del SENA (Servicio Nacional de Aprendizaje). Permite a aprendices agendar citas con profesionales de psicología, enfermería y trabajo social, y a los coordinadores y administradores supervisar todo el proceso.

### Roles del Sistema

| Rol | Función | Panel |
|-----|---------|-------|
| **Aprendiz** | Agenda y gestiona sus propias citas | Dashboard personal |
| **Psicología** | Atiende citas de su dependencia | Panel de dependencia |
| **Enfermería** | Atiende citas de su dependencia | Panel de dependencia |
| **Trabajo Social** | Atiende citas de su dependencia | Panel de dependencia |
| **Coordinación** | Supervisa todas las dependencias | Panel de coordinación |
| **Superadmin** | Gestión completa del sistema | Panel de administración |

---

## 2. Acceso al Sistema

### 2.1 Inicio de Sesión

1. Abra el navegador y acceda a la URL del sistema.
2. Verá la pantalla de login con el formulario de inicio de sesión.
3. Ingrese su **correo electrónico institucional** y **contraseña**.
4. Haga clic en **"Entrar"**.
5. El sistema lo redirigirá automáticamente al panel correspondiente a su rol.

> **Nota:** Si olvidó su contraseña, haga clic en "¿Olvidaste tu contraseña?" para recibir un enlace de recuperación por correo.

![Pantalla de Login](docs/screenshots/01-login.png)
*Figura 1: Pantalla de inicio de sesión*

### 2.2 Registro de Nuevos Usuarios

Si es su primera vez en el sistema:

1. En la pantalla de login, haga clic en **"Regístrate aquí"**.
2. Complete los campos:
   - **Nombre completo**
   - **Número de documento**
   - **Rol** (seleccionar el rol correspondiente)
   - **Dependencia** (seleccionar su área)
   - **Correo electrónico**
   - **Contraseña** (mínimo 6 caracteres)
   - **Confirmar contraseña**
3. Haga clic en **"Crear cuenta"**.

![Pantalla de Registro](docs/screenshots/02-register.png)
*Figura 2: Formulario de registro*

### 2.3 Recuperación de Contraseña

1. En la pantalla de login, haga clic en **"¿Olvidaste tu contraseña?"**.
2. Ingrese su correo electrónico.
3. Haga clic en **"Enviar enlace de recuperación"**.
4. Revise su correo y siga las instrucciones del enlace.

![Recuperación de Contraseña](docs/screenshots/03-forgot-password.png)
*Figura 3: Formulario de recuperación de contraseña*

---

## 3. Panel del Aprendiz

Al iniciar sesión como aprendiz, accede al dashboard **"Mis Citas de Bienestar"**.

![Dashboard Aprendiz](docs/screenshots/06-dashboard-aprendiz.png)
*Figura 4: Dashboard principal del aprendiz*

### 3.1 Estructura del Dashboard

El dashboard está organizado en tarjetas (cards) con la siguiente información:

| Sección | Contenido |
|---------|-----------|
| **Próxima Cita** | Muestra la cita pendiente o confirmada más cercana con fecha, hora, dependencia y countdown de días restantes |
| **Resumen** | Estadísticas: total de citas, pendientes y completadas |
| **Consejo del día** | Frase motivacional de bienestar (aleatoria) |
| **Acciones rápidas** | Botones de "Nueva Cita" y "Ver historial" |
| **Historial de Citas** | Lista de las últimas 5 citas con estado, fecha y hora |

### 3.2 Estados de una Cita

| Estado | Descripción |
|--------|-------------|
| **Pendiente** | Cita agendada, esperando confirmación del profesional |
| **Confirmada** | El profesional ha aceptado la cita |
| **Completada** | La cita se realizó exitosamente |
| **Cancelada** | La cita fue cancelada (por aprendiz o profesional) |
| **No asistió** | El aprendiz no se presentó a la cita |

### 3.3 Crear una Nueva Cita

1. Haga clic en el botón **"Nueva Cita"** (en el header o en Acciones rápidas).
2. Se abrirá un modal con el formulario de solicitud.
3. Complete los campos:
   - **Dependencia**: Seleccione el área (Psicología, Enfermería o Trabajo Social)
   - **Fecha**: Seleccione una fecha (debe ser mínimo mañana, sin fines de semana)
   - **Hora**: Seleccione entre las 8:00 AM y 5:00 PM
   - **Motivo de consulta**: Describa brevemente su situación (mínimo 10 caracteres)
4. Haga clic en **"Solicitar Cita"**.

**Restricciones de agendamiento:**
- No se pueden agendar citas los fines de semana
- Debe agendar con mínimo 24 horas de anticipación
- El horario disponible es de 8:00 AM a 5:00 PM
- Un aprendiz puede tener máximo **5 citas pendientes** simultáneas
- No se pueden duplicar citas en el mismo horario y dependencia

### 3.4 Cancelar una Cita

- Solo puede cancelar citas con estado **"Pendiente"**.
- En la tarjeta de "Próxima Cita" o en el historial, haga clic en el botón **"Cancelar"**.
- La cita cambiará su estado a "Cancelada".

### 3.5 Sidebar de Usuario

Haga clic en su **avatar** (iniciales) en la esquina superior derecha para abrir el panel lateral.

El sidebar contiene:

| Opción | Función |
|--------|---------|
| **Mi Perfil** | Editar nombre completo y número de documento |
| **Cambiar Contraseña** | Actualizar su contraseña (mínimo 6 caracteres) |
| **Configuración** | Preferencias de notificaciones (recordatorios por correo, alertas de estado) |
| **Cerrar Sesión** | Cerrar la sesión actual |

El sidebar se puede cerrar con:
- El botón de cerrar (X)
- La tecla **Escape**
- Haciendo clic fuera del panel

---

## 4. Panel de Profesional (Psicología / Enfermería / Trabajo Social)

Los profesionales acceden a un panel similar pero con funcionalidades adicionales de gestión.

### 4.1 Gestión de Citas

| Acción | Descripción |
|--------|-------------|
| **Ver citas** | Lista de todas las citas de la dependencia, ordenadas por fecha |
| **Confirmar cita** | Aceptar una cita pendiente (cambia a "Confirmada") |
| **Completar cita** | Marcar una cita como realizada (cambia a "Completada") |
| **Cancelar cita** | Cancelar una cita que no se realizará |
| **Marcar no asistió** | Registrar que el aprendiz no se presentó |

### 4.2 Búsqueda y Filtros

El panel incluye un **sidebar de búsqueda** (icono de filtro) con los siguientes campos:

| Filtro | Descripción |
|--------|-------------|
| **Búsqueda general** | Busca por nombre o número de documento |
| **Número de documento** | Filtra por documento del aprendiz |
| **Nombre completo** | Filtra por nombre del aprendiz |
| **Fecha desde/hasta** | Rango de fechas para filtrar |
| **Estado** | Filtrar por: Pendiente, Confirmada, Completada, Cancelada, No asistió |

Los filtros se aplican con debounce (300ms) para no sobrecargar el sistema.

### 4.3 Historial de Aprendices

Los profesionales pueden consultar el historial completo de citas de un aprendiz específico en su dependencia.

### 4.4 Reportes

Desde la pestaña de reportes, los profesionales pueden:
- Generar reportes filtrados por dependencia, profesional, estado y rango de fechas
- Exportar los resultados a **CSV** o **PDF**
- Ver un resumen con métricas: total, completadas, activas, canceladas, no asistió y tasa de cumplimiento

---

## 5. Panel de Coordinación

Accesible para usuarios con rol **Coordinación** o **Superadmin**.

### 5.1 Dashboard

El panel muestra métricas clave (KPIs) del bienestar institucional:

| KPI | Descripción |
|-----|-------------|
| **Total Citas** | Citas en el período seleccionado |
| **Tasa de Cumplimiento** | Porcentaje de citas completadas vs. total |
| **Tiempo Promedio** | Días promedio entre solicitud y atención |
| **No Asistencias** | Citas donde el aprendiz no se presentó |

### 5.2 Filtros de Período

Puede seleccionar un rango de fechas específico usando los campos "Desde" y "Hasta" para analizar un período particular.

### 5.3 Tabla de Profesionales

Muestra la lista de profesionales con su dependencia y métricas de actividad.

### 5.4 Reportes

Pestaña dedicada con el generador de reportes completo (mismas funcionalidades que el panel profesional).

---

## 6. Panel de Administración

Accesible exclusivamente para usuarios con rol **Superadmin**. Contiene 8 secciones organizadas en pestañas:

### 6.1 Panel General (Overview)

- Estadísticas globales: total de usuarios, usuarios activos, total de citas, citas completadas, tasa de cumplimiento, profesionales activos
- Distribución de usuarios por rol (gráfico)
- Estado de las citas (gráfico donut)
- Actividad reciente (feed de últimas citas)
- Evolución mensual de citas (gráfico de líneas)
- Citas por dependencia (gráfico de barras)

### 6.2 Gestión de Usuarios

- Lista paginada de todos los usuarios del sistema
- Búsqueda por nombre o número de documento
- Filtro por rol y estado (activo/inactivo)
- **Crear usuario**: Formulario con email, contraseña, nombre, rol y dependencia
- **Editar usuario**: Modificar información, rol, dependencia y estado
- **Restablecer contraseña**: Generar nueva contraseña

### 6.3 Gestión de Roles

- Visualización de los roles del sistema
- Distribución de usuarios por rol

### 6.4 Supervisión de Citas

- Vista global de todas las citas del sistema (sin filtro de dependencia)
- Filtros por dependencia, profesional, estado, búsqueda y rango de fechas
- **Reasignar profesional**: Cambiar el profesional asignado a una cita
- **Cancelar cita**: Cancelar cualquier cita desde el panel admin

### 6.5 Gestión de Dependencias

- Crear nuevas dependencias (nombre y color)
- Editar dependencias existentes
- Eliminar dependencias
- Estadísticas por dependencia: profesionales, citas, tasa de cumplimiento

### 6.6 Reportes

Generador de reportes con acceso a todas las citas del sistema, con filtros completos y exportación.

### 6.7 Auditoría

- Registro detallado de acciones administrativas
- Filtros por tipo de acción, usuario administrador y rango de fechas
- Detalle de cambios: datos anteriores vs. nuevos datos
- Información de user agent del navegador

**Acciones registradas:**
- CREATE_USER, UPDATE_USER
- UPDATE_CONFIG
- CREATE_DEPENDENCY, UPDATE_DEPENDENCY, DELETE_DEPENDENCY
- REASSIGN_APPOINTMENT, CANCEL_APPOINTMENT

### 6.8 Configuración del Sistema

- Parámetros globales del sistema
- Configuración de recordatorios y notificaciones

---

## 7. Navegación General

### 7.1 Header

Cada panel cuenta con un header que muestra:
- **Título del panel** (ej: "Mis Citas de Bienestar")
- **Subtítulo** con el nombre del usuario o descripción
- **Botones de acción** (según el panel)
- **Avatar del usuario** (abre el sidebar)

### 7.2 Sidebar de Usuario

Accesible desde cualquier panel haciendo clic en el avatar. Ofrece:

| Vista | Contenido |
|-------|-----------|
| **Menú** | Opciones de perfil, contraseña, configuración y cerrar sesión |
| **Perfil** | Formulario para editar nombre y documento |
| **Contraseña** | Formulario para cambiar contraseña con validación |
| **Configuración** | Preferencias de notificaciones (correo, alertas, días de anticipación) |

### 7.3 Navegación por Teclado

| Tecla | Acción |
|-------|--------|
| **Tab** | Navegar entre elementos interactivos |
| **Enter** | Activar elemento enfocado / enviar formularios |
| **Escape** | Cerrar modales, sidebars y paneles abiertos |

### 7.4 Indicadores de Carga

El sistema muestra estados de carga claros:
- **Skeleton loading**: Placeholder animado mientras se cargan datos
- **Loading screen**: Pantalla de carga completa durante la autenticación inicial
- **Botones de estado**: Los botones muestran "Entrando...", "Agendando...", "Generando..." durante operaciones

---

## 8. Compatibilidad y Accesibilidad

### 8.1 Dispositivos

| Dispositivo | Compatibilidad |
|-------------|----------------|
| **Desktop** (1280px+) | Totalmente compatible |
| **Tablet** (768px - 1279px) | Totalmente compatible |
| **Móvil** (375px - 767px) | Totalmente compatible |

### 8.2 Accesibilidad (WCAG AAA)

- **Contraste**: Ratio mínimo 7:1 (estándar WCAG AAA)
- **Indicadores de foco**: Outline verde SENA en todos los elementos interactivos
- **Skip link**: Enlace "Saltar al contenido principal" para lectores de pantalla
- **Atributos ARIA**: Labels, roles y descripciones en formularios y modales
- **Reduced motion**: Se respetan las preferencias de movimiento reducido del sistema
- **Navegación por teclado**: Todos los elementos interactivos son accesibles con Tab

### 8.3 Navegadores Soportados

- Google Chrome (última versión)
- Mozilla Firefox (última versión)
- Microsoft Edge (última versión)
- Safari (última versión)

---

## 9. Solución de Problemas

### 9.1 No puedo iniciar sesión

1. Verifique que está usando su **correo electrónico correcto**.
2. Verifique que la contraseña tiene al menos **6 caracteres**.
3. Limpie la caché y cookies del navegador.
4. Intente con un navegador diferente.
5. Use "¿Olvidaste tu contraseña?" para restablecerla.
6. Si el problema persiste, contacte al administrador del sistema.

### 9.2 No puedo agendar una cita

**Causas posibles:**
- Ya tiene **5 citas pendientes** → Espere a que se atienda alguna
- La fecha seleccionada es **fin de semana** → Seleccione un día hábil
- La fecha es **hoy o anterior** → Debe agendar con 24 horas de anticipación
- El horario **ya está ocupado** → Seleccione otro horario
- El motivo tiene **menos de 10 caracteres** → Describa su situación

### 9.3 No puedo ver las citas de otros aprendices

Este es el comportamiento esperado. Solo los **profesionales**, **coordinadores** y **administradores** pueden ver citas de otros usuarios. Como aprendiz, solo ve sus propias citas.

### 9.4 La página se ve extraña o no carga correctamente

1. Actualice la página con **Ctrl + F5** (Windows) o **Cmd + Shift + R** (Mac).
2. Verifique su conexión a internet.
3. Limpie la caché del navegador.
4. Si el error persiste, tome una captura de pantalla y repórtelo al equipo técnico.

### 9.5 No recibo el correo de recuperación de contraseña

1. Revise la carpeta de **spam o correo no deseado**.
2. Verifique que el correo ingresado es el mismo con el que se registró.
3. Espere unos minutos y vuelva a intentar.
4. Contacte al administrador si el problema persiste.

---

## 10. Soporte

| Canal | Descripción |
|-------|-------------|
| **Administrador del sistema** | Para problemas de acceso, cuentas y configuración |
| **Coordinador académico** | Para dudas sobre funcionalidad y uso |
| **Equipo técnico de desarrollo** | Para reportar errores técnicos o bugs |

---

*Manual de Usuario — Sistema de Gestión de Citas SENA v1.0*
