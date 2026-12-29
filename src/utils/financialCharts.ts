import type { Category } from '../types/category'
import type { Transaction } from '../types/transaction'

export interface CategoryExpense {
  categoryId: string
  name: string
  color: string
  amountInCents: number
  percentage: number
}

export function calculateCategoryExpenses(
  transactions: Transaction[],
  categories: Category[],
): CategoryExpense[] {
  const totals = new Map<string, number>()
  let totalExpenses = 0

  for (const transaction of transactions) {
    if (transaction.type !== 'EXPENSE') continue

    const current = totals.get(transaction.categoryId) ?? 0

    totals.set(
      transaction.categoryId,
      current + transaction.amountInCents,
    )

    totalExpenses += transaction.amountInCents
  }

  if (totalExpenses === 0) return []

  const categoryMap = new Map(
    categories.map((category) => [category.id, category]),
  )

  return Array.from(totals.entries())
    .map(([categoryId, amountInCents]) => {
      const category = categoryMap.get(categoryId)

      return {
        categoryId,
        name: category?.name ?? 'Categoria indisponível',
        color: category?.color ?? '#64748b',
        amountInCents,
        percentage: (amountInCents / totalExpenses) * 100,
      }
    })
    .sort((a, b) => b.amountInCents - a.amountInCents)
}