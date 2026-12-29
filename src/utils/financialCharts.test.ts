import { describe, expect, it } from 'vitest'
import type { Category } from '../types/category'
import type { Transaction } from '../types/transaction'
import { calculateCategoryExpenses } from './financialCharts'

const categories: Category[] = [
  {
    id: 'food',
    name: 'Alimentação',
    type: 'EXPENSE',
    color: '#15803d',
    icon: '🍔',
  },
  {
    id: 'transport',
    name: 'Transporte',
    type: 'EXPENSE',
    color: '#1d4ed8',
    icon: '🚗',
  },
]

const transactions: Transaction[] = [
  {
    id: '1',
    description: 'Mercado',
    amountInCents: 6000,
    date: '2026-12-10',
    type: 'EXPENSE',
    categoryId: 'food',
  },
  {
    id: '2',
    description: 'Padaria',
    amountInCents: 2000,
    date: '2026-12-11',
    type: 'EXPENSE',
    categoryId: 'food',
  },
  {
    id: '3',
    description: 'Ônibus',
    amountInCents: 2000,
    date: '2026-12-12',
    type: 'EXPENSE',
    categoryId: 'transport',
  },
  {
    id: '4',
    description: 'Salário',
    amountInCents: 300000,
    date: '2026-12-05',
    type: 'INCOME',
    categoryId: 'salary',
  },
]

describe('calculateCategoryExpenses', () => {
  it('Calculate_WithExpenses_GroupsByCategory', () => {
    const result = calculateCategoryExpenses(
      transactions,
      categories,
    )

    expect(result).toHaveLength(2)

    expect(result[0]).toMatchObject({
      categoryId: 'food',
      amountInCents: 8000,
      percentage: 80,
    })

    expect(result[1]).toMatchObject({
      categoryId: 'transport',
      amountInCents: 2000,
      percentage: 20,
    })
  })

  it('Calculate_WithEmptyList_ReturnsEmptyList', () => {
    const result = calculateCategoryExpenses([], categories)

    expect(result).toEqual([])
  })

  it('Calculate_WithOnlyIncome_ReturnsEmptyList', () => {
    const income = transactions.filter(
      (transaction) => transaction.type === 'INCOME',
    )

    const result = calculateCategoryExpenses(income, categories)

    expect(result).toEqual([])
  })

  it('Calculate_WithMissingCategory_UsesFallback', () => {
    const result = calculateCategoryExpenses(
      transactions,
      [],
    )

    expect(result[0]).toMatchObject({
      categoryId: 'food',
      name: 'Categoria indisponível',
      color: '#64748b',
    })
  })

  it('Calculate_WithMultipleCategories_SortsByExpense', () => {
    const result = calculateCategoryExpenses(
      [...transactions].reverse(),
      categories,
    )

    expect(result.map((item) => item.categoryId)).toEqual([
      'food',
      'transport',
    ])
  })
})