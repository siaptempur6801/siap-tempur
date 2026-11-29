'use client'
import { saveAssignmentAction } from '@/app/actions/admin-organization-exam'
import type { AssignmentRow } from '@/lib/organization-exam'
import { useState } from 'react'
import AdminSubmitButton from './AdminSubmitButton'
import { AdminField, adminInputClass } from './AdminUi'
import AssessmentSelector, { type AssessmentOption } from './AssessmentSelector'
import { AssignmentList } from './domain/organization/AssignmentList'
import { AdminFormSection } from './forms/AdminFormSection'

function wibDateTimeLocal(daysFromNow: number, time: string) {
  const nowWib = new Date(Date.now() + 7 * 3600_000)
  nowWib.setUTCDate(nowWib.getUTCDate() + daysFromNow)
  return `${nowWib.toISOString().slice(0, 10)}T${time}`
}

export default function BatchExamPanel({
  batchId,
  organizationId,
  organizationName,
  batchName,
  assessments,
  assignments,
  selectedExamId,
  returnTo,
  total,
  page,
}: {
  batchId: string
  organizationId: string
  organizationName: string
  batchName: string
  assessments: AssessmentOption[]
  assignments: AssignmentRow[]
  selectedExamId: string
  returnTo: string
  total: number
  page: number
}) {
  const [exam, setExam] = useState(selectedExamId)
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  const [active, setActive] = useState(true)
  const [previousId, setPreviousId] = useState(selectedExamId)
  if (previousId !== selectedExamId) {
    setPreviousId(selectedExamId)
    setExam(selectedExamId)
  }
  const scheduleInvalid = Boolean(start && end && start >= end)
  const scheduleError = scheduleInvalid ? 'Jadwal tutup harus setelah jadwal buka.' : ''
  const selected = assessments.find((a) => a.id === exam)
  const selectionInvalid = !selected?.eligible
  const invalid = selectionInvalid || Boolean(scheduleError)
  const hidden = (
    <>
      <input type="hidden" name="batch_id" value={batchId} />
      <input type="hidden" name="org" value={organizationId} />
      <input type="hidden" name="return_to" value={returnTo} />
      <input type="hidden" name="return_exam_id" value={exam} />
    </>
  )

  return (
    <section className="mt-4 space-y-5" aria-labelledby="batch-assessments-title">
      <h3 id="batch-assessments-title" className="font-bold">
        Assessment untuk batch ini
      </h3>
      <form action={saveAssignmentAction} data-admin-form className="space-y-5">
        {hidden}
        <p className="rounded-lg border border-border bg-muted/40 px-4 py-2.5 text-sm text-muted-foreground">
          Target: <strong className="text-foreground">{organizationName}</strong> →{' '}
          <strong className="text-foreground">{batchName}</strong> (seluruh peserta batch)
        </p>
        <AdminFormSection title="Pilih assessment">
          <div className="sm:col-span-2">
            <AssessmentSelector
              options={assessments}
              selectedId={exam}
              onSelect={setExam}
              total={total}
              page={page}
            />
            {selectionInvalid && (
              <p
                id="assignment-selection-hint"
                role="status"
                className="mt-3 text-sm text-muted-foreground"
              >
                Pilih satu assessment siap pakai di atas untuk mengaktifkan penugasan.
              </p>
            )}
          </div>
        </AdminFormSection>
        <AdminFormSection title="Jadwal (WIB)">
          <div className="grid gap-4 sm:col-span-2 sm:grid-cols-2">
            <AdminField label="Buka (WIB)">
              <input
                className={adminInputClass}
                type="datetime-local"
                name="starts_at"
                aria-invalid={scheduleInvalid || undefined}
                aria-describedby={scheduleInvalid ? 'assignment-schedule-error' : undefined}
                value={start}
                onChange={(e) => setStart(e.target.value)}
              />
            </AdminField>
            <AdminField label="Tutup (WIB)">
              <input
                className={adminInputClass}
                type="datetime-local"
                name="due_at"
                aria-invalid={scheduleInvalid || undefined}
                aria-describedby={scheduleInvalid ? 'assignment-schedule-error' : undefined}
                value={end}
                onChange={(e) => setEnd(e.target.value)}
              />
            </AdminField>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 sm:col-span-2">
            <span className="mr-1 text-xs font-medium text-muted-foreground">Isi cepat:</span>
            <button
              type="button"
              onClick={() => {
                setStart('')
                setEnd('')
              }}
              className="rounded-md border border-border bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground transition hover:border-primary hover:text-foreground"
            >
              Tanpa batas waktu
            </button>
            <button
              type="button"
              onClick={() => {
                setStart(wibDateTimeLocal(0, '08:00'))
                setEnd(wibDateTimeLocal(7, '23:59'))
              }}
              className="rounded-md border border-border bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground transition hover:border-primary hover:text-foreground"
            >
              7 hari ke depan
            </button>
            <button
              type="button"
              onClick={() => {
                setStart(wibDateTimeLocal(0, '08:00'))
                setEnd(wibDateTimeLocal(30, '23:59'))
              }}
              className="rounded-md border border-border bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground transition hover:border-primary hover:text-foreground"
            >
              30 hari ke depan
            </button>
          </div>
          {scheduleError && (
            <p
              id="assignment-schedule-error"
              role="alert"
              className="text-sm font-medium text-danger sm:col-span-2"
            >
              {scheduleError}
            </p>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 sm:col-span-2">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="is_active"
                checked={active}
                onChange={(e) => setActive(e.target.checked)}
              />
              Aktifkan penugasan langsung
            </label>
            <AdminSubmitButton disabled={invalid}>Jadwalkan assessment</AdminSubmitButton>
          </div>
        </AdminFormSection>
      </form>
      <h3 className="font-semibold">Penugasan ({assignments.length})</h3>
      <AssignmentList
        assignments={assignments}
        batchId={batchId}
        organizationId={organizationId}
        returnTo={returnTo}
      />
    </section>
  )
}
