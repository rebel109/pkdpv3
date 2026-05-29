ALTER TABLE users
  ADD COLUMN IF NOT EXISTS narasumber_status ENUM('pending','verified','rejected') NOT NULL DEFAULT 'pending' AFTER payment_reject_reason,
  ADD COLUMN IF NOT EXISTS narasumber_verified_at DATETIME NULL AFTER narasumber_status,
  ADD COLUMN IF NOT EXISTS narasumber_verified_by INT NULL AFTER narasumber_verified_at,
  ADD COLUMN IF NOT EXISTS narasumber_reject_reason VARCHAR(500) NULL AFTER narasumber_verified_by,
  ADD CONSTRAINT fk_users_narasumber_verified_by FOREIGN KEY (narasumber_verified_by) REFERENCES users(id) ON DELETE SET NULL;

CREATE TABLE IF NOT EXISTS narasumber_submissions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  period_id INT NULL,
  consent_file VARCHAR(500) NOT NULL,
  status ENUM('pending','verified','rejected') NOT NULL DEFAULT 'pending',
  reviewed_by INT NULL,
  reviewed_at DATETIME NULL,
  reject_reason VARCHAR(500) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (period_id) REFERENCES periods(id) ON DELETE SET NULL,
  FOREIGN KEY (reviewed_by) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS app_settings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  setting_key VARCHAR(120) NOT NULL UNIQUE,
  setting_value TEXT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
