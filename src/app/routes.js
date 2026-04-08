import express from 'express'

import { authRoutes, crudRoutes, rootRoutes } from '#modules/index.js'

const router = express.Router()

router.use('/', rootRoutes)
router.use('/auth', authRoutes)
router.use('/crud', crudRoutes)

export default router
