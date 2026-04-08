import { mkdir, readFile, rm, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'

export class DiskStorage {
  constructor({ baseDir = 'storage' } = {}) {
    this.baseDir = path.resolve(baseDir)
  }

  resolvePath(key) {
    return path.resolve(this.baseDir, key)
  }

  async put(key, data) {
    const filePath = this.resolvePath(key)
    await mkdir(path.dirname(filePath), { recursive: true })
    await writeFile(filePath, data)
    return { key }
  }

  async get(key, options = {}) {
    const { encoding = null } = options
    const filePath = this.resolvePath(key)
    return readFile(filePath, encoding ? { encoding } : undefined)
  }

  async delete(key) {
    const filePath = this.resolvePath(key)
    await rm(filePath, { force: true })
    return { key, deleted: true }
  }

  async exists(key) {
    try {
      await stat(this.resolvePath(key))
      return true
    } catch {
      return false
    }
  }
}
