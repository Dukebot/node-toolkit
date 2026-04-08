import express from 'express'
import { requireAuth } from '../auth/http/middlewares.js'
import * as controller from './controller.js'

const router = express.Router()

router.get('/:model', requireAuth, controller.getItems)
router.get('/:model/:id', requireAuth, controller.getItemById)
router.post('/:model', requireAuth, controller.createItem)
router.put('/:model/:id', requireAuth, controller.updateItem)
router.delete('/:model/:id', requireAuth, controller.deleteItem)

export default router
