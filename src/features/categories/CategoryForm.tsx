import { useState } from 'react'
import type { Category, CreateCategoryInput } from '../../types/category'
import type { TransactionType } from '../../types/transaction'

interface CategoryFormProps {
  category: Category | null
  isSaving: boolean
  onSave: (input: CreateCategoryInput) => Promise<boolean>
  onCancel: () => void
}

const ICONS = ['📁', '💰', '🏠', '🍔', '🚗', '💼', '🎓', '❤️']

export function CategoryForm({
  category,
  isSaving,
  onSave,
  onCancel,
}: CategoryFormProps) {
  const [name, setName] = useState(category?.name ?? '')
  const [type, setType] = useState<TransactionType>(
    category?.type ?? 'EXPENSE',
  )
  const [color, setColor] = useState(category?.color ?? '#17634c')
  const [icon, setIcon] = useState(category?.icon ?? '📁')
  const [validationError, setValidationError] = useState('')

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const trimmedName = name.trim()

    if (!trimmedName) {
      setValidationError('Informe o nome da categoria.')
      return
    }

    setValidationError('')

    await onSave({
      name: trimmedName,
      type,
      color,
      icon,
    })
  }

  return (
    <form className="category-form" onSubmit={handleSubmit}>
      <h2>{category ? 'Editar categoria' : 'Nova categoria'}</h2>

      <label>
        Nome
        <input
          value={name}
          maxLength={60}
          onChange={(event) => setName(event.target.value)}
          placeholder="Ex.: Alimentação"
          required
        />
      </label>

      <label>
        Tipo
        <select
          value={type}
          disabled={category !== null}
          onChange={(event) =>
            setType(event.target.value as TransactionType)
          }
        >
          <option value="EXPENSE">Despesa</option>
          <option value="INCOME">Receita</option>
        </select>
      </label>

      <label>
        Cor
        <input
          type="color"
          value={color}
          onChange={(event) => setColor(event.target.value)}
        />
      </label>

      <label>
        Ícone
        <select
          value={icon}
          onChange={(event) => setIcon(event.target.value)}
        >
          {ICONS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </label>

      {validationError && (
        <p role="alert">{validationError}</p>
      )}

      <div className="category-actions">
        <button type="submit" disabled={isSaving}>
          {isSaving ? 'Salvando...' : 'Salvar'}
        </button>

        <button type="button" onClick={onCancel} disabled={isSaving}>
          Cancelar
        </button>
      </div>
    </form>
  )
}