import { create } from 'zustand'
import { financeApi } from '../api/financeApi'

import type {
  Category,
  CreateCategoryInput,
  UpdateCategoryInput,
} from '../types/category'

interface CategoryState {
  categories: Category[]
  isLoading: boolean
  isSaving: boolean
  error: string | null

  fetchCategories: () => Promise<void>
  createCategory: (input: CreateCategoryInput) => Promise<boolean>
  updateCategory: (
    id: string,
    input: UpdateCategoryInput,
  ) => Promise<boolean>
  deleteCategory: (id: string) => Promise<boolean>
  clearError: () => void
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message
  }

  return 'Ocorreu um erro inesperado.'
}

export const useCategoryStore = create<CategoryState>((set, get) => ({
  categories: [],
  isLoading: false,
  isSaving: false,
  error: null,

  async fetchCategories() {
    set({ isLoading: true, error: null })

    try {
      const categories = await financeApi.categories.list()

      set({ categories })
    } catch (error: unknown) {
      set({ error: getErrorMessage(error) })
    } finally {
      set({ isLoading: false })
    }
  },

  async createCategory(input) {
    if (get().isSaving) {
      return false
    }

    set({ isSaving: true, error: null })

    try {
      const category = await financeApi.categories.create(input)

      set((state) => ({
        categories: [...state.categories, category],
      }))

      return true
    } catch (error: unknown) {
      set({ error: getErrorMessage(error) })

      return false
    } finally {
      set({ isSaving: false })
    }
  },

  async updateCategory(id, input) {
    if (get().isSaving) {
      return false
    }

    set({ isSaving: true, error: null })

    try {
      const updated = await financeApi.categories.update(id, input)

      set((state) => ({
        categories: state.categories.map((category) =>
          category.id === id ? updated : category,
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

  async deleteCategory(id) {
    if (get().isSaving) {
      return false
    }

    set({ isSaving: true, error: null })

    try {
      await financeApi.categories.remove(id)

      set((state) => ({
        categories: state.categories.filter(
          (category) => category.id !== id,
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