import { useEffect } from 'react'
import { useToastStore } from '../../stores/toastStore'
import type { Toast } from '../../stores/toastStore'
import './ToastViewport.css'

interface ToastItemProps {
  toast: Toast
}

function ToastItem({ toast }: ToastItemProps) {
  const removeToast = useToastStore((state) => state.removeToast)

  useEffect(() => {
    if (toast.type === 'error' || toast.type === 'warning') {
      return
    }

    const timer = window.setTimeout(() => {
      removeToast(toast.id)
    }, 5000)

    return () => window.clearTimeout(timer)
  }, [toast.id, toast.type, removeToast])

  return (
    <div className={`toast toast--${toast.type}`}>
      <div
        role={toast.type === 'error' ? 'alert' : 'status'}
        className="toast__content"
      >
        <strong className="toast__title">
          {toast.type === 'success' && 'Sucesso'}
          {toast.type === 'error' && 'Erro'}
          {toast.type === 'info' && 'Informação'}
          {toast.type === 'warning' && 'Atenção'}
        </strong>

        <span>{toast.message}</span>
      </div>

      <button
        type="button"
        className="toast__close"
        aria-label="Fechar notificação"
        onClick={() => removeToast(toast.id)}
      >
        ×
      </button>
    </div>
  )
}

export function ToastViewport() {
  const toasts = useToastStore((state) => state.toasts)

  return (
    <section className="toast-viewport" aria-label="Notificações">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} />
      ))}
    </section>
  )
}