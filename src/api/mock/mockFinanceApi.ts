import type { CrudApi, FinanceApi } from '../../types/api'
import type {
  Category,
  CreateCategoryInput,
  UpdateCategoryInput,
} from '../../types/category'
import type {
  Transaction,
  CreateTransactionInput,
  UpdateTransactionInput,
} from '../../types/transaction'
import type {
  Budget,
  CreateBudgetInput,
  UpdateBudgetInput,
} from '../../types/budget'
import {
  isBudget,
  isCategory,
  isTransaction,
} from '../../utils/financeGuards'
import { readStorage, writeStorage } from './storage'

const LATENCY_MS = 350

function delay(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, LATENCY_MS)
  })
}

function createMockResource<
  TEntity extends { id: string },
  TCreate,
  TUpdate extends Partial<TEntity>,
>(
  key: string,
  isEntity: (value: unknown) => value is TEntity,
  buildEntity: (input: TCreate, id: string) => TEntity,
): CrudApi<TEntity, TCreate, TUpdate> {
  function readItems(): TEntity[] {
    return readStorage(key, isEntity)
  }

  return {
    async list() {
      await delay()
      return readItems()
    },

    async getById(id) {
      await delay()

      const entity = readItems().find(
        (item) => item.id === id,
      )

      if (!entity) {
        throw new Error('Registro não encontrado.')
      }

      return entity
    },

    async create(input) {
      await delay()

      const items = readItems()
      const entity = buildEntity(input, crypto.randomUUID())

      if (!isEntity(entity)) {
        throw new Error('Dados inválidos para criação.')
      }

      writeStorage(key, [...items, entity])

      return entity
    },

    async update(id, input) {
      await delay()

      const items = readItems()
      const index = items.findIndex((item) => item.id === id)
      const current = items[index]

      if (!current) {
        throw new Error('Registro não encontrado.')
      }

      const updated = {
        ...current,
        ...input,
        id,
      }

      if (!isEntity(updated)) {
        throw new Error('Dados inválidos para atualização.')
      }

      items[index] = updated

      writeStorage(key, items)

      return updated
    },

    async remove(id) {
      await delay()

      const items = readItems()

      if (!items.some((item) => item.id === id)) {
        throw new Error('Registro não encontrado.')
      }

      writeStorage(
        key,
        items.filter((item) => item.id !== id),
      )
    },
  }
}

export const mockFinanceApi: FinanceApi = {
  transactions: createMockResource<
    Transaction,
    CreateTransactionInput,
    UpdateTransactionInput
  >(
    'finance.transactions',
    isTransaction,
    (input, id) => ({ ...input, id }),
  ),

  categories: createMockResource<
    Category,
    CreateCategoryInput,
    UpdateCategoryInput
  >(
    'finance.categories',
    isCategory,
    (input, id) => ({ ...input, id }),
  ),

  budgets: createMockResource<
    Budget,
    CreateBudgetInput,
    UpdateBudgetInput
  >(
    'finance.budgets',
    isBudget,
    (input, id) => ({ ...input, id }),
  ),
}