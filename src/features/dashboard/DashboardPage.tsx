import { useEffect, useMemo } from 'react'
import { ErrorState } from '../../components/ui/ErrorState'
import { Loading } from '../../components/ui/Loading'
import { useCategoryStore } from '../../stores/categoryStore'
import { useFilterStore } from '../../stores/filterStore'
import { useTransactionStore } from '../../stores/transactionStore'
import { calculateFinancialSummary } from '../../utils/financialSummary'
import { formatCurrency } from '../../utils/currency'
import { filterTransactions } from '../../utils/selectors'
import { ReportActions } from '../reports/ReportActions'
import { TransactionFilters } from '../transactions/TransactionFilters'
import { FinancialCharts } from './FinancialCharts'
import './dashboard.css'

export function DashboardPage() {
  const transactions = useTransactionStore((state) => state.transactions)
  const isLoading = useTransactionStore((state) => state.isLoading)
  const error = useTransactionStore((state) => state.error)
  const fetchTransactions = useTransactionStore(
    (state) => state.fetchTransactions,
  )

  const categories = useCategoryStore((state) => state.categories)
  const categoryLoading = useCategoryStore((state) => state.isLoading)
  const categoryError = useCategoryStore((state) => state.error)
  const fetchCategories = useCategoryStore(
    (state) => state.fetchCategories,
  )

  const filters = useFilterStore((state) => state.filters)

  useEffect(() => {
    void fetchTransactions()
    void fetchCategories()
  }, [fetchTransactions, fetchCategories])

  const filteredTransactions = useMemo(
    () => filterTransactions(transactions, filters),
    [transactions, filters],
  )

  const summary = useMemo(
    () => calculateFinancialSummary(filteredTransactions),
    [filteredTransactions],
  )

  const invalidRange = Boolean(
    filters.startDate &&
    filters.endDate &&
    filters.startDate > filters.endDate,
  )

  return (
    <section className="dashboard" aria-labelledby="dashboard-title">
      <div>
        <h1 id="dashboard-title">Dashboard financeiro</h1>

        <p className="page-description">
          Acompanhe os resultados das movimentações filtradas.
        </p>
      </div>

      <TransactionFilters />

      {categoryError && (
        <ErrorState
          message={categoryError}
          onRetry={() => void fetchCategories()}
        />
      )}

      {invalidRange ? (
        <p role="alert">
          A data inicial deve ser anterior ou igual à data final.
        </p>
      ) : isLoading || categoryLoading ? (
        <Loading message="Carregando indicadores e gráficos..." />
      ) : error ? (
        <ErrorState
          message={error}
          onRetry={() => void fetchTransactions()}
        />
      ) : categoryError ? null : (
        <>
          <ReportActions
            transactions={filteredTransactions}
            categories={categories}
            startDate={filters.startDate}
            endDate={filters.endDate}
          />

          <div className="dashboard__cards">
            <article className="dashboard-card dashboard-card--income">
              <h2>Receitas</h2>
              <p>{formatCurrency(summary.incomeInCents)}</p>
            </article>

            <article className="dashboard-card dashboard-card--expense">
              <h2>Despesas</h2>
              <p>{formatCurrency(summary.expenseInCents)}</p>
            </article>

            <article className="dashboard-card dashboard-card--balance">
              <h2>Saldo</h2>
              <p
                className={
                  summary.balanceInCents < 0
                    ? 'dashboard-card__negative'
                    : undefined
                }
              >
                {formatCurrency(summary.balanceInCents)}
              </p>
            </article>
          </div>

          <p className="dashboard__count">
            {filteredTransactions.length} movimentação(ões) no período.
          </p>

          <FinancialCharts
            transactions={filteredTransactions}
            categories={categories}
          />
        </>
      )}
    </section>
  )
}

export default DashboardPage