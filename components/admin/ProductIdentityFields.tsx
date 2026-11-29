'use client'

import { AdminField, adminInputClass } from '@/components/admin/AdminUi'
import { useState } from 'react'

function productCodeSlug(value: string) {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 32)
}

export default function ProductIdentityFields({
  program,
  track,
  defaultCode,
  defaultName,
  defaultDescription,
  isEditing,
}: {
  program: string
  track: string
  defaultCode: string
  defaultName: string
  defaultDescription: string
  isEditing: boolean
}) {
  const [name, setName] = useState(defaultName)
  const [code, setCode] = useState(defaultCode)
  const [manualCode, setManualCode] = useState(isEditing || Boolean(defaultCode))

  return (
    <>
      <AdminField label="Nama">
        <input
          className={adminInputClass}
          name="name"
          required
          value={name}
          onChange={(event) => {
            const nextName = event.target.value
            setName(nextName)
            if (!manualCode) {
              const slug = productCodeSlug(nextName)
              setCode(slug ? `${program}_${track}_${slug}` : '')
            }
          }}
        />
      </AdminField>
      <AdminField
        label="Kode"
        hint={!isEditing ? 'Dibuat otomatis dari nama; dapat disesuaikan.' : undefined}
      >
        <input
          className={`${adminInputClass} font-mono uppercase`}
          name="code"
          required
          value={code}
          onChange={(event) => {
            setManualCode(true)
            setCode(event.target.value.toUpperCase())
          }}
          placeholder={`${program}_${track}_PRODUCT`}
        />
      </AdminField>
      <AdminField label="Deskripsi" className="sm:col-span-2">
        <textarea
          className={adminInputClass}
          name="description"
          rows={3}
          defaultValue={defaultDescription}
        />
      </AdminField>
    </>
  )
}
