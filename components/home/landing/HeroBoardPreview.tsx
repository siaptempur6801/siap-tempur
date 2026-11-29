'use client'

import { useRef, useState, type KeyboardEvent } from 'react'
import { CheckCircle2, Sparkles, Target } from 'lucide-react'
import { WashiTape } from '@/components/brand/playful'
import ProgressBar from '@/components/ui/ProgressBar'
import { cn } from '@/lib/utils'

type TrackKey = 'cpns' | 'tka'

type PreviewMeter = {
  label: string
  score: number
  status: string
  barTone: string
  priority?: boolean
}

type PreviewData = {
  id: TrackKey
  tabLabel: string
  pillLabel: string
  subtitle: string
  levels?: readonly string[]
  meters: readonly PreviewMeter[]
  nextTitle: string
  nextDescription: string
  chips: readonly string[]
}

const TRACK_KEYS: readonly TrackKey[] = ['cpns', 'tka']

const PREVIEW_TRACKS: Record<TrackKey, PreviewData> = {
  cpns: {
    id: 'cpns',
    tabLabel: 'CPNS · SKD',
    pillLabel: 'Preview · SKD',
    subtitle: 'Contoh bagaimana hasil tryout menentukan fokus latihan berikutnya.',
    meters: [
      {
        label: 'TWK',
        score: 42,
        status: 'Prioritas drill',
        barTone: 'bg-(--brand-amber)',
        priority: true,
      },
      {
        label: 'TIU',
        score: 68,
        status: 'Mulai stabil',
        barTone: 'bg-blue-600',
      },
      {
        label: 'TKP',
        score: 84,
        status: 'Pertahankan',
        barTone: 'bg-emerald-600',
      },
    ],
    nextTitle: 'Perkuat bagian yang masih lemah lewat drill terarah.',
    nextDescription:
      'Setelah drill selesai, ukur lagi lewat mini tryout atau remedial yang tersedia.',
    chips: ['Drill TWK', 'Ulang soal salah', 'Mini Tryout'],
  },
  tka: {
    id: 'tka',
    tabLabel: 'TKA · Sekolah',
    pillLabel: 'Preview · TKA',
    subtitle:
      'Pemetaan kompetensi tiap jenjang agar latihan tidak menumpuk di bagian yang sudah dikuasai.',
    levels: ['SD', 'SMP', 'SMA'],
    meters: [
      {
        label: 'Numerasi',
        score: 48,
        status: 'Prioritas drill',
        barTone: 'bg-(--brand-amber)',
        priority: true,
      },
      {
        label: 'Literasi',
        score: 74,
        status: 'Mulai stabil',
        barTone: 'bg-blue-600',
      },
      {
        label: 'Penalaran',
        score: 81,
        status: 'Pertahankan',
        barTone: 'bg-emerald-600',
      },
    ],
    nextTitle: 'Latih ulang kompetensi yang belum stabil sebelum tryout penuh.',
    nextDescription:
      'Buka pembahasan soal salah lalu tutup celahnya lewat latihan fokus per topik.',
    chips: ['Drill kompetensi', 'Pembahasan soal', 'Remedial'],
  },
}

/**
 * Showcase interaktif rapor belajar di Hero landing utama.
 * Memungkinkan pengunjung berpindah cepat antara simulasi CPNS SKD dan TKA Sekolah.
 */
export default function HeroBoardPreview() {
  const [activeTrack, setActiveTrack] = useState<TrackKey>('cpns')
  const tabRefs = useRef<Record<TrackKey, HTMLButtonElement | null>>({ cpns: null, tka: null })
  const current = PREVIEW_TRACKS[activeTrack]

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex: number | null = null
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % TRACK_KEYS.length
    else if (event.key === 'ArrowLeft')
      nextIndex = (index - 1 + TRACK_KEYS.length) % TRACK_KEYS.length
    else if (event.key === 'Home') nextIndex = 0
    else if (event.key === 'End') nextIndex = TRACK_KEYS.length - 1

    if (nextIndex === null) return
    event.preventDefault()
    const nextKey = TRACK_KEYS[nextIndex]
    setActiveTrack(nextKey)
    tabRefs.current[nextKey]?.focus()
  }

  return (
    <div className="relative">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-3 -bottom-2.5 top-2.5 hidden rounded-(--st-radius-lg) border-2 border-(--st-ink) bg-(--brand-peach-100) sm:block"
      />

      <div className="st-card-lg relative bg-white p-5 md:p-7">
        <WashiTape className="-top-3 left-1/2 -translate-x-1/2" />

        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-dashed border-(--st-ink)/15 pb-3.5">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full border border-(--st-ink) bg-(--brand-amber)" />
              <span className="h-2.5 w-2.5 rounded-full border border-(--st-ink) bg-blue-600" />
              <span className="h-2.5 w-2.5 rounded-full border border-(--st-ink) bg-emerald-500" />
            </span>
            <span className="hidden font-script text-sm font-bold text-gray-500 sm:inline">
              Klik tab untuk intip jalur lain
            </span>
          </div>

          <div
            role="tablist"
            aria-label="Pilih contoh tampilan jalur belajar"
            className="inline-flex rounded-xl border-2 border-(--st-ink) bg-(--st-paper-strong) p-1"
          >
            {TRACK_KEYS.map((trackKey, index) => {
              const selected = activeTrack === trackKey
              const track = PREVIEW_TRACKS[trackKey]
              return (
                <button
                  key={trackKey}
                  ref={(el) => {
                    tabRefs.current[trackKey] = el
                  }}
                  type="button"
                  role="tab"
                  id={`hero-preview-tab-${trackKey}`}
                  tabIndex={selected ? 0 : -1}
                  aria-selected={selected}
                  aria-controls={`hero-preview-panel-${trackKey}`}
                  onClick={() => setActiveTrack(trackKey)}
                  onKeyDown={(event) => handleTabKeyDown(event, index)}
                  className={cn(
                    'st-focus min-h-11 rounded-lg px-3 py-1.5 text-xs font-black transition-colors',
                    selected ? 'bg-(--brand-ink) text-white' : 'text-gray-700 hover:bg-white/80',
                  )}
                >
                  {track.tabLabel}
                </button>
              )
            })}
          </div>
        </div>

        <div
          role="tabpanel"
          id={`hero-preview-panel-${current.id}`}
          aria-labelledby={`hero-preview-tab-${current.id}`}
          className="mt-4"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.12em] text-blue-700">
                Contoh tampilan produk
              </p>
              <h2 className="st-heading-display mt-1.5 text-3xl sm:text-4xl">Rapor belajarmu.</h2>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {current.levels && (
                <div className="inline-flex items-center gap-1" aria-label="Jenjang TKA">
                  {current.levels.map((level) => (
                    <span
                      key={level}
                      className="rounded-md border border-(--st-ink)/30 bg-emerald-50 px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-900"
                    >
                      {level}
                    </span>
                  ))}
                </div>
              )}
              <span className="st-pill bg-(--st-yellow-soft) font-mono">{current.pillLabel}</span>
            </div>
          </div>

          <div className="mt-5 rounded-2xl border-2 border-(--st-ink)/15 bg-(--st-paper) p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-black">Peta kemampuan terakhir</p>
                <p className="st-muted mt-0.5 text-xs font-semibold">{current.subtitle}</p>
              </div>
              <CheckCircle2 size={20} className="shrink-0 text-blue-600" />
            </div>

            <div className="mt-4 space-y-2.5">
              {current.meters.map((item) => (
                <div
                  key={item.label}
                  className={cn(
                    'grid grid-cols-[4.5rem_1fr_auto] items-center gap-2.5 rounded-xl border px-3 py-2 sm:grid-cols-[5.25rem_1fr_auto] sm:gap-3',
                    item.priority
                      ? 'border-(--st-ink)/30 bg-(--st-yellow-soft)'
                      : 'border-(--st-ink)/10 bg-white',
                  )}
                >
                  <span className="truncate text-xs font-black text-(--st-ink)">{item.label}</span>
                  <ProgressBar
                    value={item.score}
                    label={`Progres ${item.label}`}
                    size="sm"
                    className="h-2.5 rounded-full border border-(--st-ink)/15 bg-white"
                    indicatorClassName={cn('rounded-full', item.barTone)}
                  />
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-(--st-ink)">
                      {item.score}%
                    </span>
                    <span
                      className={cn(
                        'hidden text-[11px] font-bold sm:inline',
                        item.priority ? 'text-amber-900' : 'text-gray-500',
                      )}
                    >
                      {item.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-3 rounded-2xl border-2 border-(--st-ink) bg-(--st-blue-soft) p-4 st-shadow-sm">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-(--st-ink) bg-white">
                <Target size={19} className="text-blue-700" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-[0.08em] text-blue-700">
                  <Sparkles size={13} /> Langkah berikutnya
                </p>
                <p className="mt-1 font-black leading-snug text-(--st-ink)">{current.nextTitle}</p>
                <p className="st-muted mt-1 text-sm font-semibold">{current.nextDescription}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {current.chips.map((chip) => (
                    <span
                      key={chip}
                      className="inline-flex items-center rounded-lg border border-(--st-ink)/25 bg-white px-2.5 py-1 text-[11px] font-black text-(--st-ink)"
                    >
                      {chip}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <p className="st-muted mt-3.5 text-center text-xs font-semibold">
            Preview bersifat ilustratif untuk menjelaskan alur produk, bukan data pengguna nyata.
          </p>
        </div>
      </div>
    </div>
  )
}
