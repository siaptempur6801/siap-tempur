-- =============================================================================
-- Perbaiki penghapusan baris peserta pada `recalculate_leaderboard` ketika
-- `p_user_id IS NOT NULL` dan peserta tersebut tidak lagi memiliki attempt valid
-- (`v_ranked` kosong): sebelumnya fungsi `RETURN` sebelum mencapai blok `DELETE`.
-- =============================================================================
CREATE OR REPLACE FUNCTION public.recalculate_leaderboard (p_leaderboard_id uuid, p_user_id uuid DEFAULT NULL)
  RETURNS void
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path = ''
  AS $$
DECLARE
  c_max_duration constant integer := 2147483647;
  v_board public.leaderboards%rowtype;
  v_ranked jsonb := '[]'::jsonb;
BEGIN
  SELECT
    *
  INTO
    v_board
  FROM
    public.leaderboards
  WHERE
    id = p_leaderboard_id;

  IF NOT found THEN
    RAISE EXCEPTION 'LEADERBOARD_NOT_FOUND';
  END IF;
  WITH scoped_attempts AS (
    SELECT
      ea.id AS attempt_id,
      ea.user_id,
      coalesce(ea.total_score, 0)::numeric AS total_score,
      coalesce(ea.duration_used_seconds, c_max_duration) AS duration_seconds,
      ea.submitted_at
    FROM
      public.exam_attempts ea
      JOIN public.exams e ON e.id = ea.exam_id
      JOIN public.exam_types et ON et.id = e.exam_type_id
    WHERE
      lower(ea.status) = 'completed'
      AND et.code = 'FULL_TRYOUT'
      AND ea.assignment_id IS NULL
      AND coalesce(ea.metadata ->> 'eventId', '') = ''
        AND upper(coalesce(ea.metadata ->> 'accessContext', 'DIRECT')) = 'DIRECT'
        AND (v_board.program_id IS NULL
          OR e.program_id = v_board.program_id)
        AND (v_board.track_id IS NULL
          OR e.track_id = v_board.track_id)
        AND ea.submitted_at IS NOT NULL
        AND ea.submitted_at >= v_board.starts_at
        AND ea.submitted_at <= v_board.ends_at
        AND (p_user_id IS NULL
          OR ea.user_id = p_user_id)),
      best_attempts AS (
        SELECT DISTINCT ON (sa.user_id)
          sa.attempt_id,
          sa.user_id,
          sa.total_score,
          sa.duration_seconds,
          sa.submitted_at
        FROM
          scoped_attempts sa
        ORDER BY
          sa.user_id ASC,
          sa.total_score DESC,
          sa.duration_seconds ASC,
          sa.submitted_at ASC nulls LAST,
          sa.attempt_id ASC),
        enriched AS (
          SELECT
            ba.attempt_id,
            ba.user_id,
            ba.total_score,
            ba.duration_seconds,
            ba.submitted_at,
            coalesce((
              SELECT
                max(ats.raw_score)
              FROM public.attempt_scores ats
              JOIN public.subjects s ON s.id = ats.subject_id
            WHERE
              ats.attempt_id = ba.attempt_id
              AND s.code = 'TWK'), 0)::numeric AS score_twk,
            coalesce((
              SELECT
                max(ats.raw_score)
              FROM public.attempt_scores ats
              JOIN public.subjects s ON s.id = ats.subject_id
            WHERE
              ats.attempt_id = ba.attempt_id
              AND s.code = 'TIU'), 0)::numeric AS score_tiu,
            coalesce((
              SELECT
                max(ats.raw_score)
              FROM public.attempt_scores ats
              JOIN public.subjects s ON s.id = ats.subject_id
            WHERE
              ats.attempt_id = ba.attempt_id
              AND s.code = 'TKP'), 0)::numeric AS score_tkp
          FROM
            best_attempts ba
)
          SELECT
            coalesce(jsonb_agg(jsonb_build_object('user_id', e.user_id, 'score', e.total_score, 'duration_seconds', e.duration_seconds, 'submitted_at', e.submitted_at, 'metadata', jsonb_build_object('attemptId', e.attempt_id, 'durationSeconds', e.duration_seconds, 'submittedAt', e.submitted_at, 'scoreTWK', e.score_twk, 'scoreTIU', e.score_tiu, 'scoreTKP', e.score_tkp))), '[]'::jsonb)
          INTO
            v_ranked
          FROM
            enriched e;
  IF jsonb_array_length(v_ranked) = 0 THEN
    IF p_user_id IS NULL THEN
      RETURN;
    END IF;
    DELETE FROM public.leaderboard_entries le
    WHERE le.leaderboard_id = p_leaderboard_id
      AND le.user_id = p_user_id;
    IF NOT FOUND THEN
      RETURN;
    END IF;
  ELSE
    WITH incoming AS (
      SELECT
        (entry ->> 'user_id')::uuid AS user_id,
        (entry ->> 'score')::numeric AS score,
        (entry -> 'metadata' ->> 'durationSeconds')::integer AS duration_seconds,
        (entry -> 'metadata' ->> 'submittedAt')::timestamptz AS submitted_at,
        entry -> 'metadata' AS metadata
      FROM
        jsonb_array_elements(v_ranked) AS entry)
    INSERT INTO public.leaderboard_entries AS le (leaderboard_id, user_id, score, rank, metadata, updated_at)
    SELECT
      p_leaderboard_id,
      i.user_id,
      i.score,
      0,
      i.metadata,
      now()
    FROM
      incoming i
    ON CONFLICT (leaderboard_id,
      user_id)
      DO UPDATE SET
        score = excluded.score,
        metadata = excluded.metadata,
        updated_at = now()
      WHERE (le.score, le.metadata) IS DISTINCT FROM (excluded.score, excluded.metadata);
    IF p_user_id IS NOT NULL THEN
      DELETE FROM public.leaderboard_entries le
      WHERE le.leaderboard_id = p_leaderboard_id
        AND le.user_id = p_user_id
        AND NOT EXISTS (
          SELECT
            1
          FROM
            jsonb_array_elements(v_ranked) AS entry
          WHERE (entry ->> 'user_id')::uuid = le.user_id);
    END IF;
  END IF;
  WITH ranked AS (
    SELECT
      le.user_id,
      row_number() OVER (ORDER BY le.score DESC,
        (le.metadata ->> 'durationSeconds')::integer ASC,
      (le.metadata ->> 'submittedAt')::timestamptz ASC nulls LAST,
    le.user_id ASC)::integer AS rank_pos
FROM
  public.leaderboard_entries le
  WHERE
    le.leaderboard_id = p_leaderboard_id)
UPDATE
  public.leaderboard_entries le
SET
  rank = r.rank_pos,
  updated_at = now()
FROM
  ranked r
WHERE
  le.leaderboard_id = p_leaderboard_id
    AND le.user_id = r.user_id
    AND le.rank IS DISTINCT FROM r.rank_pos;
END;
$$;

REVOKE ALL ON FUNCTION public.recalculate_leaderboard (uuid, uuid) FROM public;

REVOKE ALL ON FUNCTION public.recalculate_leaderboard (uuid, uuid) FROM anon;

REVOKE ALL ON FUNCTION public.recalculate_leaderboard (uuid, uuid) FROM authenticated;

GRANT EXECUTE ON FUNCTION public.recalculate_leaderboard (uuid, uuid) TO service_role;
