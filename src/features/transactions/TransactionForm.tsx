import { useState } from 'react'
import type { FormEvent } from 'react'
import type { Category } from '../../types/category'
import type {
  Transaction,
  TransactionType,
  CreateTransactionInput,
} from '../../types/transaction'

interface TransactionFormProps {
  transaction: Transaction | null
  categories: Category[]
  isSaving: boolean
  onSave: (input: CreateTransactionInput) => Promise<boolean>
  onCancel: () => void
}

function getToday(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

export function TransactionForm({
  transaction,
  categories,
  isSaving,
  onSave,
  onCancel,
}: TransactionFormProps) {
  const [description, setDescription] = useState(
    transaction?.description ?? '',
  )
  const [amount, setAmount] = useState(
    transaction ? (transaction.amountInCents / 100).toFixed(2) : '',
  )
  const [date, setDate] = useState(transaction?.date ?? getToday())
  const [type, setType] = useState<TransactionType>(
    transaction?.type ?? 'EXPENSE',
  )
  const [categoryId, setCategoryId] = useState(
    transaction?.categoryId ?? '',
  )
  const [error, setError] = useState('')

  const availableCategories = categories.filter(
    (category) => category.type === type,
  )

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const amountInCents = Math.round(Number(amount) * 100)

    if (!description.trim()) {
      setError('Informe uma descrição.')
      return
    }

    if (!Number.isSafeInteger(amountInCents) || amountInCents <= 0) {
      setError('Informe um valor válido maior que zero.')
      return
    }

    if (!date) {
      setError('Informe a data.')
      return
    }

    if (!availableCategories.some((category) => category.id === categoryId)) {
      setError('Selecione uma categoria válida para este tipo.')
      return
    }

    setError('')

    await onSave({
      description: description.trim(),
      amountInCents,
      date,
      type,
      categoryId,
    })
  }

  return (
    <form className="transaction-form" onSubmit={handleSubmit}>
      <h2>{transaction ? 'Editar transação' : 'Nova transação'}</h2>

      <label>
        Descrição
        <input
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          maxLength={120}
          placeholder="Ex.: Supermercado"
          required
        />
      </label>

      <label>
        Valor em reais
        <input
          type="number"
          min="0.01"
          step="0.01"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          placeholder="0.00"
          required
        />
      </label>

      <label>
        Data
        <input
          type="date"
          value={date}
          onChange={(event) => setDate(event.target.value)}
          required
        />
      </label>

      <label>
        Tipo
        <select
          value={type}
          onChange={(event) => {
            setType(event.target.value as TransactionType)
            setCategoryId('')
          }}
        >
          <option value="EXPENSE">Despesa</option>
          <option value="INCOME">Receita</option>
        </select>
      </label>

      <label>
        Categoria
        <select
          value={categoryId}
          onChange={(event) => setCategoryId(event.target.value)}
          required
        >
          <option value="">Selecione uma categoria</option>

          {availableCategories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </label>

      {availableCategories.length === 0 && (
        <p>Cadastre uma categoria deste tipo antes de salvar.</p>
      )}

      {error && <p role="alert">{error}</p>}

      <div className="transaction-actions">
        <button
          type="submit"
          disabled={isSaving || availableCategories.length === 0}
        >
          {isSaving ? 'Salvando...' : 'Salvar'}
        </button>

        <button type="button" onClick={onCancel} disabled={isSaving}>
          Cancelar
        </button>
      </div>
    </form>
  )
}