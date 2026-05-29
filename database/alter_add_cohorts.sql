CREATE TABLE IF NOT EXISTS cohorts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  period_id INT NOT NULL,
  cohort_no INT NOT NULL,
  ojc_mode ENUM('2x20','4x10') NOT NULL DEFAULT '2x20',
  participant_target INT NOT NULL DEFAULT 40,
  created_by INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_cohort_period_no (period_id,cohort_no),
  FOREIGN KEY (period_id) REFERENCES periods(id) ON DELETE CASCADE,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
);

ALTER TABLE classes
  ADD COLUMN IF NOT EXISTS cohort_id INT NULL AFTER period_id,
  ADD INDEX idx_classes_cohort (cohort_id),
  ADD CONSTRAINT fk_classes_cohort FOREIGN KEY (cohort_id) REFERENCES cohorts(id) ON DELETE SET NULL;