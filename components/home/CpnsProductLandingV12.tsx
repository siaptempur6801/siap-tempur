import Link from 'next/link'
import {
  ArrowRight,
  BarChart3,
  BookOpenCheck,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Clock3,
  History,
  RotateCcw,
  Sparkles,
  Target,
  Ticket,
  Trophy,
  XCircle,
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import ArticlePreviewCard from '@/components/articles/ArticlePreviewCard'
import TrackedLink from '@/components/analytics/TrackedLink'
import CpnsLandingInteractions, {
  CpnsEventCountdown,
} from '@/components/home/CpnsLandingInteractions'
import CpnsLandingHero from '@/components/home/CpnsLandingHero'
import { MascotPair } from '@/components/brand/Mascot'
import { Doodle, Sticker } from '@/components/brand/playful'
import ReadingProgress from '@/components/blog/ReadingProgress'
import InPageLink from '@/components/marketing/InPageLink'
import { serializeJsonLd } from '@/components/StructuredData'

export type CpnsLandingUser = { id: string } | null

export type CpnsLandingEvent = {
  id: string
  title: string
  description: string | null
  starts_at: string
  ends_at: string
  start_grace_minutes: number
  duration_minutes: number
  max_participants: number | null
  requires_code: boolean
  is_paid: boolean
  price: number
  status: 'scheduled' | 'live' | 'closed'
  flyer_image_url: string | null
  documentation_url: string | null
}

export type CpnsLandingArticle = {
  id: string
  title: string
  slug: string
  cover_image_url: string | null
  published_at: string | null
  excerpt: string | null
  content: string
  category: string | null
}

const dateFormatter = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Asia/Jakarta',
})

function formatEventDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Jadwal akan diumumkan'
  return `${dateFormatter.format(date)} WIB`
}

function formatPrice(event: CpnsLandingEvent) {
  if (!event.is_paid || event.price <= 0) return 'Gratis'
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(event.price)
}

const skdMap = [
  {
    number: '01',
    code: 'TWK',
    title: 'Tes Wawasan Kebangsaan',
    text: 'Pilih materi atau submateri TWK yang tersedia, lalu gunakan Drill untuk memperdalam bagian tertentu.',
    items: ['Materi & submateri', 'Drill fokus', 'Mini / Full Tryout'],
    headerTone: 'bg-(--brand-amber) text-(--brand-ink)',
    tone: 'bg-(--st-yellow-soft)',
  },
  {
    number: '02',
    code: 'TIU',
    title: 'Tes Intelegensia Umum',
    text: 'Latih kemampuan TIU secara bertahap lalu gunakan hasil sesi untuk menentukan area yang masih perlu dikejar.',
    items: ['Kelompok materi', 'Latihan fokus', 'Checkpoint tryout'],
    headerTone: 'bg-blue-600 text-white',
    tone: 'bg-(--st-blue-soft)',
  },
  {
    number: '03',
    code: 'TKP',
    title: 'Tes Karakteristik Pribadi',
    text: 'Pelajari pola TKP, baca pembahasan, dan ulang bagian yang masih sering membuat keputusanmu kurang tepat.',
    items: ['Kompetensi TKP', 'Pembahasan', 'Evaluasi hasil'],
    headerTone: 'bg-(--brand-ink) text-white',
    tone: 'bg-(--st-green-soft)',
  },
] as const

const learningLoop = [
  {
    icon: ClipboardCheck,
    step: '01',
    phase: 'Ukur',
    title: 'Ukur kemampuan awal',
    text: 'Kerjakan Drill, Mini Tryout, atau Full Tryout sesuai tujuanmu.',
  },
  {
    icon: BarChart3,
    step: '02',
    phase: 'Bedah',
    title: 'Baca hasil per subtes',
    text: 'Lihat bagian yang sudah kuat dan bagian yang masih perlu dikejar.',
  },
  {
    icon: BookOpenCheck,
    step: '03',
    phase: 'Pahami',
    title: 'Pelajari pembahasan',
    text: 'Pelajari pembahasan dan pola kesalahan yang sering muncul.',
  },
  {
    icon: RotateCcw,
    step: '04',
    phase: 'Perbaiki',
    title: 'Ulang dan ukur lagi',
    text: 'Kembali ke latihan yang relevan lalu ukur lagi perkembanganmu.',
  },
] as const

const decisionCards = [
  {
    badge: 'Kondisi 01',
    title: 'Belum tahu kemampuanmu?',
    text: 'Mulai dari Full Tryout untuk mendapat titik ukur sebelum menentukan materi yang perlu dikejar.',
    cta: 'Lihat Full Tryout',
    href: '/cpns/full-tryout',
    mode: 'full_tryout',
    tone: 'bg-(--st-green-soft)',
  },
  {
    badge: 'Kondisi 02',
    title: 'Sudah tahu bagian yang lemah?',
    text: 'Masuk ke Drill agar waktumu dipakai untuk memperbaiki materi yang memang membutuhkan perhatian.',
    cta: 'Mulai Drill',
    href: '/cpns/dashboard/drilling-materi',
    mode: 'latihan_fokus',
    tone: 'bg-(--st-blue-soft)',
  },
  {
    badge: 'Kondisi 03',
    title: 'Butuh checkpoint singkat?',
    text: 'Gunakan Mini Tryout untuk mengecek satu bagian tanpa harus menjalani simulasi penuh.',
    cta: 'Lihat Mini Tryout',
    href: '/cpns/dashboard/mini-tryout',
    mode: 'mini_tryout',
    tone: 'bg-(--st-yellow-soft)',
  },
] as const

const learningModes = [
  {
    step: '01',
    icon: Target,
    label: 'Drill / Latihan Fokus',
    title: 'Perkuat materi yang masih lemah.',
    text: 'Masuk lebih dalam ke materi TWK, TIU, atau TKP tanpa harus mengerjakan simulasi penuh.',
    directHref: '/cpns/dashboard/drilling-materi',
    cta: 'Mulai Drill materi',
    mode: 'latihan_fokus',
    tone: 'bg-(--st-blue-soft)',
    note: 'Untuk memperbaiki area yang sudah kamu kenali.',
  },
  {
    step: '02',
    icon: Clock3,
    label: 'Mini Tryout',
    title: 'Ukur satu bagian lebih cepat.',
    text: 'Gunakan Mini Tryout sebagai checkpoint sebelum kembali ke latihan atau Full Tryout.',
    directHref: '/cpns/dashboard/mini-tryout',
    cta: 'Lihat Mini Tryout',
    mode: 'mini_tryout',
    tone: 'bg-(--st-yellow-soft)',
    note: 'Untuk mengecek perkembangan tanpa simulasi penuh.',
  },
  {
    step: '03',
    icon: BookOpenCheck,
    label: 'Full Tryout',
    title: 'Uji TWK, TIU, dan TKP sekaligus.',
    text: 'Kerjakan simulasi penuh dengan batas waktu lalu jadikan hasilnya dasar untuk sesi berikutnya.',
    directHref: '/cpns/full-tryout',
    cta: 'Lihat Full Tryout',
    mode: 'full_tryout',
    tone: 'bg-(--st-green-soft)',
    note: 'Untuk mengukur kesiapan secara lebih menyeluruh.',
  },
] as const

const recoveryLoop = [
  {
    icon: History,
    title: 'Temukan soal yang masih salah',
    text: 'Gunakan hasil sesi untuk melihat kembali kesalahan yang perlu dipahami.',
  },
  {
    icon: BookOpenCheck,
    title: 'Baca pembahasannya',
    text: 'Pahami alasan dan konsep yang membuat pilihanmu keliru.',
  },
  {
    icon: Target,
    title: 'Kembali ke area terkait',
    text: 'Masuk ke Drill atau mode perbaikan yang relevan.',
  },
  {
    icon: RotateCcw,
    title: 'Remedial dan ukur ulang',
    text: 'Ulang bagian yang belum tuntas lalu cek perkembanganmu lagi.',
  },
] as const

const comparisonRows = [
  ['Setelah tryout', 'Fokus pada skor akhir', 'Hasil dipakai untuk menentukan sesi berikutnya'],
  [
    'Pilihan latihan',
    'Kumpulan soal untuk dikerjakan',
    'Drill, Mini Tryout, dan Full Tryout punya fungsi berbeda',
  ],
  [
    'Soal yang salah',
    'Ditinjau kembali secara manual',
    'Dihubungkan ke pembahasan dan mode perbaikan yang tersedia',
  ],
  [
    'Arah belajar',
    'Ditentukan sendiri dari hasil',
    'Progres membantu mempersempit fokus berikutnya',
  ],
] as const

const faq = [
  {
    question: 'Apa bedanya SiapTempur CPNS dengan sekadar mengerjakan bank soal?',
    answer:
      'SiapTempur dirancang agar latihan tidak berhenti ketika soal selesai. Hasil, pembahasan, soal yang masih salah, dan mode perbaikan dapat dipakai untuk menentukan langkah belajar berikutnya sesuai fitur yang tersedia.',
  },
  {
    question: 'Apa saja bagian SKD yang tersedia?',
    answer:
      'Persiapan CPNS berfokus pada TWK, TIU, dan TKP melalui Drill atau Latihan Fokus, Mini Tryout, Full Tryout, pembahasan, dan evaluasi hasil sesuai konten yang tersedia di akunmu.',
  },
  {
    question: 'Saya sebaiknya mulai dari Drill, Mini Tryout, atau Full Tryout?',
    answer:
      'Kalau belum tahu kemampuanmu, gunakan tryout sebagai titik ukur. Kalau sudah tahu bagian yang lemah, Drill lebih cocok untuk fokus memperbaikinya. Mini Tryout dapat dipakai sebagai checkpoint.',
  },
  {
    question: 'Bagaimana token CPNS digunakan?',
    answer:
      'Token adalah unit akses untuk sesi yang menggunakan token. Kebutuhan token, aturan akses, harga paket, biaya pembayaran, dan manfaat paket ditampilkan sebelum kamu membeli atau memulai sesi terkait.',
  },
  {
    question: 'Apakah ada pembahasan dan soal yang bisa dipelajari ulang?',
    answer:
      'Hasil sesi dan pembahasan yang tersedia dapat digunakan untuk memahami kesalahan. Fitur soal salah dan remedial membantu mengarahkan pengguna kembali ke area yang masih perlu diperbaiki ketika tersedia untuk sesi terkait.',
  },
  {
    question: 'Apakah akun CPNS berbeda dengan akun TKA?',
    answer:
      'Tidak. Satu akun SiapTempur dapat digunakan untuk produk yang tersedia, sementara progres setiap jalur tetap disimpan sesuai konteks belajarnya.',
  },
] as const

const structuredData = [
  {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'SiapTempur', item: 'https://siaptempur.id/' },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Persiapan CPNS',
        item: 'https://siaptempur.id/cpns',
      },
    ],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  },
]

const featureStripCycle = [
  'Drill Materi',
  'Mini Tryout',
  'Full Tryout',
  'Pembahasan',
  'Remedial',
] as const

export default function CpnsProductLandingV12({
  user,
  activeEvents,
  latestArticles,
}: {
  user: CpnsLandingUser
  activeEvents: CpnsLandingEvent[]
  latestArticles: CpnsLandingArticle[]
}) {
  const primaryAccountHref = user ? '/cpns/dashboard' : '/login?returnTo=/cpns/dashboard'
  const activeEvent = activeEvents[0] ?? null
  const eventHref = user ? '/cpns/dashboard/event' : '/login?returnTo=/cpns/dashboard/event'
  const packageHref = user
    ? '/cpns/dashboard/beli-paket'
    : '/login?returnTo=/cpns/dashboard/beli-paket'
  const drillHref = user
    ? '/cpns/dashboard/drilling-materi'
    : '/login?returnTo=/cpns/dashboard/drilling-materi'
  const miniHref = user
    ? '/cpns/dashboard/mini-tryout'
    : '/login?returnTo=/cpns/dashboard/mini-tryout'

  function resolveProtectedHref(href: string) {
    if (href === '/cpns/dashboard/drilling-materi') return drillHref
    if (href === '/cpns/dashboard/mini-tryout') return miniHref
    return href
  }

  return (
    <main
      data-experience-mode="marketing"
      data-program="cpns"
      className="st-product min-h-screen overflow-x-clip bg-(--st-paper) font-body text-(--st-ink)"
    >
      <ReadingProgress />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }}
      />

      <CpnsLandingInteractions primaryAccountHref={primaryAccountHref} isLoggedIn={Boolean(user)} />

      <CpnsLandingHero
        primaryAccountHref={primaryAccountHref}
        drillHref={drillHref}
        isLoggedIn={Boolean(user)}
      />

      <section className="px-4 pb-6 md:px-8 md:pb-10" aria-label="Fitur utama CPNS">
        <div className="px-container-marketing st-grid-dark rounded-2xl border-2 border-(--st-ink) bg-(--brand-ink) p-3.5 text-white st-shadow-md sm:p-4">
          <div className="flex flex-wrap items-center justify-center gap-2 md:justify-between">
            <div className="flex items-center gap-1.5">
              {['TWK', 'TIU', 'TKP'].map((code) => (
                <span
                  key={code}
                  className="rounded-lg border border-(--brand-amber)/60 bg-(--brand-amber) px-2.5 py-1 font-mono text-xs font-black text-(--brand-ink)"
                >
                  {code}
                </span>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {featureStripCycle.map((item, index) => (
                <div key={item} className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-black text-white">
                    <span className="font-mono text-[10px] text-(--brand-amber-300)">
                      0{index + 1}
                    </span>
                    {item}
                  </span>
                  {index < featureStripCycle.length - 1 && (
                    <ArrowRight size={13} className="hidden text-blue-200/70 lg:block" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="peta-skd" className="scroll-mt-24 px-4 py-14 md:px-8 md:py-20 lg:py-24">
        <div className="px-container-marketing">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-3">
              <div className="st-kicker">Peta SKD</div>
              <Sticker tone="blue" rotate="left" className="hover-wiggle">
                TWK · TIU · TKP
              </Sticker>
            </div>
            <h2 className="st-heading-display mt-5 text-4xl md:text-6xl">
              Masuk dari TWK, TIU, atau TKP. Turun sampai bagian yang memang ingin kamu latih.
            </h2>
            <p className="st-muted mt-4 text-base font-semibold leading-relaxed sm:text-lg">
              Drill mengikuti struktur materi agar latihan terasa fokus, bukan sekadar mengambil
              soal acak dari satu bank besar.
            </p>
          </div>
          <div className="mt-8 grid gap-5 lg:grid-cols-3 lg:gap-6">
            {skdMap.map((item) => (
              <article
                key={item.code}
                className="st-card-hover group flex flex-col overflow-hidden rounded-3xl border-2 border-(--st-ink) bg-white st-shadow-md"
              >
                <div
                  className={`st-grid-dark flex items-center justify-between gap-3 border-b-2 border-(--st-ink) px-5 py-4 ${item.headerTone}`}
                >
                  <span className="inline-flex rounded-xl border-2 border-(--st-ink) bg-white px-3 py-1 font-display text-xl font-black text-(--brand-ink) shadow-[2px_2px_0_var(--st-ink)]">
                    {item.code}
                  </span>
                  <span className="rounded-full border border-current/25 bg-black/10 px-2.5 py-0.5 font-mono text-xs font-bold">
                    Subtes {item.number}
                  </span>
                </div>

                <div className="flex flex-1 flex-col p-5 md:p-6">
                  <h3 className="text-xl font-black tracking-tight text-(--st-ink) sm:text-2xl">
                    {item.title}
                  </h3>
                  <p className="st-muted mt-2.5 text-sm font-semibold leading-relaxed sm:text-base">
                    {item.text}
                  </p>
                  <div
                    className={`mt-4 space-y-2 rounded-2xl border border-(--st-ink)/15 p-3.5 ${item.tone}`}
                  >
                    {item.items.map((detail) => (
                      <div
                        key={detail}
                        className="flex items-center gap-2 text-sm font-bold text-gray-800"
                      >
                        <CheckCircle2 size={16} className="shrink-0 text-emerald-600" />
                        {detail}
                      </div>
                    ))}
                  </div>
                  <TrackedLink
                    href={drillHref}
                    aria-label={`Buka peta Drill ${item.code}`}
                    eventName="px_landing_cta"
                    eventProperties={{
                      program: 'cpns',
                      surface: 'landing',
                      cta: `skd_map_${item.code.toLowerCase()}`,
                      mode: 'latihan_fokus',
                    }}
                    className="st-focus mt-5 flex min-h-11 items-center justify-between rounded-xl border-2 border-(--st-ink) bg-(--st-paper) px-4 py-2.5 font-black text-(--st-ink) transition-colors group-hover:bg-(--st-yellow)"
                  >
                    <span>Buka peta Drill</span>
                    <ArrowRight
                      size={17}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </TrackedLink>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="alur" className="scroll-mt-24 px-4 py-14 md:px-8 md:py-20 lg:py-24">
        <div className="px-container-marketing">
          <div className="grid gap-8 lg:grid-cols-[0.82fr_1.18fr] lg:gap-14">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <div className="st-kicker">Tryout bukan akhir sesi</div>
              <h2 className="st-heading-display mt-5 text-4xl md:text-6xl">
                Skor memberi tahu hasil. Siklus belajar memberi tahu langkah berikutnya.
              </h2>
              <p className="mt-3 font-script text-xl font-bold text-blue-700">
                Setiap sesi bikin peta belajarmu makin tajam.
              </p>
              <p className="st-muted mt-3 max-w-xl text-base font-semibold leading-relaxed sm:text-lg">
                Hasil sesi dibawa kembali ke latihan supaya kamu tidak harus menebak apa yang perlu
                dilakukan setelah melihat nilai.
              </p>
            </div>
            <div className="relative space-y-3 sm:space-y-4">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-11 top-8 hidden h-[calc(100%-4rem)] border-l-2 border-dashed border-(--st-ink)/25 md:block"
              />
              {learningLoop.map(({ icon: Icon, step, phase, title, text }) => (
                <article
                  key={step}
                  className="st-card-hover group relative rounded-2xl border-2 border-(--st-ink) bg-white p-4 st-shadow-sm sm:p-5 md:p-6"
                >
                  <div className="flex gap-4 md:gap-6">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-2 border-(--st-ink) bg-(--st-yellow) font-mono text-lg font-black shadow-[2px_2px_0_var(--st-ink)] sm:h-14 sm:w-14 sm:rounded-2xl sm:text-xl">
                      {step}
                    </div>
                    <div className="min-w-0 flex-1 pt-0.5 sm:pt-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Icon size={19} className="shrink-0" />
                          <h3 className="text-lg font-black sm:text-xl md:text-2xl">{title}</h3>
                        </div>
                        <span className="rounded-full border border-(--st-ink)/25 bg-(--st-paper) px-2.5 py-0.5 text-[11px] font-black uppercase tracking-[0.08em]">
                          {phase}
                        </span>
                      </div>
                      <p className="st-muted mt-1.5 text-sm font-semibold leading-relaxed sm:mt-2 sm:text-base">
                        {text}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="mulai-dari-mana" className="scroll-mt-24 px-4 py-14 md:px-8 md:py-20 lg:py-24">
        <div className="px-container-marketing">
          <div className="mx-auto max-w-3xl text-center">
            <div className="st-kicker">Mulai dari mana?</div>
            <h2 className="st-heading-display mt-5 text-4xl md:text-6xl">
              Pilih berdasarkan kondisimu sekarang.
            </h2>
            <p className="st-muted mt-4 text-base font-semibold sm:text-lg">
              Tidak perlu menebak mode belajar yang paling cocok.
            </p>
          </div>
          <div className="mt-8 grid gap-4 lg:grid-cols-3 lg:gap-5">
            {decisionCards.map((card) => (
              <article
                key={card.title}
                className={`st-card-hover group flex flex-col justify-between rounded-3xl border-2 border-(--st-ink) p-5 st-shadow-sm sm:p-6 ${card.tone}`}
              >
                <div>
                  <span className="inline-flex rounded-full border border-(--st-ink)/30 bg-white px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-(--st-ink)">
                    {card.badge}
                  </span>
                  <h3 className="mt-4 text-xl font-black tracking-tight text-(--st-ink) sm:text-2xl">
                    {card.title}
                  </h3>
                  <p className="st-muted mt-3 text-sm font-semibold leading-relaxed sm:text-base">
                    {card.text}
                  </p>
                </div>
                <TrackedLink
                  href={resolveProtectedHref(card.href)}
                  eventName="px_landing_cta"
                  eventProperties={{
                    program: 'cpns',
                    surface: 'landing',
                    cta: `decision_${card.mode}`,
                    mode: card.mode,
                  }}
                  className="st-focus mt-5 flex min-h-11 items-center justify-between rounded-xl border-2 border-(--st-ink) bg-white px-4 py-2.5 font-black text-blue-700 transition-colors group-hover:bg-(--brand-amber) group-hover:text-(--brand-ink)"
                >
                  <span>{card.cta}</span>
                  <ArrowRight
                    size={17}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </TrackedLink>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="latihan" className="scroll-mt-24 px-4 py-14 md:px-8 md:py-20 lg:py-24">
        <div className="px-container-marketing">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-3">
              <div className="st-kicker">Pilih sesuai kebutuhan</div>
              <Sticker tone="green" rotate="right" className="hover-wiggle">
                3 mode latihan
              </Sticker>
            </div>
            <h2 className="st-heading-display mt-5 text-4xl md:text-6xl">
              Mengukur, memperdalam, dan menguji kesiapan adalah kebutuhan yang berbeda.
            </h2>
          </div>
          <div className="mt-8 grid gap-4 lg:grid-cols-3 lg:gap-5">
            {learningModes.map(
              ({ step, icon: Icon, label, title, text, directHref, cta, mode, tone, note }) => (
                <article
                  key={title}
                  className="st-card-hover group flex flex-col justify-between rounded-2xl border-2 border-(--st-ink) bg-white p-5 st-shadow-sm sm:p-6 md:p-7"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <div
                        className={`flex h-11 w-11 items-center justify-center rounded-xl border-2 border-(--st-ink) shadow-[2px_2px_0_var(--st-ink)] sm:h-12 sm:w-12 sm:rounded-2xl ${tone}`}
                      >
                        <Icon size={22} />
                      </div>
                      <span className="rounded-full border border-(--st-ink)/20 bg-(--st-paper) px-2.5 py-0.5 font-mono text-xs font-bold text-gray-700">
                        Mode {step}
                      </span>
                    </div>
                    <p className="mt-4 text-xs font-black uppercase tracking-[0.14em] text-blue-700 sm:mt-5">
                      {label}
                    </p>
                    <h3 className="mt-2 text-xl font-black tracking-tight text-(--st-ink) sm:text-2xl">
                      {title}
                    </h3>
                    <p className="st-muted mt-3 text-sm font-semibold leading-relaxed sm:text-base">
                      {text}
                    </p>
                    <div className="mt-4 rounded-xl border border-(--st-ink)/15 bg-(--st-paper) px-3.5 py-3 text-sm font-bold leading-relaxed text-gray-700 sm:mt-5">
                      {note}
                    </div>
                  </div>
                  <TrackedLink
                    href={resolveProtectedHref(directHref)}
                    eventName="px_landing_cta"
                    eventProperties={{
                      program: 'cpns',
                      surface: 'landing',
                      cta: `mode_${mode}`,
                      mode,
                    }}
                    className="st-focus mt-5 flex min-h-11 items-center justify-between rounded-xl border-2 border-(--st-ink) bg-(--st-paper) px-4 py-2.5 font-black text-blue-700 transition-colors group-hover:bg-(--st-yellow) group-hover:text-(--brand-ink)"
                  >
                    <span>{cta}</span>
                    <ArrowRight
                      size={17}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </TrackedLink>
                </article>
              ),
            )}
          </div>
        </div>
      </section>

      <section id="pemulihan" className="scroll-mt-24 px-4 py-12 md:px-8 md:py-18 lg:py-20">
        <div className="px-container-marketing st-grid-paper rounded-st-2xl border-2 border-(--st-ink) bg-(--brand-peach-50) p-5 st-shadow-md sm:p-6 md:p-10 lg:p-12">
          <div className="grid gap-8 lg:grid-cols-[0.78fr_1.22fr] lg:gap-10">
            <div>
              <div className="st-kicker bg-white">Setelah salah, lalu apa?</div>
              <h2 className="st-heading-display mt-5 text-4xl md:text-5xl">
                Ubah kesalahan jadi agenda belajar berikutnya.
              </h2>
              <p className="st-muted mt-4 text-sm font-semibold leading-relaxed sm:text-base">
                Hasil dihubungkan kembali ke pembahasan, area terkait, dan remedial supaya jawaban
                salah tidak berhenti sebagai catatan.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
              {recoveryLoop.map(({ icon: Icon, title, text }, index) => (
                <article
                  key={title}
                  className="st-card-hover rounded-2xl border-2 border-(--st-ink) bg-white p-4 st-shadow-sm sm:p-5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-(--st-ink) bg-(--st-blue-soft) text-blue-700 sm:h-11 sm:w-11">
                      <Icon size={20} />
                    </div>
                    <span className="font-mono text-xl font-black text-gray-400 sm:text-2xl">
                      0{index + 1}
                    </span>
                  </div>
                  <h3 className="mt-3 text-base font-black text-(--st-ink) sm:mt-4 sm:text-lg">
                    {title}
                  </h3>
                  <p className="st-muted mt-2 text-sm font-semibold leading-relaxed">{text}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="bandingkan" className="scroll-mt-24 px-4 py-12 md:px-8 md:py-18 lg:py-20">
        <div className="px-container-marketing">
          <div className="max-w-3xl">
            <div className="st-kicker">Bukan sekadar bank soal</div>
            <h2 className="st-heading-display mt-5 text-4xl md:text-6xl">
              Bedanya terasa setelah kamu menekan “Selesai”.
            </h2>
          </div>
          <div className="mt-8 overflow-hidden rounded-3xl border-2 border-(--st-ink) bg-white st-shadow-md">
            <div className="st-grid-dark hidden grid-cols-[0.55fr_1fr_1.15fr] border-b-2 border-(--st-ink) bg-(--brand-ink) text-sm font-black text-white md:grid">
              <div className="p-4">Aspek evaluasi</div>
              <div className="border-l-2 border-white/15 p-4 text-blue-100">
                Belajar dari kumpulan soal
              </div>
              <div className="border-l-2 border-(--st-ink) bg-(--brand-amber) p-4 text-(--brand-ink)">
                SiapTempur CPNS
              </div>
            </div>
            {comparisonRows.map(([label, ordinary, siaptempur]) => (
              <div
                key={label}
                className="grid gap-2.5 border-b border-(--st-ink)/15 p-4 last:border-b-0 sm:gap-3 sm:p-5 md:grid-cols-[0.55fr_1fr_1.15fr] md:gap-0 md:p-0"
              >
                <div className="font-black text-(--st-ink) md:p-5">{label}</div>
                <div className="flex items-start gap-2 rounded-xl border border-dashed border-gray-300 bg-gray-50 p-3.5 text-sm font-semibold text-gray-600 sm:p-4 md:rounded-none md:border-y-0 md:border-r-0 md:border-l-2 md:border-(--st-ink) md:bg-white md:p-5">
                  <XCircle size={16} className="mt-0.5 shrink-0 text-gray-400" />
                  <span>{ordinary}</span>
                </div>
                <div className="flex items-start gap-2 rounded-xl border border-(--st-ink)/20 bg-(--st-blue-soft) p-3.5 text-sm font-bold text-gray-800 sm:p-4 md:rounded-none md:border-y-0 md:border-r-0 md:border-l-2 md:border-(--st-ink) md:p-5">
                  <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-600" />
                  <span>{siaptempur}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        id="event"
        className={`scroll-mt-24 px-4 md:px-8 ${activeEvent ? 'py-14 md:py-20 lg:py-24' : 'py-10 md:py-14'}`}
      >
        <div
          className={`px-container-marketing ${
            activeEvent
              ? 'grid gap-8 lg:grid-cols-[0.78fr_1.22fr] lg:items-center lg:gap-10'
              : 'st-grid-paper rounded-st-2xl border-2 border-(--st-ink) bg-white p-6 st-shadow-md md:p-10'
          }`}
        >
          <div className={activeEvent ? '' : 'mx-auto max-w-2xl text-center'}>
            <div className="st-kicker">
              <Trophy size={15} /> Event tryout
            </div>
            <h2 className="st-heading-display mt-5 text-4xl md:text-5xl">
              {activeEvent ? 'Ukur kemampuan dalam sesi terjadwal.' : 'Belum ada event aktif.'}
            </h2>
            <p className="st-muted mt-4 text-base font-semibold leading-relaxed sm:text-lg">
              {activeEvent
                ? 'Ikuti event yang tersedia dan kerjakan tryout pada waktu yang sama dengan peserta lainnya.'
                : 'Sambil menunggu jadwal berikutnya, kamu tetap bisa lanjut latihan atau mengukur kesiapan lewat Full Tryout.'}
            </p>
            <Button className="mt-6" asChild>
              <TrackedLink
                href={activeEvent ? eventHref : '/cpns/full-tryout'}
                eventName="px_landing_cta"
                eventProperties={{
                  program: 'cpns',
                  surface: 'landing',
                  cta: activeEvent ? 'event' : 'event_empty_full_tryout',
                  mode: activeEvent ? 'event' : 'full_tryout',
                }}
              >
                {activeEvent ? 'Lihat event di akun' : 'Lihat Full Tryout'}
              </TrackedLink>
            </Button>
          </div>

          {activeEvent && (
            <article className="rounded-3xl border-2 border-(--st-ink) bg-white p-5 st-shadow-md sm:p-6 md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  <span className="st-pill bg-(--st-green-soft) text-emerald-800">
                    {activeEvent.status === 'live' ? 'Live' : 'Terjadwal'}
                  </span>
                  <CpnsEventCountdown
                    startsAt={activeEvent.starts_at}
                    status={activeEvent.status}
                  />
                </div>
                <span className="text-sm font-black text-blue-700">{formatPrice(activeEvent)}</span>
              </div>
              <h3 className="mt-5 text-2xl font-black tracking-tight md:text-3xl">
                {activeEvent.title}
              </h3>
              {activeEvent.description && (
                <p className="st-muted mt-3 text-sm font-semibold leading-relaxed sm:text-base">
                  {activeEvent.description}
                </p>
              )}
              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <InfoTile
                  icon={<CalendarDays size={19} />}
                  label="Mulai"
                  value={formatEventDate(activeEvent.starts_at)}
                />
                <InfoTile
                  icon={<Clock3 size={19} />}
                  label="Durasi"
                  value={`${activeEvent.duration_minutes} menit`}
                />
                {activeEvent.max_participants && (
                  <InfoTile
                    icon={<Trophy size={19} />}
                    label="Kapasitas maks."
                    value={`${activeEvent.max_participants} peserta`}
                  />
                )}
              </div>
              <TrackedLink
                href={eventHref}
                eventName="px_landing_cta"
                eventProperties={{
                  program: 'cpns',
                  surface: 'landing',
                  cta: 'event_detail',
                  mode: 'event',
                }}
                className="st-focus mt-5 inline-flex min-h-11 items-center gap-2 font-black text-blue-700 hover:underline"
              >
                Lihat detail dan akses event <ArrowRight size={17} />
              </TrackedLink>
            </article>
          )}
        </div>
      </section>

      <section id="paket" className="scroll-mt-24 px-4 py-14 md:px-8 md:py-20 lg:py-24">
        <div className="px-container-marketing overflow-hidden rounded-st-2xl border-2 border-(--st-ink) bg-white st-shadow-md">
          <div className="grid lg:grid-cols-[1.06fr_0.94fr]">
            <div className="st-grid-paper border-b-2 border-(--st-ink) bg-(--st-yellow-soft) p-5 sm:p-6 md:p-10 lg:border-b-0 lg:border-r-2 lg:p-12">
              <div className="st-kicker bg-white">
                <Ticket size={15} /> Cara kerja token
              </div>
              <h2 className="st-heading-display mt-5 text-4xl md:text-5xl">
                Pakai token hanya saat sesi membutuhkannya.
              </h2>
              <p className="st-muted mt-4 max-w-2xl text-base font-semibold leading-relaxed sm:text-lg">
                Kebutuhan token, aturan akses, harga paket, dan manfaatnya terlihat sebelum kamu
                membeli atau memulai sesi.
              </p>
              <Button className="mt-6" asChild>
                <TrackedLink
                  href={packageHref}
                  eventName="px_landing_cta"
                  eventProperties={{ program: 'cpns', surface: 'landing', cta: 'token_packages' }}
                >
                  Lihat paket token
                </TrackedLink>
              </Button>
            </div>
            <div className="p-5 sm:p-6 md:p-10 lg:p-12">
              <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
                {[
                  {
                    step: '01',
                    title: 'Pilih sesi',
                    text: 'Buka Drill atau tryout yang ingin kamu kerjakan.',
                  },
                  {
                    step: '02',
                    title: 'Lihat kebutuhan',
                    text: 'Kebutuhan token terlihat sebelum sesi dimulai.',
                  },
                  {
                    step: '03',
                    title: 'Isi bila perlu',
                    text: 'Pilih paket dengan harga dan manfaat yang jelas.',
                  },
                ].map((item) => (
                  <div
                    key={item.step}
                    className="rounded-2xl border-2 border-(--st-ink) bg-(--st-paper) p-4 st-shadow-sm"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-(--st-ink) bg-(--brand-amber) font-mono text-xs font-black text-(--brand-ink)">
                        {item.step}
                      </span>
                      <p className="font-black text-(--st-ink)">{item.title}</p>
                    </div>
                    <p className="st-muted mt-2 text-sm font-semibold leading-relaxed">
                      {item.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {latestArticles.length > 0 && (
        <section id="artikel" className="scroll-mt-24 px-4 py-12 md:px-8 md:py-18 lg:py-20">
          <div className="px-container-marketing">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-3xl">
                <div className="st-kicker">Artikel CPNS</div>
                <h2 className="st-heading-display mt-5 text-4xl md:text-5xl">
                  Lengkapi latihan dengan penjelasan.
                </h2>
                <p className="st-muted mt-4 text-sm font-semibold leading-relaxed sm:text-base">
                  Baca strategi, konsep, dan insight seputar CPNS/SKD untuk membantu kamu memahami
                  materi di balik soal.
                </p>
              </div>
              <Link
                href="/blog"
                className="st-focus inline-flex min-h-11 items-center gap-2 rounded-xl border-2 border-(--st-ink) bg-white px-4 py-2 font-black text-(--st-ink) st-shadow-sm transition-colors hover:bg-(--st-yellow)"
              >
                Lihat semua artikel <ArrowRight size={16} />
              </Link>
            </div>
            <div className="mt-8 grid gap-4 lg:grid-cols-3 lg:gap-5">
              {latestArticles.map((article) => (
                <ArticlePreviewCard key={article.id} article={article} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section id="faq" className="scroll-mt-24 px-4 py-14 md:px-8 md:py-20 lg:py-24">
        <div className="mx-auto max-w-4xl">
          <div className="text-center">
            <div className="st-kicker">Pertanyaan umum</div>
            <h2 className="st-heading-display mt-5 text-4xl md:text-5xl">
              Sebelum mulai persiapan CPNS.
            </h2>
          </div>
          <div className="mt-8 space-y-3">
            {faq.map((item, index) => (
              <details
                key={item.question}
                className="group rounded-2xl border-2 border-(--st-ink)/20 bg-white p-4 transition-all hover:border-(--st-ink) open:border-(--st-ink) open:bg-(--st-yellow-soft) open:st-shadow-sm sm:p-5"
              >
                <summary className="st-focus flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 font-black marker:hidden">
                  <span className="flex items-center gap-3">
                    <span className="font-mono text-xs font-bold text-blue-700">0{index + 1}</span>
                    <span>{item.question}</span>
                  </span>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-(--st-ink) bg-white transition-transform group-open:rotate-180 group-open:bg-(--brand-amber)">
                    <ChevronDown size={17} />
                  </span>
                </summary>
                <p className="st-muted mt-3 max-w-3xl pl-7 pr-6 text-sm font-semibold leading-relaxed sm:pr-10 sm:text-base">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section id="final-cta" className="px-4 pb-16 pt-6 md:px-8 md:pb-24 lg:pb-28">
        <div className="px-container-marketing st-grid-dark relative overflow-hidden rounded-st-2xl border-2 border-(--st-ink) bg-(--brand-ink) px-5 py-8 text-white st-shadow-lg sm:px-6 sm:py-10 md:px-10 md:py-14">
          <Doodle variant="dots" className="absolute right-8 top-6 hidden text-white/30 md:block" />
          <div className="relative grid items-center gap-7 lg:grid-cols-[1.15fr_0.85fr] lg:gap-8">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border-2 border-(--brand-amber) bg-(--brand-amber) px-3 py-1 text-xs font-black uppercase tracking-widest text-(--brand-ink)">
                <Sparkles size={14} /> Persiapan SKD yang lebih terarah
              </div>
              <h2 className="mt-5 max-w-3xl font-display text-4xl font-black leading-tight text-white md:text-6xl">
                Jangan mulai lagi dari nol{' '}
                <span className="text-(--brand-amber-300)">setiap selesai tryout.</span>
              </h2>
              <p className="mt-4 max-w-2xl text-sm font-semibold leading-relaxed text-blue-100 sm:text-base">
                Ukur kemampuan, baca hasilnya, lalu fokus memperbaiki TWK, TIU, atau TKP yang masih
                perlu dikejar.
              </p>
            </div>
            <div className="rounded-2xl border-2 border-(--brand-amber) bg-white p-5 text-(--st-ink)">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <MascotPair size="xs" tone="plain" className="hidden shrink-0 sm:inline-flex" />
                <p className="font-script text-lg font-bold text-gray-700">
                  Siap mulai dari peta SKD?
                </p>
              </div>
              <div className="mt-4 flex flex-col gap-2.5">
                <Button size="lg" className="w-full" asChild>
                  <TrackedLink
                    href={primaryAccountHref}
                    eventName="px_landing_cta"
                    eventProperties={{ program: 'cpns', surface: 'landing', cta: 'final_start' }}
                  >
                    {user ? 'Lanjutkan belajar' : 'Mulai belajar CPNS'} <ArrowRight size={18} />
                  </TrackedLink>
                </Button>
                <InPageLink
                  href="#peta-skd"
                  className="st-focus inline-flex min-h-11 items-center justify-center rounded-xl border-2 border-(--st-ink) bg-(--st-paper) px-4 py-2 text-sm font-black text-(--st-ink) transition-colors hover:bg-(--st-yellow-soft)"
                >
                  Lihat Peta SKD
                </InPageLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t-2 border-(--st-ink) bg-white px-4 py-8 md:px-8">
        <div className="px-container-marketing flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <MascotPair size="xs" tone="plain" className="hidden shrink-0 sm:inline-flex" />
            <div>
              <Link href="/" className="st-focus font-script text-2xl font-black">
                Siap
                <span className="text-blue-600 underline decoration-wavy decoration-2 underline-offset-2">
                  Tempur
                </span>
                .
              </Link>
              <p className="st-muted mt-1 text-sm font-semibold">
                Persiapan SKD CPNS dengan latihan yang lebih terarah.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-3 text-sm font-bold text-gray-700">
            <Link href="/" className="st-focus rounded-md hover:text-blue-700">
              Beranda
            </Link>
            <Link href="/tka?landing=1" className="st-focus rounded-md hover:text-emerald-700">
              TKA
            </Link>
            <Link href="/blog" className="st-focus rounded-md hover:text-blue-700">
              Artikel
            </Link>
            <Link href="/syarat-ketentuan" className="st-focus rounded-md hover:text-blue-700">
              Syarat & Ketentuan
            </Link>
            <Link href="/kebijakan-privasi" className="st-focus rounded-md hover:text-blue-700">
              Privasi
            </Link>
          </div>
        </div>
        <div className="px-container-marketing mt-6 flex flex-col gap-2 border-t border-gray-200 pt-5 text-xs font-semibold text-gray-500 sm:flex-row sm:items-center sm:justify-between">
          <span>© SiapTempur Indonesia</span>
          <span className="font-script text-sm font-bold text-gray-600">
            Belajar lebih terarah. Hadapi ujian lebih siap.
          </span>
        </div>
      </footer>
    </main>
  )
}

function InfoTile({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border-2 border-(--st-ink)/15 bg-(--st-paper) p-4">
      <div className="mt-0.5 text-blue-700">{icon}</div>
      <div>
        <div className="text-xs font-black uppercase tracking-wide text-gray-500">{label}</div>
        <div className="mt-1 text-sm font-bold leading-relaxed text-gray-800">{value}</div>
      </div>
    </div>
  )
}
