import type { Budget } from '../types/budget'
import type { Transaction } from '../types/transaction'

export interface BudgetProgress {
  spentInCents: number
  remainingInCents: number
  percentage: number
  status: 'normal' | 'warning' | 'exceeded'
}

export function calculateBudgetProgress(
  budget: Budget,
  transactions: Transaction[],
): BudgetProgress {
  const spentInCents = transactions
    .filter((transaction) =>
      transaction.type === 'EXPENSE' &&
      transaction.date.startsWith(`${budget.month}-`) &&
      (
        budget.categoryId === null ||
        transaction.categoryId === budget.categoryId
      ),
    )
    .reduce(
      (total, transaction) => total + transaction.amountInCents,
      0,
    )

  const percentage = budget.limitInCents > 0
    ? (spentInCents / budget.limitInCents) * 100
    : 0

  return {
    spentInCents,
    remainingInCents: budget.limitInCents - spentInCents,
    percentage,
    status: percentage >= 100
      ? 'exceeded'
      : percentage >= 80
        ? 'warning'
        : 'normal',
  }
}