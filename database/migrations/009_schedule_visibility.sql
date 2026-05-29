CREATE TABLE IF NOT EXISTS schedule_visibility (
  id INT AUTO_INCREMENT PRIMARY KEY,
  period_id INT NOT NULL,
  phase ENUM('OJC','ISC2') NOT NULL,
  is_visible TINYINT(1) NOT NULL DEFAULT 0,
  updated_by INT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_schedule_visibility_period_phase (period_id, phase),
  INDEX idx_schedule_visibility_visible (period_id, phase, is_visible),
  FOREIGN KEY (period_id) REFERENCES periods(id) ON DELETE CASCADE,
  FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL
);
