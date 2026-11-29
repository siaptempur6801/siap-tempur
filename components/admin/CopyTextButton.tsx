'use client'

import { adminSecondaryButtonClass } from '@/components/admin/AdminUi'
import { Check, Copy } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'

export default function CopyTextButton({
  value,
  label = 'Salin',
  copiedLabel = 'Tersalin',
  successMessage = 'Tautan disalin.',
  className,
}: {
  value: string
  label?: string
  copiedLabel?: string
  successMessage?: string
  className?: string
}) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      toast.success(successMessage)
    } catch {
      toast.error('Gagal menyalin teks.')
    }
  }

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      className={className || adminSecondaryButtonClass}
    >
      {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
      {copied ? copiedLabel : label}
    </button>
  )
}
