import mongoose from 'mongoose'
import { requireString } from './utils.js'

export class MongoClient {
  constructor(options = {}) {
    this.uri = requireString(options.uri, 'Mongo connection uri')
    this.options = options.options ?? {}
    this.mongoose = options.mongoose ?? mongoose
  }

  async connect() {
    await this.mongoose.connect(this.uri, this.options)
    return this.mongoose.connection
  }

  async disconnect() {
    await this.mongoose.disconnect()
  }
}
