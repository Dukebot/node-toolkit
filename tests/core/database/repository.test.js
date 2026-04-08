import { describe, expect, it, vi } from 'vitest'

import { Repository } from '../../../src/infra/database/repository.js'

function createChainable(execResult) {
  const q = {
    sort: vi.fn().mockReturnThis(),
    limit: vi.fn().mockReturnThis(),
    skip: vi.fn().mockReturnThis(),
    populate: vi.fn().mockReturnThis(),
    lean: vi.fn().mockReturnThis(),
    exec: vi.fn().mockResolvedValue(execResult),
  }
  return q
}

describe('Repository', () => {
  it('throws when Model is missing', () => {
    expect(() => new Repository()).toThrow('Model is required!')
  })

  it('find composes query options and executes', async () => {
    const q = createChainable([{ id: 1 }])
    const Model = { find: vi.fn().mockReturnValue(q) }
    const repo = new Repository(Model)

    const result = await repo.find(
      { active: true },
      { projection: 'name', sort: '-createdAt', limit: 10, skip: 5, populate: 'roles', lean: true }
    )

    expect(Model.find).toHaveBeenCalledWith({ active: true }, 'name')
    expect(q.sort).toHaveBeenCalledWith('-createdAt')
    expect(q.limit).toHaveBeenCalledWith(10)
    expect(q.skip).toHaveBeenCalledWith(5)
    expect(q.populate).toHaveBeenCalledWith('roles')
    expect(q.lean).toHaveBeenCalled()
    expect(result).toEqual([{ id: 1 }])
  })

  it('updateById applies defaults (new=true, runValidators=true)', async () => {
    const Model = {
      findByIdAndUpdate: vi.fn().mockResolvedValue({ id: 'u1' }),
    }
    const repo = new Repository(Model)

    await repo.updateById('u1', { name: 'John' })

    expect(Model.findByIdAndUpdate).toHaveBeenCalledWith(
      'u1',
      { name: 'John' },
      expect.objectContaining({ new: true, runValidators: true })
    )
  })
})
