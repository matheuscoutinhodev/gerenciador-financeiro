import type { Category } from '../types/category'
import type { Transaction } from '../types/transaction'

function escapeCsv(value: string): string {
  const normalized = value.replace(/^[\s]*[=+\-@]/, (match) => `'${match}`)

  return `"${normalized.replace(/"/g, '""')}"`
}

export function createTransactionsCsv(
  transactions: Transaction[],
  categories: Category[],
): string {
  const categoryMap = new Map(
    categories.map((category) => [category.id, category.name]),
  )

  const rows = [
    [
      'Data',
      'Descrição',
      'Tipo',
      'Categoria',
      'Valor (R$)',
    ],
    ...transactions.map((transaction) => [
      transaction.date,
      transaction.description,
      transaction.type === 'INCOME' ? 'Receita' : 'Despesa',
      categoryMap.get(transaction.categoryId) ?? 'Categoria indisponível',
      (transaction.amountInCents / 100).toFixed(2).replace('.', ','),
    ]),
  ]

  return rows
    .map((row) => row.map(escapeCsv).join(';'))
    .join('\r\n')
}

export function downloadCsv(content: string, fileName: string): void {
  const blob = new Blob(['\uFEFF', content], {
    type: 'text/csv;charset=utf-8;',
  })

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = fileName

  document.body.appendChild(link)
  link.click()
  link.remove()

  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}