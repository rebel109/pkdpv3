ALTER TABLE users
  ADD COLUMN IF NOT EXISTS payment_status ENUM('unpaid','pending','verified','rejected') NOT NULL DEFAULT 'unpaid' AFTER status,
  ADD COLUMN IF NOT EXISTS payment_verified_at DATETIME NULL AFTER payment_status,
  ADD COLUMN IF NOT EXISTS payment_verified_by INT NULL AFTER payment_verified_at,
  ADD COLUMN IF NOT EXISTS payment_reject_reason VARCHAR(500) NULL AFTER payment_verified_by,
  ADD CONSTRAINT fk_users_payment_verified_by FOREIGN KEY (payment_verified_by) REFERENCES users(id) ON DELETE SET NULL;

CREATE TABLE IF NOT EXISTS payment_submissions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  period_id INT NULL,
  amount DECIMAL(12,2) NULL,
  proof_file VARCHAR(500) NOT NULL,
  note TEXT NULL,
  status ENUM('pending','verified','rejected') NOT NULL DEFAULT 'pending',
  reviewed_by INT NULL,
  reviewed_at DATETIME NULL,
  reject_reason VARCHAR(500) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (period_id) REFERENCES periods(id) ON DELETE SET NULL,
  FOREIGN KEY (reviewed_by) REFERENCES users(id) ON DELETE SET NULL
);