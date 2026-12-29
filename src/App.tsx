import { useState } from 'react'
import { AppLayout } from './components/layout/AppLayout'
import { BudgetPage } from './features/budgets/BudgetPage'
import { CategoryPage } from './features/categories/CategoryPage'
import { DashboardPage } from './features/dashboard/DashboardPage'
import { TransactionPage } from './features/transactions/TransactionPage'

type Page =
  | 'dashboard'
  | 'transactions'
  | 'categories'
  | 'budgets'

function App() {
  const [page, setPage] = useState<Page>('dashboard')

  return (
    <AppLayout>
      <nav className="app-navigation" aria-label="Navegação principal">
        <button
          type="button"
          aria-current={page === 'dashboard' ? 'page' : undefined}
          onClick={() => setPage('dashboard')}
        >
          Dashboard
        </button>

        <button
          type="button"
          aria-current={page === 'transactions' ? 'page' : undefined}
          onClick={() => setPage('transactions')}
        >
          Transações
        </button>

        <button
          type="button"
          aria-current={page === 'categories' ? 'page' : undefined}
          onClick={() => setPage('categories')}
        >
          Categorias
        </button>

        <button
          type="button"
          aria-current={page === 'budgets' ? 'page' : undefined}
          onClick={() => setPage('budgets')}
        >
          Metas e limites
        </button>
      </nav>

      {page === 'dashboard' && <DashboardPage />}
      {page === 'transactions' && <TransactionPage />}
      {page === 'categories' && <CategoryPage />}
      {page === 'budgets' && <BudgetPage />}
    </AppLayout>
  )
}

export default App