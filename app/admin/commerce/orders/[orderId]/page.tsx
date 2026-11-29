import {
  AdminCard,
  AdminEmptyState,
  AdminPage,
  AdminPageHeader,
  AdminStatusBadge,
  AdminTh,
  adminSecondaryButtonClass,
  adminTableHeadClass,
} from '@/components/admin/AdminUi'
import AdminSubmitButton from '@/components/admin/AdminSubmitButton'
import { AdminDataTable } from '@/components/admin/data-display/AdminDataTable'
import { AdminBreadcrumbs } from '@/components/admin/navigation/AdminBreadcrumbs'
import { adminStatusLabel, formatDateTime, formatRupiah } from '@/lib/admin-format'
import { adminReturnUrl } from '@/lib/admin-return-url'
import { PERMISSIONS } from '@/src/auth/permissions'
import {
  DELETED_ACCOUNT_LABEL,
  getAdminOrderResources,
} from '@/src/services/admin-commerce-workspace.service'
import { getAdminOrderDetail } from '@/src/services/admin-context-details.service'
import { authorizationService } from '@/src/services/authorization.service'
import Link from '@/components/admin/navigation/AdminLink'
import { notFound } from 'next/navigation'
import { syncAdminOrderAction } from '@/app/actions/admin-order-sync'

const SYNC_MESSAGES: Record<string, { tone: 'success' | 'warning' | 'danger'; text: string }> = {
  synced: {
    tone: 'success',
    text: 'Pembayaran terkonfirmasi Midtrans dan pesanan sudah dipenuhi.',
  },
  reversed: {
    tone: 'warning',
    text: 'Midtrans mencatat refund/chargeback. Akses dan token dari pesanan ini sudah ditarik.',
  },
  unchanged: { tone: 'success', text: 'Status sudah sesuai dengan Midtrans. Tidak ada perubahan.' },
  owner_deleted: {
    tone: 'warning',
    text: 'Pemilik pesanan sudah menghapus akun, jadi pesanan tidak dapat dipenuhi.',
  },
  not_syncable: { tone: 'warning', text: 'Status pesanan ini tidak perlu disinkronkan.' },
  failed: {
    tone: 'danger',
    text: 'Sinkronisasi gagal. Cek log server (cari nomor pesanan) atau coba lagi sebentar lagi.',
  },
}
export const dynamic = 'force-dynamic'
export default async function OrderDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ orderId: string }>
  searchParams: Promise<{ returnTo?: string; sync?: string; sync_status?: string }>
}) {
  const [{ orderId }, { returnTo, sync, sync_status: syncStatus }] = await Promise.all([
    params,
    searchParams,
  ])
  const syncMessage = sync ? SYNC_MESSAGES[sync] : undefined
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(orderId)) notFound()
  const actor = await authorizationService.requireAuthenticated()
  if (
    !actor.permissions.some((p) => p === PERMISSIONS.ORDER_READ || p === PERMISSIONS.PAYMENT_MANAGE)
  )
    return (
      <AdminPage>
        <AdminPageHeader
          title="Detail pesanan"
          description="Pengguna, produk, pembayaran, dan akses dalam satu konteks."
        />
        <AdminCard>
          <AdminEmptyState
            title="Akses tidak tersedia"
            description="Akun ini tidak memiliki akses pesanan."
          />
        </AdminCard>
      </AdminPage>
    )
  const { order, payments } = await getAdminOrderDetail(orderId)
  if (!order) notFound()
  const userId = order.user_id ? String(order.user_id) : null
  const resources = await getAdminOrderResources(orderId, userId),
    back = adminReturnUrl(returnTo, '/admin/commerce/orders')
  const canUser = actor.permissions.some(
    (p) =>
      p === PERMISSIONS.USER_READ ||
      p === PERMISSIONS.USER_MANAGE ||
      p === PERMISSIONS.ENTITLEMENT_MANAGE,
  )
  const name = userId
    ? String(resources.customer?.full_name || resources.customer?.display_name || 'Pengguna')
    : DELETED_ACCOUNT_LABEL
  return (
    <AdminPage>
      <AdminBreadcrumbs
        items={[
          { label: 'Commerce' },
          { label: 'Pesanan', href: back },
          { label: String(order.order_number) },
        ]}
      />
      <AdminPageHeader
        title="Detail pesanan"
        description="Pengguna, produk, pembayaran, dan akses dalam satu konteks."
        action={
          actor.permissions.includes(PERMISSIONS.PAYMENT_MANAGE) ? (
            <form action={syncAdminOrderAction}>
              <input type="hidden" name="order_id" value={orderId} />
              <input type="hidden" name="return_to" value={back} />
              <AdminSubmitButton variant="secondary" pendingLabel="Menyinkronkan...">
                Sinkronkan dengan Midtrans
              </AdminSubmitButton>
            </form>
          ) : undefined
        }
      />
      {syncMessage ? (
        <AdminCard
          className={`p-4 text-sm ${
            syncMessage.tone === 'success'
              ? 'border-success-border bg-success-muted text-success'
              : syncMessage.tone === 'warning'
                ? 'border-warning-border bg-warning-muted text-warning'
                : 'border-danger-border bg-danger-muted text-danger'
          }`}
        >
          <p role="status">
            {syncMessage.text}
            {syncStatus ? ` Status Midtrans: ${adminStatusLabel(syncStatus)}.` : ''}
          </p>
        </AdminCard>
      ) : null}
      <AdminCard className="p-5">
        <dl className="grid gap-5 sm:grid-cols-4">
          <div>
            <dt className="text-xs text-muted-foreground">Pengguna</dt>
            <dd className="mt-1 text-sm font-medium">
              {canUser && userId ? (
                <Link
                  className="text-info hover:underline"
                  href={`/admin/users/${userId}?${new URLSearchParams({ returnTo: `/admin/commerce/orders/${orderId}?${new URLSearchParams({ returnTo: back })}` })}`}
                >
                  {name}
                </Link>
              ) : (
                name
              )}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Total</dt>
            <dd className="mt-1 font-semibold tabular-nums">{formatRupiah(order.total_amount)}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Status pesanan</dt>
            <dd className="mt-1">
              <AdminStatusBadge status={order.status} />
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Dibuat</dt>
            <dd className="mt-1 text-sm">{formatDateTime(order.created_at)}</dd>
          </div>
        </dl>
      </AdminCard>
      {['partial_refund_review', 'partial_chargeback_review'].includes(
        String(order.status).toLowerCase(),
      ) ? (
        <AdminCard className="border-warning-border bg-warning-muted p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold text-warning">
                Perlu tinjauan manual sebelum saldo token disesuaikan
              </h2>
              <p className="mt-1 text-sm text-warning">
                {String(order.status).toLowerCase() === 'partial_refund_review'
                  ? 'Refund sebagian tercatat. Saldo Token TKA belum berubah otomatis; tinjau jumlah refund dan pemakaian token, lalu sesuaikan secara manual bila diperlukan.'
                  : 'Sengketa sebagian tercatat. Saldo Token TKA belum berubah otomatis; tinjau kasus dan pemakaian token sebelum melakukan penyesuaian manual.'}
              </p>
            </div>
            {userId && actor.permissions.includes(PERMISSIONS.ENTITLEMENT_MANAGE) ? (
              <Link
                className={`${adminSecondaryButtonClass} shrink-0`}
                href={`/admin/users/access?${new URLSearchParams({
                  user: userId,
                  wallet_type: 'exam_token_tka',
                  returnTo: `/admin/commerce/orders/${orderId}?${new URLSearchParams({ returnTo: back })}`,
                })}`}
              >
                Buka penyesuaian Token TKA
              </Link>
            ) : null}
          </div>
        </AdminCard>
      ) : null}
      <section>
        <h2 className="mb-3 text-base font-semibold">Produk dan harga</h2>
        <AdminCard>
          <AdminDataTable
            caption="Produk dalam pesanan"
            className="min-w-[600px]"
            empty={
              !resources.items.length
                ? {
                    title: 'Produk belum tercatat',
                    description: 'Pesanan ini belum memiliki item produk.',
                  }
                : undefined
            }
          >
            <thead className={adminTableHeadClass}>
              <tr>
                {['Produk', 'Jumlah', 'Harga satuan', 'Total'].map((h) => (
                  <AdminTh key={h}>{h}</AdminTh>
                ))}
              </tr>
            </thead>
            <tbody>
              {resources.items.map((i) => (
                <tr key={String(i.id)}>
                  <td>{String((i.products as unknown as { name: string })?.name || 'Produk')}</td>
                  <td>{String(i.quantity)}</td>
                  <td>{formatRupiah(i.unit_price)}</td>
                  <td>{formatRupiah(i.total)}</td>
                </tr>
              ))}
            </tbody>
          </AdminDataTable>
        </AdminCard>
      </section>
      <section>
        <h2 className="mb-3 text-base font-semibold">Informasi pembayaran</h2>
        <AdminCard>
          <AdminDataTable
            caption="Pembayaran pesanan"
            className="min-w-[650px]"
            empty={
              !payments.length
                ? {
                    title: 'Belum ada pembayaran',
                    description: 'Pembayaran untuk pesanan ini belum tercatat.',
                  }
                : undefined
            }
          >
            <thead className={adminTableHeadClass}>
              <tr>
                {['Penyedia', 'Metode', 'Jumlah', 'Status', 'Dibayar pada'].map((h) => (
                  <AdminTh key={h}>{h}</AdminTh>
                ))}
              </tr>
            </thead>
            <tbody>
              {payments.map((p) => (
                <tr key={String(p.id)}>
                  <td>{String(p.provider)}</td>
                  <td>{String(p.payment_method || 'Belum tersedia')}</td>
                  <td>{formatRupiah(p.amount)}</td>
                  <td>
                    <AdminStatusBadge status={p.status} />
                  </td>
                  <td className="text-xs">{formatDateTime(p.paid_at)}</td>
                </tr>
              ))}
            </tbody>
          </AdminDataTable>
        </AdminCard>
      </section>
      <section>
        <h2 className="mb-3 text-base font-semibold">Riwayat transaksi</h2>
        <ol className="flex flex-col gap-3 text-sm">
          <li>
            <span className="text-muted-foreground">{formatDateTime(order.created_at)}</span> ·
            Pesanan dibuat
          </li>
          {payments.map((p) => (
            <li key={String(p.id)}>
              <span className="text-muted-foreground">
                {formatDateTime(p.paid_at || p.created_at)}
              </span>{' '}
              · {String(p.provider)} <AdminStatusBadge status={p.status} />
            </li>
          ))}
        </ol>
      </section>
      {resources.canAccess && (
        <section>
          <h2 className="mb-3 text-base font-semibold">Akses yang diberikan</h2>
          <AdminCard>
            <AdminDataTable
              caption="Akses yang diberikan"
              className="min-w-[550px]"
              empty={
                !resources.grants.length
                  ? {
                      title: 'Belum ada akses fitur dari pesanan ini',
                      description:
                        'Akses diberikan setelah pembayaran dan pemrosesan berhasil. Produk token menambah saldo dompet pengguna.',
                    }
                  : undefined
              }
            >
              <thead className={adminTableHeadClass}>
                <tr>
                  {['Akses', 'Status', 'Berakhir pada'].map((h) => (
                    <AdminTh key={h}>{h}</AdminTh>
                  ))}
                </tr>
              </thead>
              <tbody>
                {resources.grants.map((g) => (
                  <tr key={String(g.id)}>
                    <td>
                      {String((g.features as unknown as { name: string })?.name || 'Akses fitur')}
                    </td>
                    <td>
                      <AdminStatusBadge status={g.status} />
                    </td>
                    <td>{formatDateTime(g.expires_at)}</td>
                  </tr>
                ))}
              </tbody>
            </AdminDataTable>
          </AdminCard>
          {userId ? (
            <Link
              className={`${adminSecondaryButtonClass} mt-3`}
              href={`/admin/users/${userId}?${new URLSearchParams({ tab: 'entitlements', returnTo: `/admin/commerce/orders/${orderId}?${new URLSearchParams({ returnTo: back })}` })}`}
            >
              Akses pengguna
            </Link>
          ) : null}
        </section>
      )}
    </AdminPage>
  )
}
