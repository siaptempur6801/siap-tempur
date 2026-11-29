'use client'

import { saveEventAction } from '@/app/actions/admin-v2'
import { adminEventStatusLabel } from '@/lib/admin-event-format'
import { formatLocalDateTimeInput } from '@/lib/admin-format'
import { useState } from 'react'
import AdminSubmitButton from './AdminSubmitButton'
import { AdminField, adminInputClass } from './AdminUi'
import AssessmentSelector, { type AssessmentOption } from './AssessmentSelector'
import { AdminFormActions } from './forms/AdminFormActions'
import { AdminFormSection } from './forms/AdminFormSection'

export type EventFormValue = {
  id?: string
  title?: string
  code?: string
  description?: string | null
  flyer_image_url?: string | null
  status?: string
  registration_start?: string | null
  registration_end?: string | null
  starts_at?: string
  ends_at?: string
}

const EVENT_STATUS_OPTIONS: { value: string; label: string; aliases: string[] }[] = [
  { value: 'draft', label: 'Draft', aliases: ['draft'] },
  { value: 'scheduled', label: 'Dijadwalkan', aliases: ['scheduled'] },
  { value: 'live', label: 'Berlangsung', aliases: ['live', 'active'] },
  { value: 'closed', label: 'Selesai', aliases: ['closed', 'ended'] },
  { value: 'archived', label: 'Diarsipkan', aliases: ['archived'] },
]

function eventStatusOptions(currentStatus?: string) {
  const normalized = currentStatus?.toLowerCase()
  const currentOption = EVENT_STATUS_OPTIONS.find((option) =>
    option.aliases.includes(normalized || ''),
  )
  const options = EVENT_STATUS_OPTIONS.filter(
    (option) => option.value !== 'archived' || currentStatus?.toLowerCase() === 'archived',
  ).map((option) => ({
    value: currentOption?.value === option.value && currentStatus ? currentStatus : option.value,
    label: option.label,
  }))

  if (currentStatus && !currentOption) {
    options.push({ value: currentStatus, label: adminEventStatusLabel(currentStatus) })
  }

  return options
}

function eventCodeFromTitle(value: string) {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 24)
}

function wibDateStr(daysFromToday: number) {
  const nowWib = new Date(Date.now() + 7 * 3600_000)
  nowWib.setUTCDate(nowWib.getUTCDate() + daysFromToday)
  return nowWib.toISOString().slice(0, 10)
}

function nextWeekendDates() {
  const nowWib = new Date(Date.now() + 7 * 3600_000)
  const day = nowWib.getUTCDay()
  const daysToSaturday = (6 - day + 7) % 7 || 7
  return {
    sat: wibDateStr(daysToSaturday),
    sun: wibDateStr(daysToSaturday + 1),
  }
}

export default function EventWorkflowForm({
  event,
  options,
  selectedId,
  program,
  track,
  returnTo,
  total,
  page,
  showInformationHeading = true,
}: {
  event?: EventFormValue
  options: AssessmentOption[]
  selectedId?: string
  program: string
  track: string
  returnTo: string
  total: number
  page: number
  showInformationHeading?: boolean
}) {
  const [exam, setExam] = useState(selectedId || '')
  const [manualCode, setManualCode] = useState(Boolean(event?.code))
  const [flyerUrl, setFlyerUrl] = useState(event?.flyer_image_url || '')
  const [values, setValues] = useState<Record<string, string>>({
    title: event?.title || '',
    code: event?.code || '',
    registration_start: formatLocalDateTimeInput(event?.registration_start),
    registration_end: formatLocalDateTimeInput(event?.registration_end),
    starts_at: formatLocalDateTimeInput(event?.starts_at),
    ends_at: formatLocalDateTimeInput(event?.ends_at),
    capacity: '100',
    status: event?.status || 'draft',
  })
  const [formError, setFormError] = useState('')
  const assessment = options.find((option) => option.id === exam)
  const statusOptions = eventStatusOptions(event?.status)
  const hasOptionalDetails = Boolean(
    event?.description ||
    event?.flyer_image_url ||
    event?.registration_start ||
    event?.registration_end,
  )

  function updateValue(name: string, value: string) {
    if (name === 'code') setManualCode(true)
    setValues((current) => {
      const next = { ...current, [name]: value }
      if (name === 'title' && !event && !manualCode) {
        next.code = value.trim() ? eventCodeFromTitle(value) : ''
      }
      return next
    })
    setFormError('')
  }

  function validateForm() {
    if (!values.title.trim() || !values.code.trim()) {
      return 'Nama dan kode event wajib diisi.'
    }
    if (!event && !assessment?.eligible) {
      return 'Pilih assessment yang siap digunakan.'
    }
    if (!event && Number(values.capacity) < 1) {
      return 'Kapasitas harus lebih dari 0.'
    }
    if (
      values.registration_start &&
      values.registration_end &&
      values.registration_start >= values.registration_end
    ) {
      return 'Waktu selesai registrasi harus setelah waktu mulai.'
    }
    if (!values.starts_at || !values.ends_at) {
      return 'Waktu mulai dan selesai wajib diisi.'
    }
    if (values.starts_at >= values.ends_at) {
      return 'Waktu selesai harus setelah waktu mulai.'
    }
    if (values.registration_end && values.registration_end > values.ends_at) {
      return 'Pendaftaran harus ditutup sebelum event berakhir.'
    }
    return ''
  }

  function input(name: string, label: string, type = 'text', required = false, hint?: string) {
    return (
      <AdminField label={label} fieldId={`event-${name}`} hint={hint} className="min-w-0">
        <input
          id={`event-${name}`}
          className={adminInputClass}
          name={name}
          type={type}
          min={type === 'number' ? 1 : undefined}
          required={required}
          aria-invalid={Boolean(formError) || undefined}
          aria-describedby={formError ? 'event-form-error' : undefined}
          value={values[name]}
          onChange={(changeEvent) => updateValue(name, changeEvent.target.value)}
        />
      </AdminField>
    )
  }

  return (
    <div className="mx-auto w-full max-w-[960px]">
      <form
        data-admin-form
        noValidate
        action={saveEventAction}
        onSubmit={(submitEvent) => {
          const issue = validateForm()
          if (issue) {
            submitEvent.preventDefault()
            setFormError(issue)
          }
        }}
        className="flex flex-col gap-6"
      >
        <input type="hidden" name="workflow" value="1" />
        <input type="hidden" name="return_to" value={returnTo} />
        <input type="hidden" name="program_code" value={assessment?.domain || program} />
        <input type="hidden" name="track_code" value={assessment?.level || track} />
        {event?.id && <input type="hidden" name="id" value={event.id} />}

        <AdminFormSection
          title="Informasi event"
          description="Nama, kode identifikasi, dan status event."
          showHeading={showInformationHeading}
        >
          {input('title', 'Nama event', 'text', true, 'Nama yang akan dilihat peserta.')}
          {input(
            'code',
            'Kode event',
            'text',
            true,
            'Dibuat otomatis dari judul; dapat disesuaikan.',
          )}
          <AdminField
            label="Status event"
            fieldId="event-status"
            hint="Status mengatur tampilan event; jadwal menentukan waktunya."
          >
            <select
              id="event-status"
              className={adminInputClass}
              name="status"
              value={values.status}
              onChange={(changeEvent) => updateValue('status', changeEvent.target.value)}
            >
              {statusOptions.map((status) => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>
          </AdminField>
        </AdminFormSection>

        {!event ? (
          <AdminFormSection
            title="Assessment & kapasitas"
            description="Pilih assessment siap pakai dan batas peserta untuk sesi pertama."
          >
            <div className="sm:col-span-2">
              <AssessmentSelector
                options={options}
                selectedId={exam}
                onSelect={(id) => {
                  setExam(id)
                  setFormError('')
                }}
                name="next_exam_id"
                total={total}
                page={page}
                defaultDomain={program}
              />
            </div>
            {input(
              'capacity',
              'Batas peserta sesi pertama',
              'number',
              true,
              'Jumlah maksimal peserta pada sesi assessment pertama.',
            )}
          </AdminFormSection>
        ) : null}

        <AdminFormSection
          title="Jadwal event"
          description="Atur waktu mulai dan berakhir dalam WIB. Waktu berakhir harus setelah waktu mulai."
        >
          {input('starts_at', 'Waktu mulai', 'datetime-local', true)}
          {input('ends_at', 'Waktu berakhir', 'datetime-local', true)}
          <div className="flex flex-wrap items-center gap-1.5 sm:col-span-2">
            <span className="mr-1 text-xs font-medium text-muted-foreground">Isi cepat:</span>
            <button
              type="button"
              onClick={() => {
                const tomorrow = wibDateStr(1)
                updateValue('starts_at', `${tomorrow}T08:00`)
                updateValue('ends_at', `${tomorrow}T17:00`)
              }}
              className="rounded-md border border-border bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground transition hover:border-primary hover:text-foreground"
            >
              Besok 08:00–17:00
            </button>
            <button
              type="button"
              onClick={() => {
                const { sat, sun } = nextWeekendDates()
                updateValue('starts_at', `${sat}T08:00`)
                updateValue('ends_at', `${sun}T21:00`)
              }}
              className="rounded-md border border-border bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground transition hover:border-primary hover:text-foreground"
            >
              Akhir pekan ini
            </button>
            <button
              type="button"
              onClick={() => {
                updateValue('starts_at', `${wibDateStr(0)}T08:00`)
                updateValue('ends_at', `${wibDateStr(7)}T21:00`)
              }}
              className="rounded-md border border-border bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground transition hover:border-primary hover:text-foreground"
            >
              7 hari
            </button>
          </div>
        </AdminFormSection>

        <details
          open={hasOptionalDetails || undefined}
          className="rounded-lg border border-border bg-card p-5"
        >
          <summary className="cursor-pointer select-none text-sm font-semibold text-foreground">
            Pengaturan tambahan (opsional) — deskripsi, flyer & jendela pendaftaran
          </summary>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <AdminField
              label="Deskripsi event"
              fieldId="event-description"
              className="min-w-0 sm:col-span-2"
            >
              <textarea
                id="event-description"
                className={`${adminInputClass} min-h-24 py-2`}
                name="description"
                defaultValue={event?.description || ''}
                onChange={() => setFormError('')}
              />
            </AdminField>
            <AdminField
              label="URL gambar event"
              fieldId="event-flyer"
              hint="Opsional. Tautan gambar harus dapat diakses."
              as="div"
              className="min-w-0 sm:col-span-2"
            >
              <input
                id="event-flyer"
                className={adminInputClass}
                name="flyer_image_url"
                type="url"
                value={flyerUrl}
                onChange={(e) => {
                  setFlyerUrl(e.target.value)
                  setFormError('')
                }}
              />
              {/^https?:\/\//i.test(flyerUrl.trim()) ? (
                <div className="pt-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={flyerUrl.trim()}
                    alt="Pratinjau gambar event"
                    className="max-h-32 rounded-lg border border-border object-cover"
                  />
                </div>
              ) : null}
            </AdminField>
            {input(
              'registration_start',
              'Pendaftaran dibuka',
              'datetime-local',
              false,
              'Kosongkan agar pendaftaran dibuka segera.',
            )}
            {input(
              'registration_end',
              'Pendaftaran ditutup',
              'datetime-local',
              false,
              'Pilih waktu sebelum event berakhir.',
            )}
          </div>
        </details>

        {formError ? (
          <p id="event-form-error" role="alert" className="-mt-2 text-sm font-medium text-danger">
            {formError}
          </p>
        ) : null}

        <AdminFormActions cancelHref={returnTo}>
          <AdminSubmitButton>{event ? 'Simpan perubahan' : 'Simpan Event'}</AdminSubmitButton>
        </AdminFormActions>
      </form>
    </div>
  )
}
