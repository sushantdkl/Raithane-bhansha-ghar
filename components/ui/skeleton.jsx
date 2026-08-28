import * as React from "react"

/**
 * Loading placeholders.
 *
 * A skeleton should echo the shape of the content it stands in for, so the
 * layout does not jump when real data lands. The pulse is suppressed under
 * prefers-reduced-motion (see .animate-pulse handling in globals.css).
 */

export function Skeleton({ className = "", ...props }) {
  return (
    <div
      className={`animate-pulse rounded-md bg-gray-200 ${className}`}
      aria-hidden="true"
      {...props}
    />
  )
}

/** A block of text lines; the last runs short, the way a paragraph does. */
export function SkeletonText({ lines = 3, className = "" }) {
  return (
    <div className={`space-y-2 ${className}`} aria-hidden="true">
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          className={`h-4 ${i === lines - 1 ? "w-2/3" : "w-full"}`}
        />
      ))}
    </div>
  )
}

/**
 * Table placeholder. Announces itself politely so a screen reader is told the
 * table is loading rather than being told nothing at all.
 */
export function SkeletonTable({ rows = 5, columns = 4, className = "" }) {
  return (
    <div className={`w-full ${className}`} role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">Loading…</span>
      <div className="flex gap-4 border-b-2 border-gray-100 px-4 py-3">
        {Array.from({ length: columns }).map((_, i) => (
          <Skeleton key={i} className="h-3 flex-1" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex gap-4 border-b border-gray-100 px-4 py-4">
          {Array.from({ length: columns }).map((_, c) => (
            <Skeleton key={c} className={`h-4 flex-1 ${c === 0 ? "max-w-[40%]" : ""}`} />
          ))}
        </div>
      ))}
    </div>
  )
}

/** Placeholder for a row of KPI tiles. */
export function SkeletonCards({ count = 4, className = "" }) {
  return (
    <div className={`grid gap-4 sm:grid-cols-2 lg:grid-cols-4 ${className}`} role="status" aria-busy="true">
      <span className="sr-only">Loading…</span>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="rounded-xl border-2 border-gray-200 bg-white p-5">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="mt-3 h-7 w-32" />
        </div>
      ))}
    </div>
  )
}

export default Skeleton
