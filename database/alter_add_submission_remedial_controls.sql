ALTER TABLE submissions
  MODIFY status ENUM('submitted','reviewed','revision','approved','remedial_open','remedial_submitted','remedial_reviewed','remedial_approved') NOT NULL DEFAULT 'submitted',
  ADD COLUMN remedial_enabled TINYINT(1) NOT NULL DEFAULT 0 AFTER status,
  ADD COLUMN remedial_opened_by INT NULL AFTER remedial_enabled,
  ADD COLUMN remedial_opened_at DATETIME NULL AFTER remedial_opened_by,
  ADD COLUMN remedial_attempt_no INT NOT NULL DEFAULT 0 AFTER remedial_opened_at,
  ADD COLUMN initial_final_score DECIMAL(6,2) NULL AFTER remedial_attempt_no,
  ADD COLUMN remedial_final_score DECIMAL(6,2) NULL AFTER initial_final_score;

CREATE TABLE IF NOT EXISTS submission_mcq_attempts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  submission_id INT NOT NULL,
  user_id INT NOT NULL,
  task_id INT NOT NULL,
  attempt_no INT NOT NULL DEFAULT 1,
  is_remedial TINYINT(1) NOT NULL DEFAULT 0,
  score DECIMAL(6,2) NOT NULL DEFAULT 0,
  correct_count INT NOT NULL DEFAULT 0,
  total_count INT NOT NULL DEFAULT 0,
  answers_json JSON NULL,
  submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (submission_id) REFERENCES submissions(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
  UNIQUE KEY uq_submission_mcq_attempt (submission_id, attempt_no)
);
