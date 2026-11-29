'use client'

import { adminHref } from '@/lib/admin-routes'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef } from 'react'

const PAGINATION_KEYS = new Set(['page', 'participant_page', 'question_page', 'selector_page'])

/**
 * Clear child selects when a parent filter changes and immediately navigate
 * with the updated query parameters so filter dropdowns apply in one click.
 */
export default function AdminDependentFilterReset() {
  const markerRef = useRef<HTMLSpanElement>(null)
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    const formElement = markerRef.current?.closest('form')
    if (!formElement) return

    const handleChange = (event: Event) => {
      const target = event.target
      if (!(target instanceof HTMLSelectElement)) return
      const fields = target.dataset.clearFields?.split(',').filter(Boolean) ?? []
      for (const name of fields) {
        const child = formElement.elements.namedItem(name)
        if (child instanceof HTMLSelectElement) child.value = ''
      }

      const params = new URLSearchParams()
      for (const [key, val] of new FormData(formElement)) {
        if (typeof val === 'string' && val && !PAGINATION_KEYS.has(key)) {
          params.set(key, val)
        }
      }
      router.replace(adminHref(`${pathname}?${params}`), { scroll: false })
    }

    formElement.addEventListener('change', handleChange)
    return () => formElement.removeEventListener('change', handleChange)
  }, [pathname, router])

  return <span ref={markerRef} className="hidden" aria-hidden="true" />
}
