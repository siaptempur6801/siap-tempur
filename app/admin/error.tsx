'use client'
import { AdminPage, AdminPageHeader, adminSecondaryButtonClass } from '@/components/admin/AdminUi'
import { AdminErrorState } from '@/components/admin/feedback/AdminErrorState'
import Link from '@/components/admin/navigation/AdminLink'
import { usePathname } from 'next/navigation'
import { useEffect } from 'react'
export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  const path = usePathname()
  useEffect(() => {
    console.error('[admin] halaman gagal dirender', error)
  }, [error])
  const noun =
    path.includes('/monitoring/results') || path.includes('/results')
      ? 'Hasil'
      : path.includes('/assessments') || path.includes('/exams')
        ? 'Assessment'
        : path.includes('/content/articles')
          ? 'Artikel'
          : path.includes('/content/readiness')
            ? 'Kesiapan konten'
            : path.includes('/questions')
              ? 'Bank soal'
              : path.includes('/review')
                ? 'Review'
                : path.includes('/events')
                  ? 'Event'
                  : path.includes('/organizations')
                    ? 'Instansi'
                    : path.includes('/monitoring/reports')
                      ? 'Laporan'
                      : path.includes('/monitoring')
                        ? 'Monitoring'
                        : path.includes('/commerce/products')
                          ? 'Produk'
                          : path.includes('/commerce')
                            ? 'Pesanan'
                            : path.includes('/users/access')
                              ? 'Akses & token'
                              : path.includes('/users')
                                ? 'Pengguna'
                                : path.includes('/audit')
                                  ? 'Log audit'
                                  : path.includes('/settings')
                                    ? 'Pengaturan'
                                    : 'Dashboard'
  return (
    <AdminPage>
      <AdminPageHeader title={noun} />
      <AdminErrorState
        noun={noun}
        action={
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button type="button" onClick={reset} className={adminSecondaryButtonClass}>
              Coba Lagi
            </button>
            <Link href="/admin" className={adminSecondaryButtonClass}>
              Kembali ke Dashboard
            </Link>
          </div>
        }
      />
      {error.digest && <p className="text-xs text-muted-foreground">Referensi: {error.digest}</p>}
    </AdminPage>
  )
}
