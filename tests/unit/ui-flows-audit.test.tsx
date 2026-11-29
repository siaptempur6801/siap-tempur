import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { NavItem } from '@/components/dashboard/NavItem'
import SeoNavbarClient from '@/components/SeoNavbarClient'
import LoginForm from '@/components/auth/LoginForm'
import TkaLevelChooser from '@/components/onboarding/TkaLevelChooser'
import DashboardShell from '@/components/dashboard/DashboardShell'
import MobileProfileDropdown from '@/components/dashboard/MobileProfileDropdown'
import CommercePackagesClient from '@/components/dashboard/CommercePackagesClient'
import LeaderboardClient from '@/components/dashboard/LeaderboardClient'

const navState = vi.hoisted(() => ({ pathname: '/cpns/dashboard/events' }))

vi.mock('next/navigation', () => ({
  usePathname: () => navState.pathname,
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
}))

vi.mock('@/app/auth/actions', () => ({
  login: vi.fn(),
  resendVerificationEmail: vi.fn(),
  loginWithGoogle: vi.fn(),
}))

vi.mock('@/app/actions/payment', () => ({
  createPackageTransaction: vi.fn(),
  createQrisQaTransaction: vi.fn(),
  syncPaymentStatus: vi.fn(),
}))

vi.mock('@/app/actions/leaderboard', () => ({
  getNationalLeaderboardAction: vi.fn(),
}))

describe('audit perbaikan UI dan alur halaman', () => {
  it('NavItem tidak mengaktifkan /event ketika pathname adalah /events', () => {
    navState.pathname = '/cpns/dashboard/events'
    const eventHtml = renderToStaticMarkup(
      <NavItem href="/cpns/dashboard/event" icon={null} label="Event" />,
    )
    expect(eventHtml).not.toContain('aria-current="page"')

    navState.pathname = '/cpns/dashboard/event/abc/live'
    const liveHtml = renderToStaticMarkup(
      <NavItem href="/cpns/dashboard/event" icon={null} label="Event" />,
    )
    expect(liveHtml).toContain('aria-current="page"')
  })

  it('SeoNavbarClient menampilkan satu CTA saat login dan tidak menyisipkan menu CPNS di TKA', () => {
    navState.pathname = '/tka'
    const tkaAuthed = renderToStaticMarkup(
      <SeoNavbarClient isAuthenticated programLabel="TKA" navItems={[]} />,
    )
    expect(tkaAuthed).toContain('Dashboard')
    expect(tkaAuthed).not.toContain('Lanjut belajar')
    expect(tkaAuthed).not.toContain('/cpns/mini-tryout')

    navState.pathname = '/blog'
    const blogAuthed = renderToStaticMarkup(<SeoNavbarClient isAuthenticated />)
    expect(blogAuthed).toContain('href="/onboarding"')
    expect(blogAuthed).toContain('Pilih Program')
    expect(blogAuthed).not.toContain('Lanjut belajar')
  })

  it('LoginForm memakai heading h1 dan menampilkan banner verifikasi setelah daftar', () => {
    const html = renderToStaticMarkup(<LoginForm returnTo="/cpns/dashboard" justRegistered />)
    expect(html).toContain('<h1 id="login-title"')
    expect(html).toContain('Akun berhasil dibuat.')
    expect(html).toContain('folder spam email kamu untuk verifikasi')
  })

  it('TkaLevelChooser menandai jenjang aktif dan status kesiapan tiap jenjang', () => {
    const html = renderToStaticMarkup(<TkaLevelChooser activeLevel="SMP" />)
    expect(html).toContain('Aktif saat ini')
    expect(html).toContain('Lengkap tersedia')
    expect(html).toContain('Tahap penyiapan')
  })

  it('DashboardShell memuat Ranking Nasional dan MobileProfileDropdown memuat rute yang dipangkas dari bottom bar', () => {
    navState.pathname = '/cpns/dashboard'
    const shellHtml = renderToStaticMarkup(
      <DashboardShell
        user={{ id: 'u1', email: 'user@example.com' }}
        profile={null}
        tokenBalance={3}
        signoutAction={async () => ({ success: true })}
      >
        <div>Konten</div>
      </DashboardShell>,
    )
    expect(shellHtml).toContain('href="/cpns/dashboard/ranking"')
    expect(shellHtml).toContain('Ranking Nasional')
    expect(shellHtml).toContain('grid-cols-5')

    const dropdownHtml = renderToStaticMarkup(
      <MobileProfileDropdown
        user={{ email: 'user@example.com' }}
        profile={null}
        tokenBalance={3}
        signoutAction={async () => ({ success: true })}
      />,
    )
    expect(dropdownHtml).toContain('Buka menu profil')

    const dropdownSource = readFileSync(
      resolve(__dirname, '../../components/dashboard/MobileProfileDropdown.tsx'),
      'utf8',
    )
    expect(dropdownSource).toContain('href="/cpns/dashboard/mini-tryout"')
    expect(dropdownSource).toContain('Mini Tryout')
    expect(dropdownSource).toContain('href="/cpns/dashboard/event"')
    expect(dropdownSource).toContain('Event')
    expect(dropdownSource).toContain('href="/cpns/dashboard/assignments"')
    expect(dropdownSource).toContain('Assignment Instansi')
  })

  it('CommercePackagesClient CPNS mengarahkan riwayat transaksi ke tab history', () => {
    navState.pathname = '/cpns/dashboard/beli-paket'
    const html = renderToStaticMarkup(
      <CommercePackagesClient packages={[]} program="CPNS" tokenBalance={2} />,
    )
    expect(html).toContain('href="/cpns/dashboard/profile?tab=history"')
  })

  it('LeaderboardClient merender badge Anda secara inline tanpa overlay absolut', () => {
    const html = renderToStaticMarkup(
      <LeaderboardClient
        currentUserId="u1"
        data={[
          {
            rank_pos: 1,
            user_id: 'u1',
            full_name: 'Peserta Pertama',
            avatar_url: null,
            top_score: 410,
            score_twk: 105,
            score_tiu: 130,
            score_tkp: 175,
          },
        ]}
      />,
    )
    expect(html).toContain('>Anda<')
    expect(html).not.toContain('absolute right-3 top-3')
  })
})
