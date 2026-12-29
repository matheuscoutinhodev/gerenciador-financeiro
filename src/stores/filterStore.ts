import { create } from 'zustand'

import type { TransactionType } from '../types/transaction'

export interface TransactionFilters {
  startDate: string
  endDate: string
  type: TransactionType | null
  categoryId: string | null
}

interface FilterState {
  filters: TransactionFilters
  setDateRange: (startDate: string, endDate: string) => void
  setType: (type: TransactionType | null) => void
  setCategory: (categoryId: string | null) => void
  resetFilters: () => void
}

function formatLocalDate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function getCurrentMonthFilters(): TransactionFilters {
  const now = new Date()

  const firstDay = new Date(
    now.getFullYear(),
    now.getMonth(),
    1,
  )

  const lastDay = new Date(
    now.getFullYear(),
    now.getMonth() + 1,
    0,
  )

  return {
    startDate: formatLocalDate(firstDay),
    endDate: formatLocalDate(lastDay),
    type: null,
    categoryId: null,
  }
}

export const useFilterStore = create<FilterState>((set) => ({
  filters: getCurrentMonthFilters(),

  setDateRange(startDate, endDate) {
    set((state) => ({
      filters: {
        ...state.filters,
        startDate,
        endDate,
      },
    }))
  },

  setType(type) {
    set((state) => ({
      filters: {
        ...state.filters,
        type,
        categoryId: null,
      },
    }))
  },

  setCategory(categoryId) {
    set((state) => ({
      filters: {
        ...state.filters,
        categoryId,
      },
    }))
  },

  resetFilters() {
    set({ filters: getCurrentMonthFilters() })
  },
}))