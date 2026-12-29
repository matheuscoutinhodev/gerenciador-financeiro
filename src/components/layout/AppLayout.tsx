import type { ReactNode } from 'react'
import { ToastViewport } from '../ui/ToastViewport'
import './AppLayout.css'

interface AppLayoutProps {
  children: ReactNode
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="app-layout">
      <a className="app-layout__skip" href="#main-content">
        Pular para o conteúdo
      </a>

      <header className="app-layout__header">
        <div className="app-layout__header-inner">
          <div className="app-layout__brand">
            <span className="app-layout__brand-icon" aria-hidden="true">
              R$
            </span>

            <div>
              <p className="app-layout__brand-name">
                Gerenciador Financeiro
              </p>

              <p className="app-layout__brand-caption">
                Controle de receitas e despesas
              </p>
            </div>
          </div>
        </div>
      </header>

      <main id="main-content" className="app-layout__main">
        {children}
      </main>

      <ToastViewport />
    </div>
  )
}