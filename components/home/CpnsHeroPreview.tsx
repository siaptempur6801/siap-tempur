'use client'

import { useRef, useState, type KeyboardEvent } from 'react'
import { ArrowRight, ShieldCheck, Sparkles, Target } from 'lucide-react'
import TrackedLink from '@/components/analytics/TrackedLink'
import { WashiTape } from '@/components/brand/playful'
import ProgressBar from '@/components/ui/ProgressBar'
import { cn } from '@/lib/utils'

type SkdKey = 'twk' | 'tiu' | 'tkp'

type SkdItem = {
  id: SkdKey
  label: string
  value: number
  status: string
  surface: string
  barClass: string
  focusTitle: string
  focusNote: string
  chips: readonly string[]
}

const SKD_ITEMS: readonly SkdItem[] = [
  {
    id: 'twk',
    label: 'TWK',
    value: 46,
    status: 'Prioritas',
    surface: 'bg-(--st-yellow-soft)',
    barClass: 'bg-(--brand-amber)',
    focusTitle: 'Pilar Negara & Integritas',
    focusNote: 'Fokuskan sesi pendek pada submateri yang paling sering terlewat.',
    chips: ['Drill TWK', 'Soal salah', 'Mini Tryout TWK'],
  },
  {
    id: 'tiu',
    label: 'TIU',
    value: 72,
    status: 'Berkembang',
    surface: 'bg-(--st-blue-soft)',
    barClass: 'bg-blue-600',
    focusTitle: 'Silogisme & Deret Angka',
    focusNote: 'Pertajam kecepatan dan ketelitian pada pola soal numerik dan logika.',
    chips: ['Drill TIU', 'Soal salah', 'Mini Tryout TIU'],
  },
  {
    id: 'tkp',
    label: 'TKP',
    value: 84,
    status: 'Pertahankan',
    surface: 'bg-(--st-green-soft)',
    barClass: 'bg-emerald-600',
    focusTitle: 'Pelayanan Publik & Jejaring',
    focusNote: 'Jaga konsistensi pilihan nilai tertinggi lewat evaluasi pembahasan.',
    chips: ['Drill TKP', 'Pembahasan skor', 'Full Tryout'],
  },
]

export default function CpnsHeroPreview({ drillHref }: { drillHref: string }) {
  const [activeId, setActiveId] = useState<SkdKey>('twk')
  const tabRefs = useRef<Record<SkdKey, HTMLButtonElement | null>>({
    twk: null,
    tiu: null,
    tkp: null,
  })
  const current = SKD_ITEMS.find((item) => item.id === activeId) ?? SKD_ITEMS[0]

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex: number | null = null
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % SKD_ITEMS.length
    else if (event.key === 'ArrowLeft')
      nextIndex = (index - 1 + SKD_ITEMS.length) % SKD_ITEMS.length
    else if (event.key === 'Home') nextIndex = 0
    else if (event.key === 'End') nextIndex = SKD_ITEMS.length - 1

    if (nextIndex === null) return
    event.preventDefault()
    const nextKey = SKD_ITEMS[nextIndex].id
    setActiveId(nextKey)
    tabRefs.current[nextKey]?.focus()
  }

  return (
    <div className="relative">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-3 -bottom-2.5 top-2.5 hidden rounded-(--st-radius-lg) border-2 border-(--st-ink) bg-(--brand-blue-100) sm:block"
      />

      <div className="st-card-lg relative bg-white p-4 sm:p-5 md:p-7">
        <WashiTape tone="blue" className="-top-3 left-1/2 -translate-x-1/2" />

        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-dashed border-(--st-ink)/15 pb-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full border border-(--st-ink) bg-(--brand-amber)" />
              <span className="h-2.5 w-2.5 rounded-full border border-(--st-ink) bg-blue-600" />
              <span className="h-2.5 w-2.5 rounded-full border border-(--st-ink) bg-emerald-500" />
            </span>
            <span className="hidden font-script text-sm font-bold text-gray-500 sm:inline">
              Klik TWK / TIU / TKP
            </span>
          </div>

          <div
            role="tablist"
            aria-label="Pilih subtes SKD untuk pratinjau fokus"
            className="inline-flex rounded-xl border-2 border-(--st-ink) bg-(--st-paper-strong) p-1"
          >
            {SKD_ITEMS.map((item, index) => {
              const selected = activeId === item.id
              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    tabRefs.current[item.id] = el
                  }}
                  type="button"
                  role="tab"
                  id={`cpns-tab-${item.id}`}
                  tabIndex={selected ? 0 : -1}
                  aria-selected={selected}
                  aria-controls={`cpns-panel-${item.id}`}
                  onClick={() => setActiveId(item.id)}
                  onKeyDown={(event) => handleTabKeyDown(event, index)}
                  className={cn(
                    'st-focus min-h-11 rounded-lg px-2.5 py-1 text-xs font-black transition-colors sm:px-3',
                    selected ? 'bg-(--brand-ink) text-white' : 'text-gray-700 hover:bg-white/80',
                  )}
                >
                  {item.label}
                </button>
              )
            })}
          </div>
        </div>

        <div
          role="tabpanel"
          id={`cpns-panel-${current.id}`}
          aria-labelledby={`cpns-tab-${current.id}`}
          className="mt-4"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-black uppercase tracking-[0.14em] text-blue-700 sm:text-xs">
                Contoh tampilan evaluasi
              </p>
              <h2 className="st-heading-display mt-1.5 text-3xl md:text-4xl">Fokus berikutnya.</h2>
            </div>
            <span className="st-pill bg-(--st-blue-soft) font-mono">SKD</span>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-1.5 sm:mt-5 sm:gap-3">
            {SKD_ITEMS.map((item) => {
              const selected = item.id === current.id
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setActiveId(item.id)}
                  className={cn(
                    'st-focus min-w-0 rounded-xl border-2 p-2.5 text-left transition-all sm:rounded-2xl sm:p-3.5',
                    item.surface,
                    selected
                      ? 'border-(--st-ink) shadow-[2px_2px_0_var(--st-ink)]'
                      : 'border-(--st-ink)/15 opacity-85 hover:border-(--st-ink)/50 hover:opacity-100',
                  )}
                >
                  <div className="flex items-center justify-between gap-1">
                    <p className="text-[10px] font-black uppercase tracking-[0.08em] text-gray-700 sm:text-xs">
                      {item.label}
                    </p>
                    <span className="font-mono text-[10px] font-bold text-(--st-ink) sm:text-xs">
                      {item.value}%
                    </span>
                  </div>
                  <ProgressBar
                    value={item.value}
                    label={`Progres ${item.label}`}
                    size="sm"
                    className="mt-2 h-1.5 rounded-full border-0 bg-white/95 sm:mt-2.5 sm:h-2"
                    indicatorClassName={cn('rounded-full', item.barClass)}
                  />
                  <p className="mt-1.5 truncate text-[10px] font-black text-gray-800 sm:mt-2 sm:text-xs">
                    {item.status}
                  </p>
                </button>
              )
            })}
          </div>

          <div className="mt-4 rounded-2xl border-2 border-(--st-ink) bg-(--st-blue-soft) p-4 st-shadow-sm sm:p-5">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-(--st-ink) bg-white text-blue-700">
                <Target size={20} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-[0.12em] text-blue-700">
                  <Sparkles size={13} /> Prioritas {current.label}
                </p>
                <p className="mt-1 font-black text-(--st-ink)">{current.focusTitle}</p>
                <p className="st-muted mt-0.5 text-xs font-semibold leading-relaxed sm:text-sm">
                  {current.focusNote}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5 sm:gap-2">
                  {current.chips.map((item) => (
                    <span
                      key={item}
                      className="rounded-lg border border-(--st-ink)/25 bg-white px-2.5 py-1 text-[11px] font-black text-(--st-ink) sm:text-xs"
                    >
                      {item}
                    </span>
                  ))}
                </div>
                <TrackedLink
                  href={drillHref}
                  eventName="px_landing_cta"
                  eventProperties={{
                    program: 'cpns',
                    surface: 'landing',
                    cta: 'hero_preview_drill',
                    mode: 'latihan_fokus',
                  }}
                  className="st-focus mt-3 inline-flex min-h-10 items-center gap-2 text-sm font-black text-blue-700 hover:underline"
                >
                  Mulai dari area terlemah <ArrowRight size={16} />
                </TrackedLink>
              </div>
            </div>
          </div>

          <div className="mt-3 flex items-start gap-2 text-[11px] font-bold leading-relaxed text-gray-500 sm:text-xs">
            <ShieldCheck size={15} className="mt-0.5 shrink-0" /> Ilustrasi alur produk, bukan hasil
            peserta nyata.
          </div>
        </div>
      </div>
    </div>
  )
}
