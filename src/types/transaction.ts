export type TransactionType = 'INCOME' | 'EXPENSE'

export interface Transaction {
  id: string
  description: string
  amountInCents: number
  date: string
  type: TransactionType
  categoryId: string
}

export type CreateTransactionInput = Omit<Transaction, 'id'>

export type UpdateTransactionInput = Partial<CreateTransactionInput>