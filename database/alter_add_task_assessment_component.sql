-- Add assessment component for weighted kelulusan calculation
ALTER TABLE tasks
  ADD COLUMN assessment_component ENUM(
    'OJC_RPS_INSTRUMEN',
    'OJC_VIDEO_PEMBELAJARAN_PRAKTIK',
    'OJC_ARTIKEL_ILMIAH',
    'OJC_KONTEN_MODERASI',
    'ISC2_VIDEO_PRAKTIK',
    'ISC2_ARTIKEL_SUBMITTED'
  ) NULL AFTER task_type;

ALTER TABLE tasks
  ADD INDEX idx_tasks_phase_component (phase, assessment_component);

-- Backfill dari bank instrumen yang dipakai task (via snapshot source_bank_id)
-- Catatan: title bank dipetakan ke komponen kelulusan.
UPDATE tasks t
JOIN task_instrument_snapshots tis ON tis.task_id=t.id
JOIN instrument_banks ib ON ib.id=tis.source_bank_id
SET t.assessment_component = CASE
  WHEN t.phase='OJC' AND (
    LOWER(ib.title) LIKE '%rps%' OR
    LOWER(ib.title) LIKE '%instrumen%'
  ) THEN 'OJC_RPS_INSTRUMEN'
  WHEN t.phase='OJC' AND (
    LOWER(ib.title) LIKE '%video%' OR
    LOWER(ib.title) LIKE '%praktik mengajar%'
  ) THEN 'OJC_VIDEO_PEMBELAJARAN_PRAKTIK'
  WHEN t.phase='OJC' AND LOWER(ib.title) LIKE '%artikel%' THEN 'OJC_ARTIKEL_ILMIAH'
  WHEN t.phase='OJC' AND LOWER(ib.title) LIKE '%moderasi%' THEN 'OJC_KONTEN_MODERASI'
  WHEN t.phase='ISC2' AND LOWER(ib.title) LIKE '%video%' THEN 'ISC2_VIDEO_PRAKTIK'
  WHEN t.phase='ISC2' AND LOWER(ib.title) LIKE '%artikel%' THEN 'ISC2_ARTIKEL_SUBMITTED'
  ELSE t.assessment_component
END
WHERE t.phase IN ('OJC','ISC2')
  AND t.assessment_component IS NULL;

-- Flag data yang belum bisa dipetakan otomatis dari bank
SELECT t.id,t.phase,t.title,tis.source_bank_id,ib.title AS instrument_bank_title
FROM tasks t
LEFT JOIN task_instrument_snapshots tis ON tis.task_id=t.id
LEFT JOIN instrument_banks ib ON ib.id=tis.source_bank_id
WHERE t.phase IN ('OJC','ISC2')
  AND t.assessment_component IS NULL;

-- Setelah review hasil SELECT di atas, isi manual jika ada yang masih NULL.
-- Contoh:
-- UPDATE tasks SET assessment_component='OJC_KONTEN_MODERASI' WHERE id IN (...);
-- UPDATE tasks SET assessment_component='ISC2_ARTIKEL_SUBMITTED' WHERE id IN (...);
