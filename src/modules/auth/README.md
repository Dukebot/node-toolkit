# Auth module (`src/modules/auth`)

Módulo de autenticación listo para reutilizar en proyectos Node/Express.

Objetivo: concentrar en un único módulo los flujos de identidad/sesión,
con una API clara y sin acoplarse a detalles de transporte más allá de HTTP.

## Qué resuelve

- Registro de usuario
- Verificación de email
- Login / refresh / logout / logout-all
- Recuperación y cambio de contraseña
- Lectura de usuario actual (`/me`)
- Gestión de roles (endpoint admin)

## Estructura

- `http/`
  - `routes.js`: define endpoints y middlewares
  - `controller.js`: traduce request/response ↔ servicios
  - `middleware.js`: auth guard y control de roles
- `services/`
  - casos de uso de negocio (registro, sesión, password)
- `mail/`
  - builders de emails (un archivo por tipo)
- `models/`
  - modelo de usuario
- `utils/`
  - utilidades de JWT, sesión, cookies, verificación
- `context.js`
  - punto único de dependencias/config del módulo
- `index.js`
  - API pública del módulo

## Regla clave de dependencias

Dentro de `app/auth`, **no se importa `#config` directamente**.

En su lugar, se importa desde `./context.js`:

- constantes de configuración reexportadas
- `cookieUtils`
- `mailer`
- `createJwt`

Esto permite cambiar wiring/config del módulo en un solo punto.

## Flujos principales (resumen)

### Registro

1. `POST /register`
2. `registerUser` crea usuario con password hash
3. `issueEmailVerification` genera token y envía email

### Login / sesión

1. `POST /login`
2. `loginUser` valida credenciales y estado
3. crea sesión (token hash + expiración)
4. controller setea cookie de sesión

### Refresh

1. `POST /refresh`
2. `refreshSession` valida sesión actual
3. rota token (revoca anterior + crea nueva)
4. controller actualiza cookie

### Password reset

1. `POST /forgot-password` genera token y envía email
2. `POST /reset-password` valida token, actualiza password y revoca sesiones activas

### Change password (usuario autenticado)

1. `PATCH /change-password`
2. valida password actual
3. guarda nuevo hash
4. revoca sesiones activas
5. envía email de notificación

## Emails

Patrón: **un builder por tipo de email** en `mail/`.

- `password-changed.js`
- `reset-password.js`
- `verify-email.js`

Los servicios construyen payload con esos builders y llaman `sendAuthMail`.

## API pública (`index.js`)

Exports principales:

- `authRoutes`
- `authController`
- `authMiddleware`
- `authService`
- `UserModel`
- `createJwt`

## Convenciones recomendadas

- Añadir nuevo flujo auth =>
  1) schema
  2) service
  3) controller
  4) route
  5) test
- Si el flujo envía correo, crear builder nuevo en `mail/`.
- Si se necesita nueva dependencia transversal, añadirla en `context.js`.
