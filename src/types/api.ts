import type {
  Category,
  CreateCategoryInput,
  UpdateCategoryInput,
} from './category'

import type {
  Transaction,
  CreateTransactionInput,
  UpdateTransactionInput,
} from './transaction'

import type {
  Budget,
  CreateBudgetInput,
  UpdateBudgetInput,
} from './budget'

export interface CrudApi<TEntity, TCreate, TUpdate> {
  list: () => Promise<TEntity[]>
  getById: (id: string) => Promise<TEntity>
  create: (input: TCreate) => Promise<TEntity>
  update: (id: string, input: TUpdate) => Promise<TEntity>
  remove: (id: string) => Promise<void>
}

export interface FinanceApi {
  transactions: CrudApi<
    Transaction,
    CreateTransactionInput,
    UpdateTransactionInput
  >

  categories: CrudApi<
    Category,
    CreateCategoryInput,
    UpdateCategoryInput
  >

  budgets: CrudApi<
    Budget,
    CreateBudgetInput,
    UpdateBudgetInput
  >
}