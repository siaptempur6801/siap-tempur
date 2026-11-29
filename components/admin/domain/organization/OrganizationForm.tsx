'use client'

import { saveOrganizationAction } from '@/app/actions/admin-organization'
import AdminSubmitButton from '@/components/admin/AdminSubmitButton'
import { AdminField, adminInputClass } from '@/components/admin/AdminUi'
import { AdminFormActions } from '@/components/admin/forms/AdminFormActions'
import { AdminFormSection } from '@/components/admin/forms/AdminFormSection'
import type { organizationService } from '@/src/services/organization.service'
import { useState } from 'react'
type Detail = NonNullable<Awaited<ReturnType<typeof organizationService.getOrganization>>>
type Context = Record<string, string | undefined>
const ORG_TYPES = [
  { value: 'instansi', label: 'Instansi' },
  { value: 'sekolah', label: 'Sekolah' },
  { value: 'komunitas', label: 'Komunitas' },
  { value: 'lainnya', label: 'Lainnya' },
] as const

function toUpperCode(value: string) {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 24)
}

export function OrganizationForm({
  editingOrg,
  params,
  tab,
  cancelHref,
}: {
  editingOrg: Detail['organization'] | null
  params: Context
  tab: string
  cancelHref: string
}) {
  const [name, setName] = useState(editingOrg?.name ?? '')
  const [code, setCode] = useState(editingOrg?.code ?? '')
  const [manualCode, setManualCode] = useState(Boolean(editingOrg?.code))

  return (
    <form action={saveOrganizationAction} data-admin-form>
      <input type="hidden" name="id" value={editingOrg?.id ?? ''} />
      <input type="hidden" name="q" value={params.q || ''} />
      <input type="hidden" name="filter_status" value={params.status || ''} />
      <input type="hidden" name="returnTo" value={params.returnTo || ''} />
      <input type="hidden" name="return_exam_id" value={params.exam || ''} />
      <input type="hidden" name="tab" value={tab} />
      <input type="hidden" name="page" value={params.page || ''} />
      <AdminFormSection title="Informasi Instansi">
        <AdminField label="Nama instansi" className="sm:col-span-2">
          <input
            className={adminInputClass}
            name="name"
            required
            minLength={2}
            value={name}
            onChange={(event) => {
              const nextName = event.target.value
              setName(nextName)
              if (!editingOrg && !manualCode) {
                setCode(nextName.trim() ? toUpperCode(nextName) : '')
              }
            }}
            placeholder="Dinas Pendidikan Kota Medan"
          />
        </AdminField>
        <AdminField label="Kode" hint="2–24 karakter: A–Z, 0–9, atau -">
          <input
            className={adminInputClass}
            name="code"
            required
            value={code}
            onChange={(event) => {
              setManualCode(true)
              setCode(event.target.value.toUpperCase())
            }}
            placeholder="DINAS-MEDAN"
          />
        </AdminField>
        <AdminField label="Jenis">
          <select
            className={adminInputClass}
            name="type"
            defaultValue={editingOrg?.type ?? 'instansi'}
          >
            {ORG_TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </AdminField>
        <AdminField label="Status">
          <select
            className={adminInputClass}
            name="status"
            aria-label="Status instansi"
            defaultValue={editingOrg?.status ?? 'active'}
          >
            <option value="active">Aktif</option>
            <option value="inactive">Nonaktif</option>
          </select>
        </AdminField>
        <AdminField label="Kota">
          <input
            className={adminInputClass}
            name="city"
            defaultValue={editingOrg?.city ?? ''}
            placeholder="Medan"
          />
        </AdminField>
        <AdminField label="Provinsi">
          <input
            className={adminInputClass}
            name="province"
            defaultValue={editingOrg?.province ?? ''}
            placeholder="Sumatera Utara"
          />
        </AdminField>
        <AdminField label="Alamat" className="sm:col-span-2">
          <input
            className={adminInputClass}
            name="address"
            defaultValue={editingOrg?.address ?? ''}
            placeholder="Jl. ..."
          />
        </AdminField>
        <AdminField label="Nama PIC" hint="Kontak penanggung jawab instansi">
          <input
            className={adminInputClass}
            name="contact_name"
            defaultValue={editingOrg?.contact_name ?? ''}
            placeholder="Budi Santoso"
          />
        </AdminField>
        <AdminField label="Telepon PIC">
          <input
            className={adminInputClass}
            name="contact_phone"
            defaultValue={editingOrg?.contact_phone ?? ''}
            placeholder="0812..."
          />
        </AdminField>
        <AdminField label="Email PIC">
          <input
            className={adminInputClass}
            name="contact_email"
            type="email"
            defaultValue={editingOrg?.contact_email ?? ''}
            placeholder="pic@instansi.go.id"
          />
        </AdminField>
        <AdminField label="Catatan" className="sm:col-span-2">
          <textarea
            className={`${adminInputClass} min-h-20 resize-y`}
            name="notes"
            defaultValue={editingOrg?.notes ?? ''}
            placeholder="Catatan internal..."
          />
        </AdminField>
      </AdminFormSection>
      <AdminFormActions cancelHref={cancelHref}>
        <AdminSubmitButton pendingLabel="Menyimpan...">
          {editingOrg ? 'Simpan perubahan' : 'Buat instansi'}
        </AdminSubmitButton>
      </AdminFormActions>
    </form>
  )
}
