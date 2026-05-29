CREATE TABLE IF NOT EXISTS dosen_verification_submissions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  period_id INT NULL,
  employee_status ENUM('PNS','PPPK','NON_PNS') NOT NULL,
  sk_file VARCHAR(255) NOT NULL,
  tmt_sk_dosen DATE NOT NULL,
  functional_title ENUM('ASISTEN_AHLI','LEKTOR','LEKTOR_KEPALA') NOT NULL,
  functional_title_file VARCHAR(255) NOT NULL,
  status ENUM('pending','verified','rejected') NOT NULL DEFAULT 'pending',
  reviewed_by INT NULL,
  reviewed_at DATETIME NULL,
  reject_reason VARCHAR(500) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_dvs_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_dvs_period FOREIGN KEY (period_id) REFERENCES periods(id) ON DELETE SET NULL,
  CONSTRAINT fk_dvs_reviewer FOREIGN KEY (reviewed_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_dvs_status_created (status, created_at),
  INDEX idx_dvs_user_created (user_id, created_at)
);

INSERT INTO dosen_verification_submissions (
  user_id,
  period_id,
  employee_status,
  sk_file,
  tmt_sk_dosen,
  functional_title,
  functional_title_file,
  status,
  reviewed_by,
  reviewed_at,
  reject_reason,
  created_at,
  updated_at
)
SELECT
  u.id,
  u.period_id,
  pr.employee_status,
  pr.sk_file,
  pr.tmt_sk_dosen,
  pr.functional_title,
  pr.functional_title_file,
  u.dosen_verification_status,
  u.dosen_verification_verified_by,
  u.dosen_verification_verified_at,
  u.dosen_verification_reject_reason,
  u.created_at,
  CURRENT_TIMESTAMP
FROM users u
JOIN profiles pr ON pr.user_id = u.id
LEFT JOIN dosen_verification_submissions existing ON existing.user_id = u.id
WHERE u.role = 'DOSEN'
  AND u.dosen_verification_status IN ('pending','verified','rejected')
  AND pr.employee_status IS NOT NULL
  AND pr.sk_file IS NOT NULL
  AND pr.tmt_sk_dosen IS NOT NULL
  AND pr.functional_title IS NOT NULL
  AND pr.functional_title_file IS NOT NULL
  AND existing.id IS NULL;
