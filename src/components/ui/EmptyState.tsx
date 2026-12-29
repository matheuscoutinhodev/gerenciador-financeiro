import './FeedbackState.css'

interface EmptyStateProps {
  title: string
  description: string
}

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <div className="feedback-state feedback-state--empty">
      <h2 className="feedback-state__title">{title}</h2>
      <p>{description}</p>
    </div>
  )
}