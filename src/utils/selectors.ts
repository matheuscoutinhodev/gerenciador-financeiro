import type { Transaction } from '../types/transaction'
import type { TransactionFilters } from '../stores/filterStore'

export function filterTransactions(
  transactions: Transaction[],
  filters: TransactionFilters,
): Transaction[] {
  return transactions.filter((transaction) => {
    if (
      filters.startDate &&
      transaction.date < filters.startDate
    ) {
      return false
    }

    if (
      filters.endDate &&
      transaction.date > filters.endDate
    ) {
      return false
    }

    if (
      filters.type !== null &&
      transaction.type !== filters.type
    ) {
      return false
    }

    if (
      filters.categoryId !== null &&
      transaction.categoryId !== filters.categoryId
    ) {
      return false
    }

    return true
  })
}