import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'

import { financeApi } from '../api/financeApi'
import type { Category } from '../types/category'
import type { Budget } from '../types/budget'
import { useCategoryStore } from './categoryStore'
import { useBudgetStore } from './budgetStore'
import { useFilterStore } from './filterStore'

vi.mock('../api/financeApi', () => ({
  financeApi: {
    categories: {
      list: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      remove: vi.fn(),
    },
    budgets: {
      list: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      remove: vi.fn(),
    },
  },
}))

const category: Category = {
  id: 'food',
  name: 'Alimentação',
  type: 'EXPENSE',
  color: '#17634c',
  icon: '🍔',
}

const budget: Budget = {
  id: 'budget-1',
  month: '2026-12',
  limitInCents: 100000,
  categoryId: category.id,
}

beforeEach(() => {
  vi.resetAllMocks()

  useCategoryStore.setState(
    useCategoryStore.getInitialState(),
    true,
  )

  useBudgetStore.setState(
    useBudgetStore.getInitialState(),
    true,
  )

  useFilterStore.setState(
    useFilterStore.getInitialState(),
    true,
  )
})

describe('useCategoryStore', () => {
  it('FetchCategories_WithRecords_UpdatesState', async () => {
    vi.mocked(financeApi.categories.list)
      .mockResolvedValue([category])

    await useCategoryStore.getState().fetchCategories()

    const state = useCategoryStore.getState()

    expect(state.categories).toEqual([category])
    expect(state.isLoading).toBe(false)
    expect(state.error).toBeNull()
  })

  it('CreateCategory_WithValidInput_AddsCategory', async () => {
    vi.mocked(financeApi.categories.create)
      .mockResolvedValue(category)

    const input = {
      name: category.name,
      type: category.type,
      color: category.color,
      icon: category.icon,
    }

    const success = await useCategoryStore
      .getState()
      .createCategory(input)

    expect(success).toBe(true)
    expect(useCategoryStore.getState().categories)
      .toEqual([category])

    expect(financeApi.categories.create)
      .toHaveBeenCalledWith(input)
  })

  it('UpdateCategory_WithExistingId_UpdatesCategory', async () => {
    useCategoryStore.setState({
      categories: [category],
    })

    const updated: Category = {
      ...category,
      name: 'Mercado',
    }

    vi.mocked(financeApi.categories.update)
      .mockResolvedValue(updated)

    const success = await useCategoryStore
      .getState()
      .updateCategory(category.id, {
        name: updated.name,
      })

    expect(success).toBe(true)
    expect(useCategoryStore.getState().categories)
      .toEqual([updated])
  })

  it('DeleteCategory_WhenApiFails_PreservesCategory', async () => {
    useCategoryStore.setState({
      categories: [category],
    })

    vi.mocked(financeApi.categories.remove)
      .mockRejectedValue(new Error('Falha ao excluir.'))

    const success = await useCategoryStore
      .getState()
      .deleteCategory(category.id)

    const state = useCategoryStore.getState()

    expect(success).toBe(false)
    expect(state.categories).toEqual([category])
    expect(state.error).toBe('Falha ao excluir.')
    expect(state.isSaving).toBe(false)
  })
})

describe('useBudgetStore', () => {
  it('FetchBudgets_WithRecords_UpdatesState', async () => {
    vi.mocked(financeApi.budgets.list)
      .mockResolvedValue([budget])

    await useBudgetStore.getState().fetchBudgets()

    const state = useBudgetStore.getState()

    expect(state.budgets).toEqual([budget])
    expect(state.isLoading).toBe(false)
    expect(state.error).toBeNull()
  })

  it('CreateBudget_WithValidInput_AddsBudget', async () => {
    vi.mocked(financeApi.budgets.create)
      .mockResolvedValue(budget)

    const success = await useBudgetStore
      .getState()
      .createBudget({
        month: budget.month,
        categoryId: budget.categoryId,
        limitInCents: budget.limitInCents,
      })

    expect(success).toBe(true)
    expect(useBudgetStore.getState().budgets)
      .toEqual([budget])
  })

  it('UpdateBudget_WithExistingId_UpdatesLimit', async () => {
    useBudgetStore.setState({
      budgets: [budget],
    })

    const updated: Budget = {
      ...budget,
      limitInCents: 150000,
    }

    vi.mocked(financeApi.budgets.update)
      .mockResolvedValue(updated)

    const success = await useBudgetStore
      .getState()
      .updateBudget(budget.id, {
        limitInCents: updated.limitInCents,
      })

    expect(success).toBe(true)
    expect(useBudgetStore.getState().budgets)
      .toEqual([updated])
  })

  it('DeleteBudget_WithExistingId_RemovesBudget', async () => {
    useBudgetStore.setState({
      budgets: [budget],
    })

    vi.mocked(financeApi.budgets.remove)
      .mockResolvedValue(undefined)

    const success = await useBudgetStore
      .getState()
      .deleteBudget(budget.id)

    expect(success).toBe(true)
    expect(useBudgetStore.getState().budgets)
      .toEqual([])
  })

  it('CreateBudget_WhenApiFails_SetsError', async () => {
    vi.mocked(financeApi.budgets.create)
      .mockRejectedValue(new Error('Falha ao salvar limite.'))

    const success = await useBudgetStore
      .getState()
      .createBudget({
        month: budget.month,
        categoryId: budget.categoryId,
        limitInCents: budget.limitInCents,
      })

    const state = useBudgetStore.getState()

    expect(success).toBe(false)
    expect(state.budgets).toEqual([])
    expect(state.error).toBe('Falha ao salvar limite.')
    expect(state.isSaving).toBe(false)
  })
})

describe('useFilterStore', () => {
  it('SetType_WithSelectedCategory_ClearsCategory', () => {
    const state = useFilterStore.getState()

    state.setCategory(category.id)
    state.setType('INCOME')

    const filters = useFilterStore.getState().filters

    expect(filters.type).toBe('INCOME')
    expect(filters.categoryId).toBeNull()
  })

  it('SetDateRange_WithValidDates_UpdatesPeriod', () => {
    useFilterStore.getState().setDateRange(
      '2026-12-01',
      '2026-12-31',
    )

    expect(useFilterStore.getState().filters)
      .toMatchObject({
        startDate: '2026-12-01',
        endDate: '2026-12-31',
      })
  })

  it('ResetFilters_WithActiveFilters_RestoresDefaults', () => {
    const state = useFilterStore.getState()

    state.setType('EXPENSE')
    state.setCategory(category.id)
    state.setDateRange('2026-01-01', '2026-01-31')
    state.resetFilters()

    expect(useFilterStore.getState().filters)
      .toEqual(useFilterStore.getInitialState().filters)
  })
})