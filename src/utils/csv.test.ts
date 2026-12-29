import { describe, expect, it } from 'vitest'
import type { Category } from '../types/category'
import type { Transaction } from '../types/transaction'
import { createTransactionsCsv } from './csv'

const categories: Category[] = [
  {
    id: 'food',
    name: 'Alimentação',
    type: 'EXPENSE',
    color: '#17634c',
    icon: '🍔',
  },
]

const transaction: Transaction = {
  id: 'transaction-1',
  description: 'Supermercado',
  amountInCents: 2590,
  date: '2026-12-10',
  type: 'EXPENSE',
  categoryId: 'food',
}

describe('createTransactionsCsv', () => {
  it('Export_WithTransaction_FormatsValues', () => {
    const csv = createTransactionsCsv(
      [transaction],
      categories,
    )

    expect(csv).toBe(
      '"Data";"Descrição";"Tipo";"Categoria";"Valor (R$)"' +
      '\r\n' +
      '"2026-12-10";"Supermercado";"Despesa";' +
      '"Alimentação";"25,90"',
    )
  })

  it('Export_WithEmptyList_ReturnsHeader', () => {
    const csv = createTransactionsCsv([], categories)

    expect(csv).toBe(
      '"Data";"Descrição";"Tipo";"Categoria";"Valor (R$)"',
    )
  })

  it('Export_WithQuotes_EscapesDescription', () => {
    const csv = createTransactionsCsv(
      [
        {
          ...transaction,
          description: 'Compra "mensal"',
        },
      ],
      categories,
    )

    expect(csv).toContain('"Compra ""mensal"""')
  })

  it('Export_WithMissingCategory_UsesFallback', () => {
    const csv = createTransactionsCsv([transaction], [])

    expect(csv).toContain('"Categoria indisponível"')
  })

  it('Export_WithIncome_LabelsIncomeCorrectly', () => {
    const csv = createTransactionsCsv(
      [
        {
          ...transaction,
          type: 'INCOME',
        },
      ],
      categories,
    )

    expect(csv).toContain('"Receita"')
  })

  it('Export_WithMultipleTransactions_IncludesAllRows', () => {
    const csv = createTransactionsCsv(
      [
        transaction,
        {
          ...transaction,
          id: 'transaction-2',
          description: 'Padaria',
          amountInCents: 1200,
        },
      ],
      categories,
    )

    expect(csv.split('\r\n')).toHaveLength(3)
    expect(csv).toContain('"Padaria"')
    expect(csv).toContain('"12,00"')
  })
})