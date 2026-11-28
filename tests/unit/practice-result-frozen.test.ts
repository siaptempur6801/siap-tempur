import { describe, expect, it } from 'vitest'
import { readFrozenReviewOptions } from '@/src/services/practice-result.service'
import type { Json } from '@/types/database.types'

describe('readFrozenReviewOptions', () => {
  it('membaca opsi dan kunci beku dalam format camelCase maupun snake_case', () => {
    const camelSnapshot = {
      options: [
        {
          id: 'opt-1',
          key: 'A',
          content: 'Pilihan A (lama)',
          imageUrl: 'https://cdn.example/a.png',
          isCorrect: true,
          score: 5,
          responseGroup: 'G1',
          responseGroupOrder: 1,
        },
      ],
    } as Json

    expect(readFrozenReviewOptions(camelSnapshot)).toEqual([
      {
        id: 'opt-1',
        key: 'A',
        content: 'Pilihan A (lama)',
        imageUrl: 'https://cdn.example/a.png',
        isCorrect: true,
        score: 5,
        responseGroup: 'G1',
        responseGroupOrder: 1,
      },
    ])

    const snakeSnapshot = {
      options: [
        {
          id: 'opt-2',
          option_key: 'B',
          content: 'Pilihan B (snake)',
          image_url: null,
          is_correct: false,
          score: 1,
          response_group: 'Pernyataan 1',
          response_group_order: 2,
        },
      ],
    } as Json

    expect(readFrozenReviewOptions(snakeSnapshot)).toEqual([
      {
        id: 'opt-2',
        key: 'B',
        content: 'Pilihan B (snake)',
        imageUrl: null,
        isCorrect: false,
        score: 1,
        responseGroup: 'Pernyataan 1',
        responseGroupOrder: 2,
      },
    ])
  })

  it('mengembalikan array kosong untuk snapshot legacy tanpa kunci jawaban', () => {
    const legacySnapshot = {
      options: [
        { id: 'opt-1', key: 'A', content: 'Pilihan A' },
        { id: 'opt-2', key: 'B', content: 'Pilihan B' },
      ],
    } as Json

    expect(readFrozenReviewOptions(legacySnapshot)).toEqual([])
  })
})
