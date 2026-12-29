import { useState } from 'react'
import type { FormEvent } from 'react'
import type {
  Budget,
  CreateBudgetInput,
} from '../../types/budget'
import type { Category } from '../../types/category'

interface BudgetFormProps {
  budget: Budget | null
  month: string
  categories: Category[]
  isSaving: boolean
  onSave: (input: CreateBudgetInput) => Promise<void>
  onCancel: () => void
}

export function BudgetForm({
  budget,
  month,
  categories,
  isSaving,
  onSave,
  onCancel,
}: BudgetFormProps) {
  const [selectedMonth, setSelectedMonth] = useState(
    budget?.month ?? month,
  )
  const [categoryId, setCategoryId] = useState(
    budget?.categoryId ?? '',
  )
  const [amount, setAmount] = useState(
    budget ? (budget.limitInCents / 100).toFixed(2) : '',
  )
  const [error, setError] = useState('')

  const expenseCategories = categories.filter(
    (category) => category.type === 'EXPENSE',
  )

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const limitInCents = Math.round(Number(amount) * 100)

    if (!selectedMonth) {
      setError('Selecione o mês do limite.')
      return
    }

    if (!Number.isSafeInteger(limitInCents) || limitInCents <= 0) {
      setError('Informe um limite válido maior que zero.')
      return
    }

    setError('')

    await onSave({
      month: selectedMonth,
      categoryId: categoryId || null,
      limitInCents,
    })
  }

  return (
    <form className="budget-form" onSubmit={handleSubmit}>
      <h2>{budget ? 'Editar limite' : 'Novo limite'}</h2>

      <label>
        Mês
        <input
          type="month"
          value={selectedMonth}
          onChange={(event) => setSelectedMonth(event.target.value)}
          required
        />
      </label>

      <label>
        Categoria
        <select
          value={categoryId}
          onChange={(event) => setCategoryId(event.target.value)}
        >
          <option value="">Limite geral</option>

          {expenseCategories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </label>

      <label>
        Limite em reais
        <input
          type="number"
          min="0.01"
          step="0.01"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          placeholder="Ex.: 500.00"
          required
        />
      </label>

      {error && <p role="alert">{error}</p>}

      <div className="budget-actions">
        <button type="submit" disabled={isSaving}>
          {isSaving ? 'Salvando...' : 'Salvar'}
        </button>

        <button
          type="button"
          onClick={onCancel}
          disabled={isSaving}
        >
          Cancelar
        </button>
      </div>
    </form>
  )
}