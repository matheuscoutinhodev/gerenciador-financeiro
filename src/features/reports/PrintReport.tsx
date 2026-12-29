import type { Category } from '../../types/category'
import type { Transaction } from '../../types/transaction'
import { formatCurrency } from '../../utils/currency'
import { calculateFinancialSummary } from '../../utils/financialSummary'

interface PrintReportProps {
  transactions: Transaction[]
  categories: Category[]
  startDate: string
  endDate: string
}

function formatDate(date: string): string {
  return date.split('-').reverse().join('/')
}

export function PrintReport({
  transactions,
  categories,
  startDate,
  endDate,
}: PrintReportProps) {
  const summary = calculateFinancialSummary(transactions)
  const categoryNames = new Map(
    categories.map((category) => [category.id, category.name]),
  )

  return (
    <section className="print-report" aria-labelledby="print-report-title">
      <h1 id="print-report-title">Relatório financeiro</h1>

      <p>
        Período {startDate ? formatDate(startDate) : 'Inicial aberto'}
        {' até '}
        {endDate ? formatDate(endDate) : 'Final aberto'}
      </p>

      <div className="print-report__summary">
        <p>Receitas {formatCurrency(summary.incomeInCents)}</p>
        <p>Despesas {formatCurrency(summary.expenseInCents)}</p>
        <p>Saldo {formatCurrency(summary.balanceInCents)}</p>
      </div>

      <table>
        <thead>
          <tr>
            <th scope="col">Data</th>
            <th scope="col">Descrição</th>
            <th scope="col">Tipo</th>
            <th scope="col">Categoria</th>
            <th scope="col">Valor</th>
          </tr>
        </thead>

        <tbody>
          {transactions.map((transaction) => (
            <tr key={transaction.id}>
              <td>{formatDate(transaction.date)}</td>
              <td>{transaction.description}</td>
              <td>
                {transaction.type === 'INCOME' ? 'Receita' : 'Despesa'}
              </td>
              <td>
                {categoryNames.get(transaction.categoryId)
                  ?? 'Categoria indisponível'}
              </td>
              <td>{formatCurrency(transaction.amountInCents)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}