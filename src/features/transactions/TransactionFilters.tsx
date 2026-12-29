import { useCategoryStore } from '../../stores/categoryStore'
import { useFilterStore } from '../../stores/filterStore'
import type { TransactionType } from '../../types/transaction'
import './transactionFilters.css'

export function TransactionFilters() {
  const filters = useFilterStore((state) => state.filters)
  const setDateRange = useFilterStore((state) => state.setDateRange)
  const setType = useFilterStore((state) => state.setType)
  const setCategory = useFilterStore((state) => state.setCategory)
  const resetFilters = useFilterStore((state) => state.resetFilters)

  const categories = useCategoryStore((state) => state.categories)

  const availableCategories = categories.filter(
    (category) => filters.type === null || category.type === filters.type,
  )

  return (
    <fieldset className="transaction-filters">
      <legend>Filtrar transações</legend>

      <div className="transaction-filters__grid">
        <label>
          Data inicial
          <input
            type="date"
            value={filters.startDate}
            max={filters.endDate || undefined}
            onChange={(event) =>
              setDateRange(event.target.value, filters.endDate)
            }
          />
        </label>

        <label>
          Data final
          <input
            type="date"
            value={filters.endDate}
            min={filters.startDate || undefined}
            onChange={(event) =>
              setDateRange(filters.startDate, event.target.value)
            }
          />
        </label>

        <label>
          Tipo
          <select
            value={filters.type ?? ''}
            onChange={(event) =>
              setType(
                event.target.value === ''
                  ? null
                  : (event.target.value as TransactionType),
              )
            }
          >
            <option value="">Todos</option>
            <option value="INCOME">Receitas</option>
            <option value="EXPENSE">Despesas</option>
          </select>
        </label>

        <label>
          Categoria
          <select
            value={filters.categoryId ?? ''}
            onChange={(event) =>
              setCategory(event.target.value || null)
            }
          >
            <option value="">Todas</option>

            {availableCategories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <button type="button" onClick={resetFilters}>
        Restaurar filtros
      </button>
    </fieldset>
  )
}