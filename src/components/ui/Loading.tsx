import './FeedbackState.css'

interface LoadingProps {
  message?: string
}

export function Loading({ message = 'Carregando...' }: LoadingProps) {
  return (
    <div className="feedback-state" role="status">
      <span className="feedback-state__spinner" aria-hidden="true" />
      <p>{message}</p>
    </div>
  )
}