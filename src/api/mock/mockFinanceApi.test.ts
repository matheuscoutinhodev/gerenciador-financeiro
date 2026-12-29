import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'

import type { CreateTransactionInput } from '../../types/transaction'
import { mockFinanceApi } from './mockFinanceApi'

const transactionInput: CreateTransactionInput = {
  description: 'Supermercado',
  amountInCents: 8000,
  date: '2026-12-10',
  type: 'EXPENSE',
  categoryId: 'food',
}

function createMemoryStorage(): Storage {
  const data = new Map<string, string>()

  return {
    get length() {
      return data.size
    },

    clear() {
      data.clear()
    },

    getItem(key) {
      return data.get(key) ?? null
    },

    key(index) {
      return Array.from(data.keys())[index] ?? null
    },

    removeItem(key) {
      data.delete(key)
    },

    setItem(key, value) {
      data.set(key, value)
    },
  }
}

async function resolveApi<T>(operation: Promise<T>): Promise<T> {
  const result = operation

  await vi.advanceTimersByTimeAsync(350)

  return result
}

describe('mockFinanceApi.transactions', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.stubGlobal('localStorage', createMemoryStorage())
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('List_WithoutRecords_ReturnsEmptyList', async () => {
    const result = await resolveApi(
      mockFinanceApi.transactions.list(),
    )

    expect(result).toEqual([])
  })

  it('Create_WithValidInput_PersistsTransaction', async () => {
    const created = await resolveApi(
      mockFinanceApi.transactions.create(transactionInput),
    )

    const list = await resolveApi(
      mockFinanceApi.transactions.list(),
    )

    expect(created.id).toBeTruthy()
    expect(created).toMatchObject(transactionInput)
    expect(list).toEqual([created])
  })

  it('GetById_WithExistingId_ReturnsTransaction', async () => {
    const created = await resolveApi(
      mockFinanceApi.transactions.create(transactionInput),
    )

    const result = await resolveApi(
      mockFinanceApi.transactions.getById(created.id),
    )

    expect(result).toEqual(created)
  })

  it('GetById_WithMissingId_ThrowsError', async () => {
    const operation = mockFinanceApi.transactions.getById('missing')
    const assertion = expect(operation).rejects.toThrow(
      'Registro não encontrado.',
    )

    await vi.advanceTimersByTimeAsync(350)
    await assertion
  })

  it('Update_WithExistingId_PersistsChanges', async () => {
    const created = await resolveApi(
      mockFinanceApi.transactions.create(transactionInput),
    )

    const updated = await resolveApi(
      mockFinanceApi.transactions.update(created.id, {
        amountInCents: 9500,
      }),
    )

    const persisted = await resolveApi(
      mockFinanceApi.transactions.getById(created.id),
    )

    expect(updated.amountInCents).toBe(9500)
    expect(updated.id).toBe(created.id)
    expect(persisted).toEqual(updated)
  })

  it('Remove_WithExistingId_DeletesTransaction', async () => {
    const created = await resolveApi(
      mockFinanceApi.transactions.create(transactionInput),
    )

    await resolveApi(
      mockFinanceApi.transactions.remove(created.id),
    )

    const list = await resolveApi(
      mockFinanceApi.transactions.list(),
    )

    expect(list).toEqual([])
  })

  it('Remove_WithMissingId_ThrowsError', async () => {
    const operation = mockFinanceApi.transactions.remove('missing')
    const assertion = expect(operation).rejects.toThrow(
      'Registro não encontrado.',
    )

    await vi.advanceTimersByTimeAsync(350)
    await assertion
  })
})