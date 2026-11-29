'use client'

import { useRef, useState, type KeyboardEvent } from 'react'
import { GraduationCap, ShieldCheck, Sparkles, Target } from 'lucide-react'
import { WashiTape } from '@/components/brand/playful'
import ProgressBar from '@/components/ui/ProgressBar'
import { cn } from '@/lib/utils'

type LevelKey = 'sd' | 'smp' | 'sma'

type LevelMeter = {
  label: string
  score: number
  status: string
  barTone: string
  priority?: boolean
}

type LevelPreview = {
  id: LevelKey
  tabLabel: string
  pillLabel: string
  subtitle: string
  meters: readonly LevelMeter[]
  nextTitle: string
  nextNote: string
  chips: readonly string[]
}

const LEVEL_KEYS: readonly LevelKey[] = ['sd', 'smp', 'sma']

const LEVEL_PREVIEWS: Record<LevelKey, LevelPreview> = {
  sd: {
    id: 'sd',
    tabLabel: 'SD',
    pillLabel: 'Preview · SD',
    subtitle: 'Pemetaan fondasi numerasi & literasi agar belajar terasa ringan dan bertahap.',
    meters: [
      {
        label: 'Numerasi',
        score: 52,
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
        label: 'Bacaan',
        score: 81,
        status: 'Pertahankan',
        barTone: 'bg-emerald-600',
      },
    ],
    nextTitle: 'Perkuat numerasi dasar lewat latihan singkat bertahap.',
    nextNote:
      'Cukup satu sesi pendek sepulang sekolah untuk menutup bagian yang masih sering keliru.',
    chips: ['Drill Numerasi', 'Pembahasan', 'Mini Tryout'],
  },
  smp: {
    id: 'smp',
    tabLabel: 'SMP',
    pillLabel: 'Preview · SMP',
    subtitle: 'Contoh bagaimana hasil tryout menunjukkan materi yang perlu diperkuat dulu.',
    meters: [
      {
        label: 'Matematika',
        score: 48,
        status: 'Prioritas drill',
        barTone: 'bg-(--brand-amber)',
        priority: true,
      },
      {
        label: 'B. Indo',
        score: 76,
        status: 'Mulai stabil',
        barTone: 'bg-blue-600',
      },
      {
        label: 'Penalaran',
        score: 82,
        status: 'Pertahankan',
        barTone: 'bg-emerald-600',
      },
    ],
    nextTitle: 'Fokus ke topik Matematika yang belum stabil sebelum tryout penuh.',
    nextNote: 'Buka pembahasan soal salah lalu ulangi lewat mode remedial yang tersedia.',
    chips: ['Drill Matematika', 'Soal salah', 'Remedial'],
  },
  sma: {
    id: 'sma',
    tabLabel: 'SMA',
    pillLabel: 'Preview · SMA',
    subtitle: 'Simulasi evaluasi untuk melihat kesiapan kompetensi lintas mata pelajaran.',
    meters: [
      {
        label: 'Kuantitatif',
        score: 50,
        status: 'Prioritas drill',
        barTone: 'bg-(--brand-amber)',
        priority: true,
      },
      {
        label: 'Literasi Teks',
        score: 73,
        status: 'Mulai stabil',
        barTone: 'bg-blue-600',
      },
      {
        label: 'Analisis',
        score: 80,
        status: 'Pertahankan',
        barTone: 'bg-emerald-600',
      },
    ],
    nextTitle: 'Tutup celah mapel prioritas lewat drill dan evaluasi pembahasan.',
    nextNote: 'Setelah kompetensi inti naik, ukur ulang kesiapanmu melalui Full Tryout.',
    chips: ['Drill per mapel', 'Mini Tryout', 'Full Tryout'],
  },
}

/**
 * Preview interaktif alur belajar TKA di Hero `/tka`.
 * Catatan: hanya memakai label singkat `SD` / `SMP` / `SMA` agar string persis
 * `TKA SD` / `TKA SMP` / `TKA SMA` tetap unik di kartu jenjang.
 */
export default function TkaHeroPreview() {
  const [activeLevel, setActiveLevel] = useState<LevelKey>('smp')
  const tabRefs = useRef<Record<LevelKey, HTMLButtonElement | null>>({
    sd: null,
    smp: null,
    sma: null,
  })
  const current = LEVEL_PREVIEWS[activeLevel]

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex: number | null = null
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % LEVEL_KEYS.length
    else if (event.key === 'ArrowLeft')
      nextIndex = (index - 1 + LEVEL_KEYS.length) % LEVEL_KEYS.length
    else if (event.key === 'Home') nextIndex = 0
    else if (event.key === 'End') nextIndex = LEVEL_KEYS.length - 1

    if (nextIndex === null) return
    event.preventDefault()
    const nextKey = LEVEL_KEYS[nextIndex]
    setActiveLevel(nextKey)
    tabRefs.current[nextKey]?.focus()
  }

  return (
    <div className="relative">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-3 -bottom-2.5 top-2.5 hidden rounded-(--st-radius-lg) border-2 border-(--st-ink) bg-(--st-green-soft) sm:block"
      />

      <div className="st-card-lg relative bg-white p-5 md:p-7">
        <WashiTape tone="amber" className="-top-3 left-1/2 -translate-x-1/2" />

        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-dashed border-(--st-ink)/15 pb-3.5">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full border border-(--st-ink) bg-(--brand-amber)" />
              <span className="h-2.5 w-2.5 rounded-full border border-(--st-ink) bg-blue-600" />
              <span className="h-2.5 w-2.5 rounded-full border border-(--st-ink) bg-emerald-500" />
            </span>
            <span className="hidden font-script text-sm font-bold text-gray-500 sm:inline">
              Pilih jenjang untuk intip alur
            </span>
          </div>

          <div
            role="tablist"
            aria-label="Pilih jenjang pratinjau belajar"
            className="inline-flex rounded-xl border-2 border-(--st-ink) bg-(--st-paper-strong) p-1"
          >
            {LEVEL_KEYS.map((levelKey, index) => {
              const selected = activeLevel === levelKey
              const level = LEVEL_PREVIEWS[levelKey]
              return (
                <button
                  key={levelKey}
                  ref={(el) => {
                    tabRefs.current[levelKey] = el
                  }}
                  type="button"
                  role="tab"
                  id={`tka-tab-${levelKey}`}
                  tabIndex={selected ? 0 : -1}
                  aria-selected={selected}
                  aria-controls={`tka-panel-${levelKey}`}
                  onClick={() => setActiveLevel(levelKey)}
                  onKeyDown={(event) => handleTabKeyDown(event, index)}
                  className={cn(
                    'st-focus min-h-11 rounded-lg px-3 py-1 text-xs font-black transition-colors',
                    selected ? 'bg-(--brand-ink) text-white' : 'text-gray-700 hover:bg-white/80',
                  )}
                >
                  {level.tabLabel}
                </button>
              )
            })}
          </div>
        </div>

        <div
          role="tabpanel"
          id={`tka-panel-${current.id}`}
          aria-labelledby={`tka-tab-${current.id}`}
          className="mt-4"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-[0.12em] text-emerald-700">
                <GraduationCap size={14} /> Siklus belajar SiapTempur
              </p>
              <h2 className="st-heading-display mt-1.5 text-3xl sm:text-4xl">
                Ukur, pahami, lalu perbaiki.
              </h2>
            </div>
            <span className="st-pill bg-(--st-green-soft) font-mono text-emerald-900">
              {current.pillLabel}
            </span>
          </div>

          <div className="mt-5 rounded-2xl border-2 border-(--st-ink)/15 bg-(--st-paper) p-4">
            <p className="text-xs font-semibold text-gray-600">{current.subtitle}</p>
            <div className="mt-3.5 space-y-2.5">
              {current.meters.map((item) => (
                <div
                  key={item.label}
                  className={cn(
                    'grid grid-cols-[5.25rem_1fr_auto] items-center gap-2.5 rounded-xl border px-3 py-2 sm:gap-3',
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
                  <Sparkles size={13} /> Fokus berikutnya
                </p>
                <p className="mt-1 font-black leading-snug text-(--st-ink)">{current.nextTitle}</p>
                <p className="st-muted mt-1 text-sm font-semibold">{current.nextNote}</p>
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

          <div className="mt-3 flex items-start gap-2 text-[11px] font-bold leading-relaxed text-gray-500 sm:text-xs">
            <ShieldCheck size={15} className="mt-0.5 shrink-0" /> Preview bersifat ilustratif untuk
            menjelaskan alur belajar, bukan data siswa nyata.
          </div>
        </div>
      </div>
    </div>
  )
}
