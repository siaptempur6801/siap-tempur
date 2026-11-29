import { headers } from 'next/headers'
import { signout } from '@/app/auth/actions'
import TkaDashboardShell from '@/components/tka/TkaDashboardShell'
import { createClient, getAuthUser } from '@/lib/utils/supabase/server'
import { walletService } from '@/src/services/wallet.service'
import { isTkaLevelAvailable, parseTkaLevel } from '@/src/tka/context'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function TkaRootLayout({ children }: { children: React.ReactNode }) {
  const [supabase, requestHeaders] = await Promise.all([createClient(), headers()])
  const { user } = await getAuthUser()

  const pathname = requestHeaders.get('x-pathname')

  // Permukaan marketing TKA selalu tampil tanpa chrome aplikasi — juga untuk pengguna login:
  // 1. halaman pengenalan `/tka` (atau bila `x-pathname` kosong/tidak cocok `/tka/<jenjang>`), dan
  // 2. halaman jenjang yang belum tersedia (`/tka/sd`, `/tka/sma` → "coming soon").
  // Sub-halaman jenjang (mis. `/tka/sd/focus`) tetap memakai shell karena itu permukaan aplikasi.
  const isMarketingLanding = pathname === '/tka' || pathname === '/tka/'
  const levelMatch = pathname?.match(/^\/tka\/(sd|smp|sma)(?:\/|$)/i)?.[1]
  const matchedLevel = parseTkaLevel(levelMatch)
  const levelLanding = parseTkaLevel(pathname?.match(/^\/tka\/([^/]+)\/?$/i)?.[1])
  const isComingSoonLanding = Boolean(levelLanding && !isTkaLevelAvailable(levelLanding))
  // Pengunjung anonim dan rute non-jenjang juga bebas chrome agar landing `/tka` tidak pernah terbungkus sidebar.
  if (!user || isMarketingLanding || isComingSoonLanding || !matchedLevel) {
    return <>{children}</>
  }

  const activeLevel = matchedLevel

  const [{ data: profile }, { data: program, error: programError }] = await Promise.all([
    supabase
      .from('profiles')
      .select('avatar_url, full_name, display_name')
      .eq('id', user.id)
      .maybeSingle(),
    supabase.from('programs').select('id').eq('code', 'TKA').maybeSingle(),
  ])
  if (programError) throw programError
  if (!program) throw new Error('Program TKA tidak ditemukan')

  const tokenBalance = await walletService.getExamTokenBalance(user.id, program.id)

  // Script Midtrans Snap sengaja TIDAK dimuat di sini. Satu-satunya halaman TKA
  // yang memakainya adalah alur pembayaran khusus, sehingga tidak dimuat di layout.
  // Memuatnya di layout berarti skrip pembayaran pihak ketiga (beserta iframe
  // popup Midtrans) ikut ter-load di dashboard, sesi ujian, dan halaman hasil.
  return (
    <>
      <TkaDashboardShell
        user={user}
        profile={profile}
        level={activeLevel}
        tokenBalance={tokenBalance}
        signoutAction={signout}
      >
        {children}
      </TkaDashboardShell>
    </>
  )
}
