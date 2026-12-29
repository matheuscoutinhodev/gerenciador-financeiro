import { describe, expect, it } from 'vitest'
import type { Budget } from '../types/budget'
import type { Transaction } from '../types/transaction'
import { calculateBudgetProgress } from './budgetProgress'
import { calculateFinancialSummary } from './financialSummary'
import { filterTransactions } from './selectors'
import type { TransactionFilters } from '../stores/filterStore'

const transactions: Transaction[] = [
  {
    id: '1',
    description: 'Salário',
    amountInCents: 300000,
    date: '2026-12-05',
    type: 'INCOME',
    categoryId: 'salary',
  },
  {
    id: '2',
    description: 'Supermercado',
    amountInCents: 8000,
    date: '2026-12-10',
    type: 'EXPENSE',
    categoryId: 'food',
  },
  {
    id: '3',
    description: 'Ônibus',
    amountInCents: 2000,
    date: '2026-12-15',
    type: 'EXPENSE',
    categoryId: 'transport',
  },
]

const filters: TransactionFilters = {
  startDate: '2026-12-01',
  endDate: '2026-12-31',
  type: null,
  categoryId: null,
}

const budget: Budget = {
  id: 'budget-1',
  month: '2026-12',
  limitInCents: 10000,
  categoryId: 'food',
}

describe('calculateFinancialSummary', () => {
  it('Calculate_WithTransactions_ReturnsCorrectTotals', () => {
    const result = calculateFinancialSummary(transactions)

    expect(result).toEqual({
      incomeInCents: 300000,
      expenseInCents: 10000,
      balanceInCents: 290000,
    })
  })

  it('Calculate_WithEmptyList_ReturnsZeroTotals', () => {
    const result = calculateFinancialSummary([])

    expect(result).toEqual({
      incomeInCents: 0,
      expenseInCents: 0,
      balanceInCents: 0,
    })
  })

  it('Calculate_WithOnlyExpenses_ReturnsNegativeBalance', () => {
    const expenses = transactions.filter(
      (transaction) => transaction.type === 'EXPENSE',
    )

    const result = calculateFinancialSummary(expenses)

    expect(result.balanceInCents).toBe(-10000)
  })
})

describe('filterTransactions', () => {
  it('Filter_WithExpenseType_ReturnsOnlyExpenses', () => {
    const result = filterTransactions(transactions, {
      ...filters,
      type: 'EXPENSE',
    })

    expect(result).toHaveLength(2)
    expect(result.every((item) => item.type === 'EXPENSE')).toBe(true)
  })

  it('Filter_WithCategory_ReturnsMatchingTransactions', () => {
    const result = filterTransactions(transactions, {
      ...filters,
      categoryId: 'food',
    })

    expect(result).toHaveLength(1)
    expect(result[0]?.id).toBe('2')
  })

  it('Filter_WithDifferentMonth_ReturnsEmptyList', () => {
    const result = filterTransactions(transactions, {
      ...filters,
      startDate: '2027-01-01',
      endDate: '2027-01-31',
    })

    expect(result).toEqual([])
  })

  it('Filter_WithBoundaryDates_IncludesBothDates', () => {
    const result = filterTransactions(transactions, {
      ...filters,
      startDate: '2026-12-10',
      endDate: '2026-12-15',
    })

    expect(result).toHaveLength(2)
  })

  it('Filter_WithOpenDateRange_ReturnsAllTransactions', () => {
    const result = filterTransactions(transactions, {
      startDate: '',
      endDate: '',
      type: null,
      categoryId: null,
    })

    expect(result).toHaveLength(3)
  })
})

describe('calculateBudgetProgress', () => {
  it('Calculate_WithCategory_ReturnsCategoryExpenses', () => {
    const result = calculateBudgetProgress(budget, transactions)

    expect(result).toEqual({
      spentInCents: 8000,
      remainingInCents: 2000,
      percentage: 80,
      status: 'warning',
    })
  })

  it('Calculate_WithGeneralBudget_ReturnsAllMonthlyExpenses', () => {
    const result = calculateBudgetProgress(
      { ...budget, categoryId: null },
      transactions,
    )

    expect(result.spentInCents).toBe(10000)
    expect(result.percentage).toBe(100)
    expect(result.status).toBe('exceeded')
  })

  it('Calculate_WithDifferentMonth_ReturnsZeroSpent', () => {
    const result = calculateBudgetProgress(
      { ...budget, month: '2027-01' },
      transactions,
    )

    expect(result.spentInCents).toBe(0)
    expect(result.status).toBe('normal')
  })

  it('Calculate_WithExceededLimit_ReturnsNegativeRemaining', () => {
    const result = calculateBudgetProgress(
      { ...budget, limitInCents: 5000 },
      transactions,
    )

    expect(result.remainingInCents).toBe(-3000)
    expect(result.percentage).toBe(160)
    expect(result.status).toBe('exceeded')
  })
})