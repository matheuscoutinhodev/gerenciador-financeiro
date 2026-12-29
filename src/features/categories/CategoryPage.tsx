import { useEffect, useState } from 'react'
import { financeApi } from '../../api/financeApi'
import { EmptyState } from '../../components/ui/EmptyState'
import { ErrorState } from '../../components/ui/ErrorState'
import { Loading } from '../../components/ui/Loading'
import { useCategoryStore } from '../../stores/categoryStore'
import { useToastStore } from '../../stores/toastStore'
import type { Category, CreateCategoryInput } from '../../types/category'
import { CategoryForm } from './CategoryForm'
import './categories.css'

export function CategoryPage() {
  const categories = useCategoryStore((state) => state.categories)
  const isLoading = useCategoryStore((state) => state.isLoading)
  const isSaving = useCategoryStore((state) => state.isSaving)
  const error = useCategoryStore((state) => state.error)
  const fetchCategories = useCategoryStore((state) => state.fetchCategories)
  const createCategory = useCategoryStore((state) => state.createCategory)
  const updateCategory = useCategoryStore((state) => state.updateCategory)
  const deleteCategory = useCategoryStore((state) => state.deleteCategory)
  const clearError = useCategoryStore((state) => state.clearError)
  const addToast = useToastStore((state) => state.addToast)

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Category | null>(null)
  const [checkingDelete, setCheckingDelete] = useState(false)

  useEffect(() => {
    void fetchCategories()
  }, [fetchCategories])

  function closeForm() {
    setFormOpen(false)
    setEditing(null)
    clearError()
  }

  async function handleSave(input: CreateCategoryInput): Promise<boolean> {
    const success = editing
      ? await updateCategory(editing.id, input)
      : await createCategory(input)

    if (success) {
      addToast('Categoria salva com sucesso.', 'success')
      closeForm()
    } else {
      addToast(
        useCategoryStore.getState().error ?? 'Não foi possível salvar.',
        'error',
      )
    }

    return success
  }

  async function handleDelete(category: Category) {
    if (checkingDelete || isSaving) return

    if (!window.confirm(`Excluir a categoria "${category.name}"?`)) {
      return
    }

    setCheckingDelete(true)

    try {
      const [transactions, budgets] = await Promise.all([
        financeApi.transactions.list(),
        financeApi.budgets.list(),
      ])

      if (
        transactions.some((item) => item.categoryId === category.id) ||
        budgets.some((item) => item.categoryId === category.id)
      ) {
        addToast(
          'Esta categoria está vinculada a transações ou limites.',
          'warning',
        )
        return
      }

      const success = await deleteCategory(category.id)

      if (success) {
        if (editing?.id === category.id) closeForm()
        addToast('Categoria excluída.', 'success')
      } else {
        addToast(
          useCategoryStore.getState().error ?? 'Falha ao excluir.',
          'error',
        )
      }
    } catch (error: unknown) {
      addToast(
        error instanceof Error ? error.message : 'Falha ao consultar vínculos.',
        'error',
      )
    } finally {
      setCheckingDelete(false)
    }
  }

  return (
    <section className="category-page" aria-labelledby="category-title">
      <div className="category-heading">
        <div>
          <h1 id="category-title">Categorias</h1>
          <p className="page-description">
            Organize suas receitas e despesas por categoria.
          </p>
        </div>

        <button
          type="button"
          disabled={isSaving}
          onClick={() => {
            clearError()
            setEditing(null)
            setFormOpen(true)
          }}
        >
          Nova categoria
        </button>
      </div>

      {formOpen && (
        <CategoryForm
          key={editing?.id ?? 'new'}
          category={editing}
          isSaving={isSaving}
          onSave={handleSave}
          onCancel={closeForm}
        />
      )}

      {isLoading ? (
        <Loading />
      ) : error ? (
        <ErrorState
          message={error}
          onRetry={() => void fetchCategories()}
        />
      ) : categories.length === 0 ? (
        <EmptyState
          title="Nenhuma categoria cadastrada"
          description="Crie uma categoria para organizar suas movimentações."
        />
      ) : (
        <ul className="category-list">
          {categories.map((category) => (
            <li className="category-card" key={category.id}>
              <div className="category-card__info">
                <span
                  className="category-card__icon"
                  style={{ borderColor: category.color }}
                  aria-hidden="true"
                >
                  {category.icon}
                </span>

                <div>
                  <h2>{category.name}</h2>
                  <p>
                    {category.type === 'INCOME' ? 'Receita' : 'Despesa'}
                  </p>
                </div>
              </div>

              <div className="category-actions">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => {
                    clearError()
                    setEditing(category)
                    setFormOpen(true)
                  }}
                >
                  Editar
                </button>

                <button
                  type="button"
                  className="category-delete"
                  disabled={isSaving || checkingDelete}
                  onClick={() => void handleDelete(category)}
                >
                  Excluir
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}