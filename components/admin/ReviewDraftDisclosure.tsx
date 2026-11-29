'use client'

import { ChevronDown } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'

export default function ReviewDraftDisclosure({
  id,
  title,
  description,
  defaultOpen = false,
  children,
  className,
}: {
  id: string
  title: string
  description: string
  defaultOpen?: boolean
  children: ReactNode
  className?: string
}) {
  const detailsRef = useRef<HTMLDetailsElement>(null)

  useEffect(() => {
    const openFromHash = () => {
      if (window.location.hash === `#${id}` && detailsRef.current) {
        detailsRef.current.open = true
      }
    }

    openFromHash()
    window.addEventListener('hashchange', openFromHash)
    return () => window.removeEventListener('hashchange', openFromHash)
  }, [id])

  return (
    <details
      ref={detailsRef}
      id={id}
      open={defaultOpen || undefined}
      className={`group scroll-mt-20 rounded-lg border border-warning-border bg-card ${className ?? 'xl:col-start-1'}`}
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 border-b border-border p-5 [&::-webkit-details-marker]:hidden">
        <div className="min-w-0">
          <h3 className="text-base font-semibold text-foreground">{title}</h3>
          <p className="mt-1 text-sm font-medium text-muted-foreground">{description}</p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-border bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
          <span className="group-open:hidden">Buka editor</span>
          <span className="hidden group-open:inline">Tutup editor</span>
          <ChevronDown
            size={14}
            aria-hidden="true"
            className="transition-transform group-open:rotate-180"
          />
        </span>
      </summary>
      {children}
    </details>
  )
}
