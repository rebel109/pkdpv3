ALTER TABLE users
  ADD COLUMN IF NOT EXISTS dosen_verification_status ENUM('unverified','pending','verified','rejected') NOT NULL DEFAULT 'unverified' AFTER payment_reject_reason,
  ADD COLUMN IF NOT EXISTS dosen_verification_verified_at DATETIME NULL AFTER dosen_verification_status,
  ADD COLUMN IF NOT EXISTS dosen_verification_verified_by INT NULL AFTER dosen_verification_verified_at,
  ADD COLUMN IF NOT EXISTS dosen_verification_reject_reason VARCHAR(500) NULL AFTER dosen_verification_verified_by,
  ADD CONSTRAINT fk_users_dosen_verification_verified_by FOREIGN KEY (dosen_verification_verified_by) REFERENCES users(id) ON DELETE SET NULL;

ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS tmt_sk_dosen DATE NULL AFTER sk_file;