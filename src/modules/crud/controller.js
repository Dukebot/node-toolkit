import { Repository } from '#infra/database/index.js'
import { ERROR_CODES, HttpError } from '#core/errors/index.js'
import {
  asyncHandler,
  message,
  success,
} from '#core/http/index.js'
import User from '#modules/auth/models/user.js'

const Models = {
  User,
  user: User,
}

const createCrudRepository = modelName => {
  const Model = Models[modelName]
  if (!Model) {
    throw HttpError.badRequest(ERROR_CODES.CRUD.MODEL_NOT_FOUND, `Model "${modelName}" not found`)
  }
  return new Repository(Model)
}

export const getItems = asyncHandler(async (req, res) => {
  const repository = createCrudRepository(req.params.model)
  const docs = await repository.find()
  return success(res, docs)
})

export const getItemById = asyncHandler(async (req, res) => {
  const repository = createCrudRepository(req.params.model)
  const doc = await repository.findById(req.params.id)
  if (!doc) throw HttpError.notFound(ERROR_CODES.COMMON.RESOURCE_NOT_FOUND, 'Resource not found')
  return success(res, doc)
})

export const createItem = asyncHandler(async (req, res) => {
  const repository = createCrudRepository(req.params.model)
  const doc = await repository.create(req.body)
  return success(res, doc, 201)
})

export const updateItem = asyncHandler(async (req, res) => {
  const repository = createCrudRepository(req.params.model)
  const doc = await repository.updateById(req.params.id, req.body)
  if (!doc) throw HttpError.notFound(ERROR_CODES.COMMON.RESOURCE_NOT_FOUND, 'Resource not found')
  return success(res, doc)
})

export const deleteItem = asyncHandler(async (req, res) => {
  const repository = createCrudRepository(req.params.model)
  const doc = await repository.deleteById(req.params.id)
  if (!doc) throw HttpError.notFound(ERROR_CODES.COMMON.RESOURCE_NOT_FOUND, 'Resource not found')
  return message(res, 'Eliminado correctamente')
})
