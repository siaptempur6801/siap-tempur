import {
  assignUserRoleAction,
  revokeUserRoleAction,
  setUserStatusAction,
} from '@/app/actions/admin-directory'
import AdminSubmitButton from '@/components/admin/AdminSubmitButton'
import {
  AdminField,
  adminInputClass,
  adminPrimaryButtonClass,
  adminSecondaryButtonClass,
} from '@/components/admin/AdminUi'
import ConfirmSubmit from '@/components/admin/ConfirmSubmit'
import { AdminFormSection } from '@/components/admin/forms/AdminFormSection'
import { adminDirectoryService, roleLabel } from '@/src/services/admin-directory.service'
export async function UserAccessForms({
  userId,
  returnTo,
  assignedRoles,
  status,
  mode,
}: {
  userId: string
  returnTo: string
  assignedRoles?: string[]
  status?: string
  mode: 'roles' | 'status'
}) {
  const context = (
    <>
      <input type="hidden" name="user_id" value={userId} />
      <input type="hidden" name="return_to" value={returnTo} />
    </>
  )
  if (mode === 'status')
    return (
      <form action={setUserStatusAction} data-admin-form>
        {context}
        <AdminFormSection
          title="Status akun"
          description="Perubahan akses berlaku setelah disimpan."
        >
          <AdminField label="Status pengguna">
            <select className={adminInputClass} name="status" defaultValue={status}>
              {[
                ['active', 'Aktif'],
                ['inactive', 'Nonaktif'],
                ['suspended', 'Ditangguhkan'],
              ].map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </AdminField>
        </AdminFormSection>
        <div className="flex justify-end">
          <ConfirmSubmit
            title="Simpan perubahan status pengguna?"
            message="Status akun akan diperbarui setelah konfirmasi."
            detail="Status baru mengubah kemampuan pengguna untuk masuk ke aplikasi."
            confirmLabel="Simpan status"
            confirmClassName={adminPrimaryButtonClass}
            trigger={
              <button type="button" className={adminPrimaryButtonClass}>
                Simpan status
              </button>
            }
          />
        </div>
      </form>
    )
  const roles = await adminDirectoryService.listRoles()
  const availableRoles = roles.filter((role) => !assignedRoles?.includes(role.code))
  return (
    <section className="flex flex-col gap-4">
      {availableRoles.length > 0 ? (
        <form action={assignUserRoleAction} data-admin-form>
          {context}
          <AdminFormSection title="Berikan peran">
            <AdminField label="Peran">
              <select className={adminInputClass} name="role_code" required defaultValue="">
                <option value="">Pilih peran</option>
                {availableRoles.map((role) => (
                  <option key={role.code} value={role.code}>
                    {roleLabel(role.code)}
                  </option>
                ))}
              </select>
            </AdminField>
          </AdminFormSection>
          <AdminSubmitButton variant="secondary">Berikan peran</AdminSubmitButton>
        </form>
      ) : (
        <p className="rounded-lg border border-border bg-muted px-4 py-3 text-sm text-muted-foreground">
          Pengguna sudah memiliki semua peran yang tersedia.
        </p>
      )}
      {assignedRoles?.length ? (
        <div className="rounded-lg border border-border bg-card p-4">
          <p className="text-sm font-semibold text-foreground">Cabut peran yang terpasang</p>
          <div className="mt-3 flex flex-wrap gap-3">
            {assignedRoles.map((role) => (
              <form key={role} action={revokeUserRoleAction}>
                {context}
                <input type="hidden" name="role_code" value={role} />
                <ConfirmSubmit
                  message={`Cabut peran ${roleLabel(role)}?`}
                  confirmLabel="Cabut peran"
                  trigger={
                    <button type="button" className={adminSecondaryButtonClass}>
                      Cabut {roleLabel(role)}
                    </button>
                  }
                />
              </form>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  )
}
