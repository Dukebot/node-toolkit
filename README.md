# node-api-template

Plantilla de backend en **Node.js + Express + MongoDB (Mongoose)** para arrancar APIs rápido, con lo típico ya preparado:

- ✅ Conexión a MongoDB
- ✅ Auth por sesión con cookie httpOnly
- ✅ Roles básicos (`user`, `admin`)
- ✅ Middleware de auth/roles
- ✅ Validación con Zod
- ✅ Manejo centralizado de errores
- ✅ Respuestas JSON consistentes
- ✅ Seguridad base (Helmet, CORS, Rate Limit)
- ✅ Logging con Pino
- ✅ Módulo SMTP listo para envío de correos

## Requisitos

- Node.js 20+
- MongoDB

## Configuración rápida

1. Copia variables de entorno:

```bash
copy .example.env .env
```

2. Edita `.env` con tus valores reales (Mongo, JWT, CORS, SMTP...).

3. Instala dependencias:

```bash
npm install
```

4. Ejecuta:

```bash
node index.js
```

Servidor por defecto: `http://localhost:3000`

---

## Estructura de respuesta

### Éxito

```json
{
  "ok": true,
  "data": {}
}
```

### Error

```json
{
  "ok": false,
  "error": {
    "statusCode": 400,
    "name": "HttpError",
    "message": "Validación fallida",
    "details": []
  }
}
```

---

## Endpoints principales

Base URL: `/api`

### Auth

- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/refresh` (rota sesión)
- `POST /auth/logout`
- `POST /auth/logout-all` (requiere sesión activa)
- `POST /auth/verify-email`
- `POST /auth/resend-verification`
- `GET /auth/me` (requiere token)
- `PATCH /auth/users/:id/roles` (requiere token + rol admin)

### Mail (admin)

- `GET /mail/health` (verifica conexión SMTP)
- `POST /mail/send` (envío personalizado)
- `POST /mail/send-welcome` (plantilla de bienvenida)

### CRUD genérico (protegido)

- `GET /crud/:model`
- `GET /crud/:model/:id`
- `POST /crud/:model`
- `PUT /crud/:model/:id`
- `DELETE /crud/:model/:id`

> Ejemplo de `model`: `Item` o `User` (según `src/core/database/models/index.js`).

---

## Autenticación

La autenticación principal es por **cookie de sesión httpOnly** (`sid` por defecto).

Para casos server-to-server también se acepta token de sesión por:

```http
Authorization: Bearer <sessionToken>
```

También se soporta `x-access-token` / `x-session-token`.

## Config auth útil para plantilla

- `AUTH_MAX_ACTIVE_SESSIONS` (default `5`): máximo de sesiones activas por usuario.
- `AUTH_LOGIN_MAX_ATTEMPTS` (default `5`): intentos fallidos antes de bloqueo temporal.
- `AUTH_LOGIN_LOCK_WINDOW_MINUTES` (default `15`): duración del bloqueo temporal.

---

## Roles

Middleware disponible:

- `authJwtMiddleware.verifyToken`
- `authJwtMiddleware.requireRole('admin')`

Con esto puedes proteger rutas por autenticación y por rol.

---

## Correo (SMTP)

El módulo `src/core/mail` expone:

- `createMailer()`
- `send({ to, subject, html, text })`
- `verifyConnection()`

Y además API HTTP protegida por auth+rol admin en `/api/mail/*`.

Útil para flujos tipo verificación de email, reset de password, notificaciones, etc.

---

## Notas

- Si quieres más simplicidad, puedes empezar solo con auth + roles y activar correo cuando lo necesites.
- Si quieres más robustez (tests, refresh token revocation, RBAC avanzado, etc.), esta base está preparada para crecer sin rehacer todo.

## Core Repository (Mongoose)

Se añadió una capa base para estandarizar acceso a datos con Mongoose:

- `src/core/database/repository.js`

API base:

- `find(query, options)`
- `findById(id, options)`
- `create(data)`
- `updateById(id, data, options)`
- `deleteById(id)`
- `exists(query)`
- `count(query)`

El CRUD genérico la usa en `src/modules/crud/controller.js`.