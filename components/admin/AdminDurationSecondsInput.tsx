'use client'

import { adminInputClass } from '@/components/admin/AdminUi'
import { useState } from 'react'

type DurationPreset = {
  label: string
  seconds: number
}

const DEFAULT_PRESETS: DurationPreset[] = [
  { label: '15 mnt', seconds: 900 },
  { label: '30 mnt', seconds: 1800 },
  { label: '60 mnt', seconds: 3600 },
  { label: '100 mnt', seconds: 6000 },
  { label: '110 mnt', seconds: 6600 },
]

function formatDurationReadout(raw: string): string {
  const seconds = Number(raw)
  if (!Number.isFinite(seconds) || seconds <= 0) return ''
  const totalMinutes = Math.floor(seconds / 60)
  const remainderSeconds = Math.round(seconds % 60)
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  const parts: string[] = []
  if (hours > 0) parts.push(`${hours} jam`)
  if (minutes > 0) parts.push(`${minutes} menit`)
  if (remainderSeconds > 0 && hours === 0) parts.push(`${remainderSeconds} detik`)
  if (!parts.length) return `${seconds} detik`
  return `= ${parts.join(' ')}`
}

export default function AdminDurationSecondsInput({
  id,
  name = 'duration_seconds',
  defaultValue,
  required = false,
  placeholder,
  presets = DEFAULT_PRESETS,
}: {
  id?: string
  name?: string
  defaultValue?: number | string | null
  required?: boolean
  placeholder?: string
  presets?: DurationPreset[]
}) {
  const [value, setValue] = useState(
    defaultValue == null || defaultValue === '' ? '' : String(defaultValue),
  )
  const readout = formatDurationReadout(value)

  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-2">
        <input
          id={id}
          className={adminInputClass}
          name={name}
          type="number"
          min="1"
          required={required}
          placeholder={placeholder}
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
        {readout ? (
          <span className="shrink-0 whitespace-nowrap text-xs font-medium text-muted-foreground">
            {readout}
          </span>
        ) : null}
      </div>
      {presets.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {presets.map((preset) => (
            <button
              key={preset.seconds}
              type="button"
              onClick={() => setValue(String(preset.seconds))}
              className={`rounded-md border px-2 py-0.5 text-[11px] font-medium transition ${
                Number(value) === preset.seconds
                  ? 'border-primary bg-info-muted text-info'
                  : 'border-border bg-muted text-muted-foreground hover:border-primary hover:text-foreground'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}
