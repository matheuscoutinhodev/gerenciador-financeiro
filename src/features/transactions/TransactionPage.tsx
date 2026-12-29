import { useEffect, useMemo, useState } from 'react'
import { EmptyState } from '../../components/ui/EmptyState'
import { ErrorState } from '../../components/ui/ErrorState'
import { Loading } from '../../components/ui/Loading'
import { useCategoryStore } from '../../stores/categoryStore'
import { useFilterStore } from '../../stores/filterStore'
import { useTransactionStore } from '../../stores/transactionStore'
import { useToastStore } from '../../stores/toastStore'
import type {
  Transaction,
  CreateTransactionInput,
} from '../../types/transaction'
import { filterTransactions } from '../../utils/selectors'
import { TransactionFilters } from './TransactionFilters'
import { TransactionForm } from './TransactionForm'
import './transactions.css'

const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

export function TransactionPage() {
  const transactions = useTransactionStore((state) => state.transactions)
  const isLoading = useTransactionStore((state) => state.isLoading)
  const isSaving = useTransactionStore((state) => state.isSaving)
  const error = useTransactionStore((state) => state.error)
  const fetchTransactions = useTransactionStore((state) => state.fetchTransactions)
  const createTransaction = useTransactionStore((state) => state.createTransaction)
  const updateTransaction = useTransactionStore((state) => state.updateTransaction)
  const deleteTransaction = useTransactionStore((state) => state.deleteTransaction)
  const clearError = useTransactionStore((state) => state.clearError)

  const categories = useCategoryStore((state) => state.categories)
  const categoryLoading = useCategoryStore((state) => state.isLoading)
  const categoryError = useCategoryStore((state) => state.error)
  const fetchCategories = useCategoryStore((state) => state.fetchCategories)

  const filters = useFilterStore((state) => state.filters)
  const addToast = useToastStore((state) => state.addToast)

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Transaction | null>(null)

  useEffect(() => {
    void fetchTransactions()
    void fetchCategories()
  }, [fetchTransactions, fetchCategories])

  const filteredTransactions = useMemo(
    () => filterTransactions(transactions, filters),
    [transactions, filters],
  )

  const invalidRange = Boolean(
    filters.startDate &&
    filters.endDate &&
    filters.startDate > filters.endDate,
  )

  function closeForm() {
    setFormOpen(false)
    setEditing(null)
    clearError()
  }

  async function handleSave(input: CreateTransactionInput): Promise<boolean> {
    const success = editing
      ? await updateTransaction(editing.id, input)
      : await createTransaction(input)

    if (success) {
      addToast('Transação salva com sucesso.', 'success')
      closeForm()
    } else {
      addToast(
        useTransactionStore.getState().error ?? 'Falha ao salvar transação.',
        'error',
      )
    }

    return success
  }

  async function handleDelete(transaction: Transaction) {
    if (isSaving) return

    if (!window.confirm(`Excluir "${transaction.description}"?`)) {
      return
    }

    const success = await deleteTransaction(transaction.id)

    if (success) {
      if (editing?.id === transaction.id) closeForm()
      addToast('Transação excluída.', 'success')
    } else {
      addToast(
        useTransactionStore.getState().error ?? 'Falha ao excluir transação.',
        'error',
      )
    }
  }

  return (
    <section className="transaction-page" aria-labelledby="transaction-title">
      <div className="transaction-heading">
        <div>
          <h1 id="transaction-title">Transações</h1>
          <p className="page-description">
            Gerencie suas receitas e despesas.
          </p>
        </div>

        <button
          type="button"
          disabled={isSaving || categoryLoading || Boolean(categoryError)}
          onClick={() => {
            clearError()
            setEditing(null)
            setFormOpen(true)
          }}
        >
          Nova transação
        </button>
      </div>

      {categoryError && (
        <ErrorState
          message={categoryError}
          onRetry={() => void fetchCategories()}
        />
      )}

      {formOpen && (
        <TransactionForm
          key={editing?.id ?? 'new'}
          transaction={editing}
          categories={categories}
          isSaving={isSaving}
          onSave={handleSave}
          onCancel={closeForm}
        />
      )}

      <TransactionFilters />

      {invalidRange && (
        <p role="alert">
          A data inicial deve ser anterior ou igual à data final.
        </p>
      )}

      {isLoading ? (
        <Loading />
      ) : error && !formOpen ? (
        <ErrorState
          message={error}
          onRetry={() => void fetchTransactions()}
        />
      ) : invalidRange ? null : filteredTransactions.length === 0 ? (
        <EmptyState
          title="Nenhuma transação neste período"
          description="Ajuste os filtros ou cadastre uma transação."
        />
      ) : (
        <>
          <p role="status">
            {filteredTransactions.length} de {transactions.length} transações
          </p>

          <ul className="transaction-list">
            {filteredTransactions.map((transaction) => {
              const category = categories.find(
                (item) => item.id === transaction.categoryId,
              )

              return (
                <li className="transaction-card" key={transaction.id}>
                  <div>
                    <h2>{transaction.description}</h2>
                    <p>{category?.name ?? 'Categoria indisponível'}</p>
                    <p>{transaction.date.split('-').reverse().join('/')}</p>
                  </div>

                  <strong
                    className={
                      transaction.type === 'INCOME'
                        ? 'transaction-income'
                        : 'transaction-expense'
                    }
                  >
                    {transaction.type === 'INCOME' ? '+' : '-'}
                    {currencyFormatter.format(transaction.amountInCents / 100)}
                  </strong>

                  <div className="transaction-actions">
                    <button
                      type="button"
                      disabled={isSaving || categoryLoading || Boolean(categoryError)}
                      onClick={() => {
                        clearError()
                        setEditing(transaction)
                        setFormOpen(true)
                      }}
                    >
                      Editar
                    </button>

                    <button
                      type="button"
                      className="transaction-delete"
                      disabled={isSaving}
                      onClick={() => void handleDelete(transaction)}
                    >
                      Excluir
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        </>
      )}
    </section>
  )
}