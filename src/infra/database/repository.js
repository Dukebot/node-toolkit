/**
 * Generic repository wrapper around a Mongoose model.
 *
 * Purpose:
 * - centralize common CRUD/query operations
 * - keep controllers/services cleaner
 * - provide a consistent API regardless of model
 *
 * This class is intentionally lightweight:
 * it delegates query behavior to Mongoose while exposing
 * a predictable method surface.
 */
export class Repository {
  /**
   * @param {import('mongoose').Model} Model - Mongoose model to wrap.
   */
  constructor(Model) {
    if (!Model) throw new Error('Model is required!')
    this.Model = Model
  }

  /**
   * Finds many documents with optional query modifiers.
   *
   * @param {Object} [query={}]
   * @param {Object} [options={}]
   * @param {Object|string} [options.projection]
   * @param {Object|string} [options.sort]
   * @param {number} [options.limit]
   * @param {number} [options.skip]
   * @param {any} [options.populate]
   * @param {boolean} [options.lean=false]
   */
  async find(query = {}, { projection, sort, limit, skip, populate, lean = false } = {}) {
    let q = this.Model.find(query, projection)

    // Compose query options only when provided.
    if (sort) q = q.sort(sort)
    if (typeof limit === 'number') q = q.limit(limit)
    if (typeof skip === 'number') q = q.skip(skip)
    if (populate) q = q.populate(populate)

    // Lean returns plain JS objects instead of hydrated Mongoose docs.
    if (lean) q = q.lean()

    return q.exec()
  }

  /**
   * Finds one document by id.
   */
  async findById(id, { projection, populate, lean = false } = {}) {
    let q = this.Model.findById(id, projection)
    if (populate) q = q.populate(populate)
    if (lean) q = q.lean()
    return q.exec()
  }

  /**
   * Creates a new document.
   */
  async create(data) {
    return this.Model.create(data)
  }

  /**
   * Updates one document by id.
   * Defaults to returning updated doc and running validators.
   */
  async updateById(id, data, { new: returnNew = true, runValidators = true, ...rest } = {}) {
    return this.Model.findByIdAndUpdate(id, data, {
      new: returnNew,
      runValidators,
      ...rest,
    })
  }

  /**
   * Deletes one document by id.
   */
  async deleteById(id) {
    return this.Model.findByIdAndDelete(id)
  }

  /**
   * Checks whether at least one document matches query.
   */
  async exists(query = {}) {
    return this.Model.exists(query)
  }

  /**
   * Counts documents matching query.
   */
  async count(query = {}) {
    return this.Model.countDocuments(query)
  }

  /**
   * Alias kept for API familiarity with Mongoose naming.
   */
  async findByIdAndUpdate(id, data, options = {}) {
    return this.updateById(id, data, options)
  }

  /**
   * Alias kept for API familiarity with Mongoose naming.
   */
  async findByIdAndDelete(id) {
    return this.deleteById(id)
  }
}

export default Repository
