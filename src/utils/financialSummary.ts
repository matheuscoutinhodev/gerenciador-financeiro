import type { Transaction } from '../types/transaction'

export interface FinancialSummary {
  incomeInCents: number
  expenseInCents: number
  balanceInCents: number
}

export function calculateFinancialSummary(
  transactions: Transaction[],
): FinancialSummary {
  let incomeInCents = 0
  let expenseInCents = 0

  for (const transaction of transactions) {
    if (transaction.type === 'INCOME') {
      incomeInCents += transaction.amountInCents
    } else {
      expenseInCents += transaction.amountInCents
    }
  }

  return {
    incomeInCents,
    expenseInCents,
    balanceInCents: incomeInCents - expenseInCents,
  }
}