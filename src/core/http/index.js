import controller from './controller/index.js'
import middlewares from './middlewares/index.js'
import * as errorMapper from './error-mapper.js'
import * as httpError from '#core/errors/index.js'

export { controller, middlewares }

// Backward-compatible named exports for direct imports:
export * from './controller/index.js'
export * from './middlewares/error.js'
export * from './middlewares/validate.js'
export * from './error-mapper.js'
export * from '#core/errors/index.js'

export * as errorMapper from './error-mapper.js'
export * as httpError from '#core/errors/index.js'

export default {
  controller,
  middlewares,
  errorMapper,
  httpError,
}
