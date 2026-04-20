export function requireString(value, name = 'value') {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new TypeError(`${name} must be a non-empty string`)
  }

  return value
}

export function buildMongooseOptions(options = {}) {
  const {
    projection,
    populate,
    lean,
    page,
    ...mongooseOptions
  } = options

  return mongooseOptions
}

export function applyQueryOptions(query, options = {}) {
  if (options.sort) {
    query.sort(options.sort)
  }

  if (options.populate) {
    query.populate(options.populate)
  }

  if (options.lean) {
    query.lean()
  }

  return query.exec()
}

export function buildPagination(options = {}) {
  const page = Number(options.page ?? 1)
  const limit = Number(options.limit ?? 20)
  const skip = (page - 1) * limit

  return {
    page,
    limit,
    skip
  }
}

export function buildPaginatedResult(items, total, page, limit) {
  return {
    items,
    total,
    page,
    limit,
    pages: Math.ceil(total / limit) || 1
  }
}
