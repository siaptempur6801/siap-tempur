import { createAdminClient, createV2AdminClient } from '@/lib/utils/supabase/server'
import { attemptRepository } from '@/src/repositories/attempt.repository'
import type { Answer, Option, Question } from '@/components/practice/review/types'
import type { Json } from '@/types/database.types'

type JsonObject = { [key: string]: Json | undefined }

type OptionRow = {
  id: string
  question_id: string
  option_key: string
  content: string
  is_correct: boolean | null
  score: number | null
  sort_order: number
  image_url: string | null
  response_group: string | null
  response_group_order: number | null
}

type ExplanationRow = {
  question_id: string
  content: string
  version: number
}

type ScoreRow = {
  subject_id: string | null
  raw_score: number
  percentage: number | null
  passing_score: number | null
  passed: boolean | null
  correct_count: number
  wrong_count: number
  unanswered_count: number
}

export type SubjectResultView = {
  subjectId: string
  code: string
  score: number
  maxScore: number
  percentage: number | null
  passingScore: number | null
  passed: boolean | null
  correctCount: number
  wrongCount: number
  unansweredCount: number
  totalQuestions: number
}

export type UniversalReviewOption = {
  id: string
  key: string
  content: string
  imageUrl: string | null
  isCorrect: boolean
  score: number
  responseGroup: string | null
  responseGroupOrder: number | null
}

type UniversalReviewStimulus = {
  id: string
  code: string | null
  title: string | null
  content: string
  imageUrl: string | null
  sourceReference: string | null
} | null

export type UniversalReviewItem = {
  questionId: string
  position: number
  subjectCode: string
  stem: string
  responseType: string
  stimulus: UniversalReviewStimulus
  options: UniversalReviewOption[]
  selectedOptionIds: string[]
  isCorrect: boolean | null
  scoreAwarded: number
  maxScore: number
  explanation: string
}

export type PracticeResultView = {
  attemptId: string
  status: string
  totalScore: number
  percentage: number | null
  passed: boolean | null
  startedAt: string | null
  submittedAt: string | null
  durationUsedSeconds?: number | null
  practiceKind: string | null
  accessContext: string | null
  knowledgeNode: string | null
  programCode: string
  trackCode: string
  answeredCount: number
  subjectResults: SubjectResultView[]
  answers: Answer[]
  reviewItems: UniversalReviewItem[]
}

function readSnapshotString(source: Record<string, unknown>, ...keys: string[]) {
  for (const key of keys) {
    const value = source[key]
    if (typeof value === 'string') return value
  }
  return null
}

function readSnapshotNumber(source: Record<string, unknown>, ...keys: string[]) {
  for (const key of keys) {
    const value = source[key]
    if (typeof value === 'number' && Number.isFinite(value)) return value
  }
  return null
}

export function readFrozenReviewOptions(snapshotValue: Json): UniversalReviewOption[] {
  const snapshot = asObject(snapshotValue)
  const raw = snapshot?.options
  if (!Array.isArray(raw) || raw.length === 0) return []

  const parsed: UniversalReviewOption[] = []
  for (const value of raw) {
    if (!value || Array.isArray(value) || typeof value !== 'object') return []
    const option = value as Record<string, unknown>
    const id = readSnapshotString(option, 'id')
    const content = readSnapshotString(option, 'content')
    if (!id || content === null) return []
    const hasCorrectKey = 'isCorrect' in option || 'is_correct' in option
    if (!hasCorrectKey) return []
    const isCorrect = 'isCorrect' in option ? option.isCorrect === true : option.is_correct === true
    parsed.push({
      id,
      key: readSnapshotString(option, 'key', 'option_key') ?? '',
      content,
      imageUrl: readSnapshotString(option, 'imageUrl', 'image_url'),
      isCorrect,
      score: readSnapshotNumber(option, 'score') ?? 0,
      responseGroup: readSnapshotString(option, 'responseGroup', 'response_group'),
      responseGroupOrder: readSnapshotNumber(option, 'responseGroupOrder', 'response_group_order'),
    })
  }
  return parsed
}

function asObject(value: Json | undefined): JsonObject | null {
  if (!value || Array.isArray(value) || typeof value !== 'object') return null
  return value as JsonObject
}

function readString(object: JsonObject | null, key: string) {
  const value = object?.[key]
  return typeof value === 'string' ? value : null
}

function readStimulus(snapshot: JsonObject | null): UniversalReviewStimulus {
  const stimulus = asObject(snapshot?.stimulus)
  const id = readString(stimulus, 'id')
  const content = readString(stimulus, 'content')
  if (!id || content === null) return null
  return {
    id,
    code: readString(stimulus, 'code'),
    title: readString(stimulus, 'title'),
    content,
    imageUrl: readString(stimulus, 'imageUrl'),
    sourceReference: readString(stimulus, 'sourceReference'),
  }
}

class PracticeResultService {
  async getResult(userId: string, attemptId: string): Promise<PracticeResultView | null> {
    const bundle = await attemptRepository.getAttemptBundle(userId, attemptId)
    if (!bundle) return null

    // Defense-in-depth: hasil (termasuk kunci jawaban & pembahasan) hanya untuk
    // attempt yang sudah dikumpulkan. Halaman pemanggil sudah memeriksa status,
    // tetapi service ini tidak boleh bergantung pada pemanggil saja.
    if (bundle.attempt.status !== 'completed') return null

    const admin = await createV2AdminClient()
    const extensionAdmin = await createAdminClient()
    const questionIds = bundle.questions.map((question) => question.question_id)
    const frozenOptionsByAttemptQuestion = new Map(
      bundle.questions.map((question) => [
        question.id,
        readFrozenReviewOptions(question.question_snapshot),
      ]),
    )
    const fallbackQuestionIds = Array.from(
      new Set(
        bundle.questions
          .filter(
            (question) => (frozenOptionsByAttemptQuestion.get(question.id)?.length ?? 0) === 0,
          )
          .map((question) => question.question_id),
      ),
    )
    const subjectIds = Array.from(
      new Set(
        bundle.questions.flatMap((question) => {
          const subjectId = readString(asObject(question.question_snapshot), 'subjectId')
          return subjectId ? [subjectId] : []
        }),
      ),
    )

    const [optionResponse, explanationResponse, scoreResponse, subjectResponse, answerOptionRows] =
      await Promise.all([
        fallbackQuestionIds.length > 0
          ? extensionAdmin
              .from('question_options')
              .select(
                'id, question_id, option_key, content, is_correct, score, sort_order, image_url, response_group, response_group_order',
              )
              .in('question_id', fallbackQuestionIds)
              .order('sort_order', { ascending: true })
          : Promise.resolve({ data: [], error: null }),
        questionIds.length > 0
          ? admin
              .from('question_explanations')
              .select('question_id, content, version')
              .in('question_id', questionIds)
              .order('version', { ascending: false })
          : Promise.resolve({ data: [], error: null }),
        admin
          .from('attempt_scores')
          .select(
            'subject_id, raw_score, percentage, passing_score, passed, correct_count, wrong_count, unanswered_count',
          )
          .eq('attempt_id', attemptId),
        subjectIds.length > 0
          ? admin.from('subjects').select('id, code').in('id', subjectIds)
          : Promise.resolve({ data: [], error: null }),
        attemptRepository.getAnswerOptionSelections(bundle.answers.map((answer) => answer.id)),
      ])

    if (optionResponse.error) throw optionResponse.error
    if (explanationResponse.error) throw explanationResponse.error
    if (scoreResponse.error) throw scoreResponse.error
    if (subjectResponse.error) throw subjectResponse.error

    const options = (optionResponse.data ?? []) as OptionRow[]
    const explanations = (explanationResponse.data ?? []) as ExplanationRow[]
    const scores = (scoreResponse.data ?? []) as ScoreRow[]
    const subjectCodes = new Map(
      ((subjectResponse.data ?? []) as Array<{ id: string; code: string }>).map((row) => [
        row.id,
        row.code,
      ]),
    )

    const optionsByQuestion = new Map<string, OptionRow[]>()
    for (const option of options) {
      const rows = optionsByQuestion.get(option.question_id) ?? []
      rows.push(option)
      optionsByQuestion.set(option.question_id, rows)
    }

    const explanationByQuestion = new Map<string, string>()
    for (const explanation of explanations) {
      if (!explanationByQuestion.has(explanation.question_id)) {
        explanationByQuestion.set(explanation.question_id, explanation.content)
      }
    }

    const selectedOptionsByAnswer = new Map<string, string[]>()
    for (const row of answerOptionRows) {
      const ids = selectedOptionsByAnswer.get(row.attempt_answer_id) ?? []
      ids.push(row.option_id)
      selectedOptionsByAnswer.set(row.attempt_answer_id, ids)
    }

    const answerByAttemptQuestion = new Map(
      bundle.answers.map((answer) => [answer.attempt_question_id, answer]),
    )
    const maxScoreBySubject = new Map<string, number>()
    const questionCountBySubject = new Map<string, number>()
    const metadata = asObject(bundle.attempt.metadata)
    const knowledgeNode = readString(metadata, 'knowledgeNode')
    const programCode = readString(metadata, 'programCode') ?? 'CPNS'
    const trackCode = readString(metadata, 'trackCode') ?? 'SKD'

    const reviewItems: UniversalReviewItem[] = bundle.questions.map((attemptQuestion) => {
      const snapshot = asObject(attemptQuestion.question_snapshot)
      const subjectId = readString(snapshot, 'subjectId') ?? ''
      const subjectCode =
        subjectCodes.get(subjectId) ?? readString(metadata, 'subjectCode') ?? programCode
      const frozenOptions = frozenOptionsByAttemptQuestion.get(attemptQuestion.id) ?? []
      const rawOptions =
        frozenOptions.length > 0 ? [] : (optionsByQuestion.get(attemptQuestion.question_id) ?? [])
      const answer = answerByAttemptQuestion.get(attemptQuestion.id)
      const selectedOptionIds = answer
        ? answer.selected_option_id
          ? [answer.selected_option_id]
          : (selectedOptionsByAnswer.get(answer.id) ?? [])
        : []

      if (subjectId) {
        maxScoreBySubject.set(
          subjectId,
          (maxScoreBySubject.get(subjectId) ?? 0) + attemptQuestion.max_score,
        )
        questionCountBySubject.set(subjectId, (questionCountBySubject.get(subjectId) ?? 0) + 1)
      }

      return {
        questionId: attemptQuestion.question_id,
        position: attemptQuestion.position,
        subjectCode,
        stem: readString(snapshot, 'stem') ?? '',
        responseType: readString(snapshot, 'questionType') ?? 'single_choice',
        stimulus: readStimulus(snapshot),
        options:
          frozenOptions.length > 0
            ? frozenOptions
            : rawOptions.map((option) => ({
                id: option.id,
                key: option.option_key,
                content: option.content,
                imageUrl: option.image_url,
                isCorrect: option.is_correct === true,
                score: option.score ?? 0,
                responseGroup: option.response_group,
                responseGroupOrder: option.response_group_order,
              })),
        selectedOptionIds,
        isCorrect: answer?.is_correct ?? null,
        scoreAwarded: answer?.score_awarded ?? 0,
        maxScore: attemptQuestion.max_score,
        explanation: explanationByQuestion.get(attemptQuestion.question_id) ?? '',
      }
    })

    const reviewByQuestion = new Map(reviewItems.map((item) => [item.questionId, item]))
    const reviewAnswers: Answer[] = bundle.questions.map((attemptQuestion) => {
      const item = reviewByQuestion.get(attemptQuestion.question_id)!
      const mappedOptions: Option[] = item.options.map((option) => ({
        id: option.id,
        content: option.content,
        image_url: option.imageUrl,
        is_correct: option.isCorrect,
        score_value: option.score || (option.isCorrect ? attemptQuestion.max_score : 0),
      }))
      const question: Question = {
        id: attemptQuestion.question_id,
        content: item.stem,
        image_url: null,
        explanation: item.explanation,
        type: item.subjectCode,
        category: knowledgeNode ?? '',
        options: mappedOptions,
      }
      const firstSelectedId = item.selectedOptionIds[0] ?? ''
      const selectedOption = firstSelectedId
        ? (mappedOptions.find((option) => option.id === firstSelectedId) ?? null)
        : null
      const answer = answerByAttemptQuestion.get(attemptQuestion.id)

      return {
        id: answer?.id ?? `unanswered-${attemptQuestion.id}`,
        question_id: attemptQuestion.question_id,
        option_id: firstSelectedId,
        questions: question,
        selected_option: selectedOption,
      }
    })

    const subjectResults: SubjectResultView[] = scores.flatMap((score) => {
      if (!score.subject_id) return []
      const code = subjectCodes.get(score.subject_id) ?? programCode
      return [
        {
          subjectId: score.subject_id,
          code,
          score: score.raw_score,
          maxScore: maxScoreBySubject.get(score.subject_id) ?? 0,
          percentage: score.percentage,
          passingScore: score.passing_score,
          passed: score.passed,
          correctCount: score.correct_count,
          wrongCount: score.wrong_count,
          unansweredCount: score.unanswered_count,
          totalQuestions: questionCountBySubject.get(score.subject_id) ?? 0,
        },
      ]
    })

    return {
      attemptId,
      status: bundle.attempt.status,
      totalScore: bundle.attempt.total_score ?? 0,
      percentage: bundle.attempt.percentage,
      passed: bundle.attempt.passed,
      startedAt: bundle.attempt.started_at,
      submittedAt: bundle.attempt.submitted_at,
      durationUsedSeconds: bundle.attempt.duration_used_seconds ?? null,
      practiceKind: readString(metadata, 'practiceKind'),
      accessContext: readString(metadata, 'accessContext'),
      knowledgeNode,
      programCode,
      trackCode,
      answeredCount: reviewItems.filter((item) => item.selectedOptionIds.length > 0).length,
      subjectResults,
      answers: reviewAnswers,
      reviewItems,
    }
  }
}

export const practiceResultService = new PracticeResultService()
