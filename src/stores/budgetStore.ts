import { create } from 'zustand'
import { financeApi } from '../api/financeApi'

import type {
  Budget,
  CreateBudgetInput,
  UpdateBudgetInput,
} from '../types/budget'

interface BudgetState {
  budgets: Budget[]
  isLoading: boolean
  isSaving: boolean
  error: string | null

  fetchBudgets: () => Promise<void>
  createBudget: (input: CreateBudgetInput) => Promise<boolean>
  updateBudget: (
    id: string,
    input: UpdateBudgetInput,
  ) => Promise<boolean>
  deleteBudget: (id: string) => Promise<boolean>
  clearError: () => void
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message
  }

  return 'Ocorreu um erro inesperado.'
}

export const useBudgetStore = create<BudgetState>((set, get) => ({
  budgets: [],
  isLoading: false,
  isSaving: false,
  error: null,

  async fetchBudgets() {
    set({ isLoading: true, error: null })

    try {
      const budgets = await financeApi.budgets.list()

      set({ budgets })
    } catch (error: unknown) {
      set({ error: getErrorMessage(error) })
    } finally {
      set({ isLoading: false })
    }
  },

  async createBudget(input) {
    if (get().isSaving) {
      return false
    }

    set({ isSaving: true, error: null })

    try {
      const budget = await financeApi.budgets.create(input)

      set((state) => ({
        budgets: [...state.budgets, budget],
      }))

      return true
    } catch (error: unknown) {
      set({ error: getErrorMessage(error) })

      return false
    } finally {
      set({ isSaving: false })
    }
  },

  async updateBudget(id, input) {
    if (get().isSaving) {
      return false
    }

    set({ isSaving: true, error: null })

    try {
      const updated = await financeApi.budgets.update(id, input)

      set((state) => ({
        budgets: state.budgets.map((budget) =>
          budget.id === id ? updated : budget,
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

  async deleteBudget(id) {
    if (get().isSaving) {
      return false
    }

    set({ isSaving: true, error: null })

    try {
      await financeApi.budgets.remove(id)

      set((state) => ({
        budgets: state.budgets.filter(
          (budget) => budget.id !== id,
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