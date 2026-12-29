import { useMemo } from 'react'
import type { Category } from '../../types/category'
import type { Transaction } from '../../types/transaction'
import { formatCurrency } from '../../utils/currency'
import { calculateCategoryExpenses } from '../../utils/financialCharts'
import { calculateFinancialSummary } from '../../utils/financialSummary'
import './financialCharts.css'

interface FinancialChartsProps {
  transactions: Transaction[]
  categories: Category[]
}

const percentageFormatter = new Intl.NumberFormat('pt-BR', {
  maximumFractionDigits: 1,
})

export function FinancialCharts({
  transactions,
  categories,
}: FinancialChartsProps) {
  const summary = useMemo(
    () => calculateFinancialSummary(transactions),
    [transactions],
  )

  const expensesByCategory = useMemo(
    () => calculateCategoryExpenses(transactions, categories),
    [transactions, categories],
  )

  const maxValue = Math.max(
    summary.incomeInCents,
    summary.expenseInCents,
    1,
  )

  const comparison = [
    {
      label: 'Receitas',
      value: summary.incomeInCents,
      kind: 'income',
    },
    {
      label: 'Despesas',
      value: summary.expenseInCents,
      kind: 'expense',
    },
  ]

  return (
    <div className="financial-charts">
      <section
        className="financial-chart"
        aria-labelledby="comparison-title"
      >
        <h2 id="comparison-title">Receitas e despesas</h2>

        {transactions.length === 0 ? (
          <p className="financial-chart__empty" role="status">
            Nenhuma movimentação para os filtros selecionados.
          </p>
        ) : (
          <ul className="financial-chart__list">
            {comparison.map((item) => (
              <li key={item.kind} className="financial-chart__item">
                <div className="financial-chart__label">
                  <span>{item.label}</span>
                  <strong>{formatCurrency(item.value)}</strong>
                </div>

                <div
                  className="financial-chart__track"
                  aria-hidden="true"
                >
                  <div
                    className={`financial-chart__bar financial-chart__bar--${item.kind}`}
                    style={{
                      width: `${(item.value / maxValue) * 100}%`,
                    }}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section
        className="financial-chart"
        aria-labelledby="category-chart-title"
      >
        <h2 id="category-chart-title">Despesas por categoria</h2>

        {expensesByCategory.length === 0 ? (
          <p className="financial-chart__empty" role="status">
            Nenhuma despesa para os filtros selecionados.
          </p>
        ) : (
          <ul className="financial-chart__list">
            {expensesByCategory.map((item) => (
              <li
                key={item.categoryId}
                className="financial-chart__item"
              >
                <div className="financial-chart__label">
                  <span>{item.name}</span>
                  <strong>{formatCurrency(item.amountInCents)}</strong>
                </div>

                <div
                  className="financial-chart__track"
                  aria-hidden="true"
                >
                  <div
                    className="financial-chart__bar"
                    style={{
                      width: `${item.percentage}%`,
                      backgroundColor: item.color,
                    }}
                  />
                </div>

                <span className="financial-chart__percentage">
                  {percentageFormatter.format(item.percentage)}% das despesas
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}