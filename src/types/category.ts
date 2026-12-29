import type { TransactionType } from './transaction'

export interface Category {
  id: string
  name: string
  type: TransactionType
  color: string
  icon: string
}

export type CreateCategoryInput = Omit<Category, 'id'>

export type UpdateCategoryInput = Partial<CreateCategoryInput>