import express from 'express'
import * as controller from './controller.js'

const router = express.Router()

router.get('/', controller.entryPoint)
router.get('/health', controller.health)
router.get('/ready', controller.ready)
router.get('/metrics', controller.metricsSnapshot)

export default router
