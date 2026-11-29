'use client'

import { saveBatchAction } from '@/app/actions/admin-organization'
import AdminSubmitButton from '@/components/admin/AdminSubmitButton'
import { AdminField, adminInputClass } from '@/components/admin/AdminUi'
import { AdminFormActions } from '@/components/admin/forms/AdminFormActions'
import { AdminFormSection } from '@/components/admin/forms/AdminFormSection'
import { adminStatusLabel, formatLocalDateTimeInput } from '@/lib/admin-format'
import type { organizationService } from '@/src/services/organization.service'
import { useState } from 'react'
type Detail = NonNullable<Awaited<ReturnType<typeof organizationService.getOrganization>>>
type Context = Record<string, string | undefined>
const BATCH_STATUSES = ['draft', 'active', 'closed', 'archived'] as const

function toUpperCode(value: string) {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 24)
}

export function BatchForm({
  editingOrg,
  selectedBatch,
  params,
  tab,
  cancelHref,
}: {
  editingOrg: Detail['organization']
  selectedBatch: Detail['batches'][number] | null
  params: Context
  tab: string
  cancelHref: string
}) {
  const [name, setName] = useState(selectedBatch?.name ?? '')
  const [code, setCode] = useState(selectedBatch?.code ?? '')
  const [manualCode, setManualCode] = useState(Boolean(selectedBatch?.code))

  return (
    <form action={saveBatchAction} data-admin-form>
      <input type="hidden" name="batch_id" value={selectedBatch?.id ?? ''} />
      <input type="hidden" name="organization_id" value={editingOrg.id} />
      {/* Konteks filter dibawa supaya menyimpan batch tidak
                                        mengembalikan admin ke daftar tanpa filternya. */}
      <input type="hidden" name="q" value={params.q || ''} />
      <input type="hidden" name="status" value={params.status || ''} />
      <input type="hidden" name="returnTo" value={params.returnTo || ''} />
      <input type="hidden" name="return_exam_id" value={params.exam || ''} />
      <input type="hidden" name="tab" value={tab} />
      <input type="hidden" name="page" value={params.page || ''} />
      <AdminFormSection title="Informasi Batch">
        <AdminField label="Nama batch" className="sm:col-span-2">
          <input
            className={adminInputClass}
            name="name"
            required
            minLength={2}
            value={name}
            onChange={(event) => {
              const nextName = event.target.value
              setName(nextName)
              if (!selectedBatch && !manualCode) {
                setCode(nextName.trim() ? toUpperCode(nextName) : '')
              }
            }}
            placeholder="CPNS 2026 Batch A"
          />
        </AdminField>
        <AdminField label="Kode" hint="Unik di dalam instansi ini">
          <input
            className={adminInputClass}
            name="code"
            required
            value={code}
            onChange={(event) => {
              setManualCode(true)
              setCode(event.target.value.toUpperCase())
            }}
            placeholder="CPNS-2026-A"
          />
        </AdminField>
        <AdminField label="Mulai (WIB)">
          <input
            className={adminInputClass}
            name="starts_at"
            type="datetime-local"
            defaultValue={formatLocalDateTimeInput(selectedBatch?.starts_at ?? null)}
          />
        </AdminField>
        <AdminField label="Selesai (WIB)">
          <input
            className={adminInputClass}
            name="ends_at"
            type="datetime-local"
            defaultValue={formatLocalDateTimeInput(selectedBatch?.ends_at ?? null)}
          />
        </AdminField>
        <AdminField label="Status">
          <select
            className={adminInputClass}
            name="batch_status"
            aria-label="Status batch"
            defaultValue={selectedBatch?.status ?? 'draft'}
          >
            {BATCH_STATUSES.map((status) => (
              <option key={status} value={status}>
                {adminStatusLabel(status)}
              </option>
            ))}
          </select>
        </AdminField>
        <AdminField label="Catatan" className="sm:col-span-2">
          <input
            className={adminInputClass}
            name="notes"
            defaultValue={selectedBatch?.notes ?? ''}
            placeholder="Catatan batch..."
          />
        </AdminField>
      </AdminFormSection>
      <AdminFormActions cancelHref={cancelHref}>
        <AdminSubmitButton pendingLabel="Menyimpan...">
          {selectedBatch ? 'Simpan batch' : 'Buat batch'}
        </AdminSubmitButton>
      </AdminFormActions>
    </form>
  )
}
