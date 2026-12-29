import { create } from 'zustand'
import { financeApi } from '../api/financeApi'

import type {
  Transaction,
  CreateTransactionInput,
  UpdateTransactionInput,
} from '../types/transaction'

interface TransactionState {
  transactions: Transaction[]
  isLoading: boolean
  isSaving: boolean
  error: string | null

  fetchTransactions: () => Promise<void>
  createTransaction: (input: CreateTransactionInput) => Promise<boolean>
  updateTransaction: (
    id: string,
    input: UpdateTransactionInput,
  ) => Promise<boolean>
  deleteTransaction: (id: string) => Promise<boolean>
  clearError: () => void
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message
  }

  return 'Ocorreu um erro inesperado.'
}

export const useTransactionStore = create<TransactionState>((set, get) => ({
  transactions: [],
  isLoading: false,
  isSaving: false,
  error: null,

  async fetchTransactions() {
    set({ isLoading: true, error: null })

    try {
      const transactions = await financeApi.transactions.list()

      set({ transactions })
    } catch (error: unknown) {
      set({ error: getErrorMessage(error) })
    } finally {
      set({ isLoading: false })
    }
  },

  async createTransaction(input) {
    if (get().isSaving) {
      return false
    }

    set({ isSaving: true, error: null })

    try {
      const transaction = await financeApi.transactions.create(input)

      set((state) => ({
        transactions: [...state.transactions, transaction],
      }))

      return true
    } catch (error: unknown) {
      set({ error: getErrorMessage(error) })

      return false
    } finally {
      set({ isSaving: false })
    }
  },

  async updateTransaction(id, input) {
    if (get().isSaving) {
      return false
    }

    set({ isSaving: true, error: null })

    try {
      const updated = await financeApi.transactions.update(id, input)

      set((state) => ({
        transactions: state.transactions.map((transaction) =>
          transaction.id === id ? updated : transaction,
        ),
      }))

      return true
    } catch (error: unknown) {
      set({ error: getErrorMessage(error) })

      return false
    } finally {
      set({ isSaving: false })
    }
  },

  async deleteTransaction(id) {
    if (get().isSaving) {
      return false
    }

    set({ isSaving: true, error: null })

    try {
      await financeApi.transactions.remove(id)

      set((state) => ({
        transactions: state.transactions.filter(
          (transaction) => transaction.id !== id,
        ),
      }))

      return true
    } catch (error: unknown) {
      set({ error: getErrorMessage(error) })

      return false
    } finally {
      set({ isSaving: false })
    }
  },

  clearError() {
    set({ error: null })
  },
}))