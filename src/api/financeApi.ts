import type { CrudApi, FinanceApi } from '../types/api'
import type { Budget, CreateBudgetInput, UpdateBudgetInput } from '../types/budget'
import type { Category, CreateCategoryInput, UpdateCategoryInput } from '../types/category'
import type { Transaction, CreateTransactionInput, UpdateTransactionInput } from '../types/transaction'
import { isBudget, isCategory, isTransaction } from '../utils/financeGuards'
import { request } from './http'
import { mockFinanceApi } from './mock/mockFinanceApi'

function createHttpResource<TEntity, TCreate, TUpdate>(
  baseUrl: string,
  path: string,
  isEntity: (value: unknown) => value is TEntity,
): CrudApi<TEntity, TCreate, TUpdate> {
  function parseEntity(value: unknown): TEntity {
    if (!isEntity(value)) {
      throw new Error(`Resposta inválida da API em ${path}.`)
    }

    return value
  }

  return {
    async list() {
      const data = await request<unknown>(baseUrl, path)

      if (!Array.isArray(data)) {
        throw new Error(`Lista inválida da API em ${path}.`)
      }

      return data.map(parseEntity)
    },

    async getById(id) {
      const data = await request<unknown>(
        baseUrl,
        `${path}/${encodeURIComponent(id)}`,
      )

      return parseEntity(data)
    },

    async create(input) {
      const data = await request<unknown>(baseUrl, path, {
        method: 'POST',
        body: JSON.stringify(input),
      })

      return parseEntity(data)
    },

    async update(id, input) {
      const data = await request<unknown>(
        baseUrl,
        `${path}/${encodeURIComponent(id)}`,
        {
          method: 'PATCH',
          body: JSON.stringify(input),
        },
      )

      return parseEntity(data)
    },

    async remove(id) {
      await request<void>(
        baseUrl,
        `${path}/${encodeURIComponent(id)}`,
        { method: 'DELETE' },
      )
    },
  }
}

function createHttpFinanceApi(baseUrl: string): FinanceApi {
  return {
    transactions: createHttpResource<
      Transaction,
      CreateTransactionInput,
      UpdateTransactionInput
    >(baseUrl, 'transactions', isTransaction),

    categories: createHttpResource<
      Category,
      CreateCategoryInput,
      UpdateCategoryInput
    >(baseUrl, 'categories', isCategory),

    budgets: createHttpResource<
      Budget,
      CreateBudgetInput,
      UpdateBudgetInput
    >(baseUrl, 'budgets', isBudget),
  }
}

const apiUrl = import.meta.env.VITE_API_URL?.trim()

export const financeApi: FinanceApi = apiUrl
  ? createHttpFinanceApi(apiUrl)
  : mockFinanceApi