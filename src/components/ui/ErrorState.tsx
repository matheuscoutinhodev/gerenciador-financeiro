import './FeedbackState.css'

interface ErrorStateProps {
  message: string
  onRetry?: () => void
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div className="feedback-state feedback-state--error">
      <div role="alert">
        <h2 className="feedback-state__title">Ocorreu um erro</h2>
        <p>{message}</p>
      </div>

      {onRetry && (
        <button
          type="button"
          className="feedback-state__button"
          onClick={onRetry}
        >
          Tentar novamente
        </button>
      )}
    </div>
  )
}