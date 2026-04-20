import {
  applyQueryOptions,
  buildMongooseOptions,
  buildPaginatedResult,
  buildPagination
} from './utils.js'

export class MongoRepository {
  constructor(Model) {
    if (!Model) {
      throw new Error('Repository requires a mongoose model')
    }

    this.Model = Model
  }

  async create(payload, options = {}) {
    const document = await this.Model.create(payload, options)
    return document
  }

  async find(filter = {}, options = {}) {
    const query = this.Model.find(filter, options.projection ?? null, buildMongooseOptions(options))
    return applyQueryOptions(query, options)
  }

  async findOne(filter = {}, options = {}) {
    const query = this.Model.findOne(filter, options.projection ?? null, buildMongooseOptions(options))
    return applyQueryOptions(query, options)
  }

  async findById(id, options = {}) {
    const query = this.Model.findById(id, options.projection ?? null, buildMongooseOptions(options))
    return applyQueryOptions(query, options)
  }

  async updateById(id, payload, options = {}) {
    const query = this.Model.findByIdAndUpdate(id, payload, {
      new: true,
      runValidators: true,
      ...options
    })

    return applyQueryOptions(query, options)
  }

  async updateOne(filter, payload, options = {}) {
    const query = this.Model.findOneAndUpdate(filter, payload, {
      new: true,
      runValidators: true,
      ...options
    })

    return applyQueryOptions(query, options)
  }

  async deleteById(id, options = {}) {
    return this.Model.findByIdAndDelete(id, options)
  }

  async deleteOne(filter, options = {}) {
    return this.Model.findOneAndDelete(filter, options)
  }

  async count(filter = {}) {
    return this.Model.countDocuments(filter)
  }

  async exists(filter = {}) {
    return this.Model.exists(filter)
  }

  async paginate(filter = {}, options = {}) {
    const { page, limit, skip } = buildPagination(options)

    const query = this.Model.find(filter, options.projection ?? null, {
      ...buildMongooseOptions(options),
      skip,
      limit
    })

    const [items, total] = await Promise.all([
      applyQueryOptions(query, options),
      this.count(filter)
    ])

    return buildPaginatedResult(items, total, page, limit)
  }
}
