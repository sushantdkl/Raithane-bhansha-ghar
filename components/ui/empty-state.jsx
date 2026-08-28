import * as React from "react"

/**
 * Empty and error states.
 *
 * An empty screen should always tell the operator two things: why there is
 * nothing here, and what to do next. A bare "No data" leaves them stuck, so
 * `action` is the part worth filling in even when the message seems obvious.
 */

export function EmptyState({
  icon: Icon,
  title = "Nothing here yet",
  description,
  action,
  className = "",
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center px-6 py-14 text-center ${className}`}
    >
      {Icon ? (
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
          <Icon className="h-6 w-6 text-gray-400" aria-hidden="true" />
        </div>
      ) : null}
      <h3 className="text-base font-bold text-gray-900">{title}</h3>
      {description ? (
        <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-gray-500">{description}</p>
      ) : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  )
}

/**
 * Failure state. Says what went wrong and offers the way out, rather than
 * dead-ending on a message the operator cannot act on.
 */
export function ErrorState({
  title = "Could not load this",
  description = "Something went wrong on our side. Try again, and if it keeps happening, check the server logs.",
  onRetry,
  retryLabel = "Try again",
  className = "",
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center px-6 py-14 text-center ${className}`}
      role="alert"
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50">
        <svg className="h-6 w-6 text-red-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
      </div>
      <h3 className="text-base font-bold text-gray-900">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-gray-500">{description}</p>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 rounded-lg border-2 border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-800 transition-colors hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          {retryLabel}
        </button>
      ) : null}
    </div>
  )
}

export default EmptyState
