import { useToastStore } from '../../stores/toastStore'
import type { Category } from '../../types/category'
import type { Transaction } from '../../types/transaction'
import { createTransactionsCsv, downloadCsv } from '../../utils/csv'
import { PrintReport } from './PrintReport'
import './reports.css'

interface ReportActionsProps {
  transactions: Transaction[]
  categories: Category[]
  startDate: string
  endDate: string
}

export function ReportActions({
  transactions,
  categories,
  startDate,
  endDate,
}: ReportActionsProps) {
  const addToast = useToastStore((state) => state.addToast)

  function handleExport() {
    if (transactions.length === 0) return

    try {
      const csv = createTransactionsCsv(transactions, categories)
      const period = `${startDate || 'inicio'}_${endDate || 'fim'}`

      downloadCsv(csv, `relatorio-financeiro_${period}.csv`)
      addToast('Download do relatório iniciado.', 'success')
    } catch (error: unknown) {
      addToast(
        error instanceof Error
          ? error.message
          : 'Não foi possível exportar o relatório.',
        'error',
      )
    }
  }

  return (
    <>
      <div className="report-actions">
        <button
          type="button"
          className="report-actions__button"
          disabled={transactions.length === 0}
          onClick={handleExport}
        >
          Exportar CSV
        </button>

        <button
          type="button"
          className="report-actions__button"
          disabled={transactions.length === 0}
          onClick={() => window.print()}
        >
          Imprimir / PDF
        </button>

        <span className="report-actions__count">
          {transactions.length} registro(s) para exportação
        </span>
      </div>

      <PrintReport
        transactions={transactions}
        categories={categories}
        startDate={startDate}
        endDate={endDate}
      />
    </>
  )
}