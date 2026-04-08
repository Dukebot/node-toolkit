import * as crudController from './controller.js'
import crudRoutes from './routes.js'

export { crudController, crudRoutes }

export default {
  routes: crudRoutes,
  controller: crudController,
}
