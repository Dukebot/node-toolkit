import express from 'express'
import helmet from 'helmet'

import { TRUST_PROXY } from '#config'

import { httpLogger } from '#core/logging/index.js'
import { httpMetricsMiddleware } from '#core/observability/metrics.js'
import { corsSecurity, rateLimitSecurity } from '#core/security/index.js'

import routes from './routes.js'
import { routeNotFoundHandler, errorHandler } from '#core/http/middlewares/error.js'

const app = express()

// 🔹 Trust Proxy
// Express por defecto usa `req.ip` como la IP de la conexión directa.
// Si tu app está detrás de un proxy (nginx, heroku, cloudflare, etc.), `req.ip` mostraría la IP del proxy en lugar de la del cliente real.
// Con `app.set('trust proxy', 1)` le decimos a Express: "confía en el primer proxy y usa la cabecera X-Forwarded-For / CF-Connecting-IP".
// Esto es importante para: Rate limiting por IP, Cookies con `secure: true`, Logging de la IP real, ...
app.set('trust proxy', TRUST_PROXY)

// 🔹 Helmet: Middleware de seguridad que añade cabeceras HTTP recomendadas (XSS protection, HSTS, noSniff, etc.).
app.use(helmet())

// 🔹 HTTP Logger (pino-http): Sustituye a Morgan.
// Loggea cada request en formato estructurado y unificado con tu logger de aplicación.
app.use(httpLogger)

// 🔹 HTTP Metrics: contador de requests, latencia y estado para observabilidad.
app.use(httpMetricsMiddleware)

// 🔹 CORS: Configuración de Cross-Origin Resource Sharing.
// Permite que un frontend en otro dominio (ej: http://localhost:5173) pueda hacer peticiones a la API.
const { preflight, cors } = corsSecurity
app.options('*', preflight) // Maneja OPTIONS preflight requests
app.use(cors)               // Aplica CORS a todas las rutas

// 🔹 Rate Limit: Protege la API ante abusos y ataques de fuerza bruta.
// Global para toda la API y más estricto en /auth/*
const { globalLimiter, authLimiter } = rateLimitSecurity
app.use(globalLimiter)
app.use('/api/auth', authLimiter)

// 🔹 Body Parsers: Express no parsea JSON por defecto. 
// Estos middlewares convierten el body en `req.body` (soporta JSON y application/x-www-form-urlencoded).
app.use(express.json({ limit: '1mb' }))
app.use(express.urlencoded({ extended: false }))

//🔹 Rutas principales: Montamos todas las rutas de la API bajo `/api`.
// Ej: GET /api/users, POST /api/auth/login, etc.
app.use('/api', routes)

//🔹 Route not found (404): Si ninguna ruta anterior respondió, devolvemos un 404.
app.use(routeNotFoundHandler)

// 🔹 Error Handler: Middleware final que captura errores de cualquier parte de la app y responde en formato JSON uniforme.
app.use(errorHandler)

export default app
