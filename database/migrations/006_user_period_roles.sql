CREATE TABLE IF NOT EXISTS user_period_roles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  period_id INT NOT NULL,
  role ENUM('DOSEN','NARASUMBER') NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'pending',
  source_type ENUM('registration','narasumber_submission','admin_assignment') NOT NULL DEFAULT 'registration',
  source_id INT DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_user_period_role (user_id,period_id,role),
  KEY idx_upr_period_role (period_id,role),
  CONSTRAINT fk_upr_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_upr_period FOREIGN KEY (period_id) REFERENCES periods(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO user_period_roles (user_id,period_id,role,status,source_type)
SELECT id,period_id,role,
       CASE
         WHEN role='DOSEN' THEN COALESCE(NULLIF(dosen_verification_status,''),'unverified')
         WHEN role='NARASUMBER' THEN COALESCE(NULLIF(narasumber_status,''),'pending')
         ELSE 'active'
       END,
       'registration'
FROM users
WHERE role IN ('DOSEN','NARASUMBER') AND period_id IS NOT NULL
ON DUPLICATE KEY UPDATE
  status=VALUES(status),
  source_type=VALUES(source_type);

INSERT INTO user_period_roles (user_id,period_id,role,status,source_type,source_id,created_at)
SELECT user_id,period_id,'NARASUMBER',status,'narasumber_submission',id,created_at
FROM narasumber_submissions
WHERE period_id IS NOT NULL
ON DUPLICATE KEY UPDATE
  status=VALUES(status),
  source_type=VALUES(source_type),
  source_id=VALUES(source_id);
