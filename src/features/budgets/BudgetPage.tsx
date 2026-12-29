import { useEffect, useState } from 'react'
import { EmptyState } from '../../components/ui/EmptyState'
import { ErrorState } from '../../components/ui/ErrorState'
import { Loading } from '../../components/ui/Loading'
import { useBudgetStore } from '../../stores/budgetStore'
import { useCategoryStore } from '../../stores/categoryStore'
import { useTransactionStore } from '../../stores/transactionStore'
import { useToastStore } from '../../stores/toastStore'
import type {
  Budget,
  CreateBudgetInput,
} from '../../types/budget'
import { calculateBudgetProgress } from '../../utils/budgetProgress'
import { formatCurrency } from '../../utils/currency'
import { BudgetForm } from './BudgetForm'
import './budgets.css'

function getCurrentMonth(): string {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')

  return `${now.getFullYear()}-${month}`
}

export function BudgetPage() {
  const budgetState = useBudgetStore()
  const categoryState = useCategoryStore()
  const transactionState = useTransactionStore()
  const addToast = useToastStore((state) => state.addToast)

  const [month, setMonth] = useState(getCurrentMonth)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Budget | null>(null)

  const {
    fetchBudgets,
    createBudget,
    updateBudget,
    deleteBudget,
    clearError,
  } = budgetState

  const { fetchCategories } = categoryState
  const { fetchTransactions } = transactionState

  useEffect(() => {
    void fetchBudgets()
    void fetchCategories()
    void fetchTransactions()
  }, [fetchBudgets, fetchCategories, fetchTransactions])

  const isLoading =
    budgetState.isLoading ||
    categoryState.isLoading ||
    transactionState.isLoading

  const loadError =
    categoryState.error ??
    transactionState.error

  const monthBudgets = budgetState.budgets.filter(
    (budget) => budget.month === month,
  )

  function closeForm() {
    setFormOpen(false)
    setEditing(null)
    clearError()
  }

  async function handleSave(input: CreateBudgetInput) {
    const duplicate = budgetState.budgets.some((budget) =>
      budget.id !== editing?.id &&
      budget.month === input.month &&
      budget.categoryId === input.categoryId,
    )

    if (duplicate) {
      addToast(
        'Já existe um limite para este mês e categoria.',
        'warning',
      )
      return
    }

    const success = editing
      ? await updateBudget(editing.id, input)
      : await createBudget(input)

    if (success) {
      setMonth(input.month)
      addToast('Limite salvo com sucesso.', 'success')
      closeForm()
    } else {
      addToast(
        useBudgetStore.getState().error ?? 'Falha ao salvar limite.',
        'error',
      )
    }
  }

  async function handleDelete(budget: Budget) {
    if (!window.confirm('Excluir este limite mensal?')) {
      return
    }

    const success = await deleteBudget(budget.id)

    if (success) {
      if (editing?.id === budget.id) closeForm()
      addToast('Limite excluído.', 'success')
    } else {
      addToast(
        useBudgetStore.getState().error ?? 'Falha ao excluir limite.',
        'error',
      )
    }
  }

  return (
    <section className="budget-page" aria-labelledby="budget-title">
      <div className="budget-heading">
        <div>
          <h1 id="budget-title">Metas e limites</h1>
          <p className="page-description">
            Acompanhe seus limites mensais de despesas.
          </p>
        </div>

        <button
          type="button"
          disabled={budgetState.isSaving || isLoading || Boolean(loadError)}
          onClick={() => {
            clearError()
            setEditing(null)
            setFormOpen(true)
          }}
        >
          Novo limite
        </button>
      </div>

      <label className="budget-month">
        Mês de acompanhamento
        <input
          type="month"
          value={month}
          onChange={(event) => {
            if (event.target.value) {
              setMonth(event.target.value)
            }
          }}
        />
      </label>

      {formOpen && (
        <BudgetForm
          key={editing?.id ?? 'new'}
          budget={editing}
          month={month}
          categories={categoryState.categories}
          isSaving={budgetState.isSaving}
          onSave={handleSave}
          onCancel={closeForm}
        />
      )}

      {isLoading ? (
        <Loading message="Carregando limites..." />
      ) : loadError ? (
        <ErrorState
          message={loadError}
          onRetry={() => {
            void fetchCategories()
            void fetchTransactions()
          }}
        />
      ) : budgetState.error ? (
        <ErrorState
          message={budgetState.error}
          onRetry={() => void fetchBudgets()}
        />
      ) : monthBudgets.length === 0 ? (
        <EmptyState
          title="Nenhum limite neste mês"
          description="Crie um limite geral ou por categoria."
        />
      ) : (
        <div className="budget-grid">
          {monthBudgets.map((budget) => {
            const progress = calculateBudgetProgress(
              budget,
              transactionState.transactions,
            )

            const category = categoryState.categories.find(
              (item) => item.id === budget.categoryId,
            )

            const title = budget.categoryId === null
              ? 'Limite geral'
              : category?.name ?? 'Categoria indisponível'

            return (
              <article
                key={budget.id}
                className={`budget-card budget-card--${progress.status}`}
              >
                <h2>{title}</h2>

                <p>
                  Gasto {formatCurrency(progress.spentInCents)}
                </p>

                <p>
                  Limite {formatCurrency(budget.limitInCents)}
                </p>

                <progress
                  max={budget.limitInCents}
                  value={Math.min(
                    progress.spentInCents,
                    budget.limitInCents,
                  )}
                  aria-label={`Progresso de ${title}`}
                />

                <strong>
                  {progress.percentage.toFixed(1)}% utilizado
                </strong>

                <p>
                  {progress.remainingInCents >= 0
                    ? `Disponível ${formatCurrency(progress.remainingInCents)}`
                    : `Excedido em ${formatCurrency(-progress.remainingInCents)}`}
                </p>

                {progress.status === 'warning' && (
                  <p className="budget-alert">
                    Atenção ao limite.
                  </p>
                )}

                {progress.status === 'exceeded' && (
                  <p className="budget-alert">
                    Limite atingido ou ultrapassado.
                  </p>
                )}

                <div className="budget-actions">
                  <button
                    type="button"
                    disabled={budgetState.isSaving}
                    onClick={() => {
                      clearError()
                      setEditing(budget)
                      setFormOpen(true)
                    }}
                  >
                    Editar
                  </button>

                  <button
                    type="button"
                    className="budget-delete"
                    disabled={budgetState.isSaving}
                    onClick={() => void handleDelete(budget)}
                  >
                    Excluir
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}