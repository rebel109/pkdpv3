-- Tambah tabel jadwal slot utama
CREATE TABLE IF NOT EXISTS schedule_slots (
  id INT AUTO_INCREMENT PRIMARY KEY,
  period_id INT NOT NULL,
  phase ENUM('ISC1','OJC','ISC2') NOT NULL,
  slot_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  module_title VARCHAR(200) NOT NULL,
  jp INT NULL,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (period_id) REFERENCES periods(id) ON DELETE CASCADE,
  INDEX idx_schedule_slots_period_phase_date (period_id, phase, slot_date)
);

-- Detail per kelas untuk tiap slot (narasumber bisa beda per kelas)
CREATE TABLE IF NOT EXISTS schedule_slot_classes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  schedule_slot_id INT NOT NULL,
  class_id INT NOT NULL,
  narasumber_id INT NULL,
  room_or_link VARCHAR(500) NULL,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (schedule_slot_id) REFERENCES schedule_slots(id) ON DELETE CASCADE,
  FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE,
  FOREIGN KEY (narasumber_id) REFERENCES users(id) ON DELETE SET NULL,
  UNIQUE KEY uq_slot_class (schedule_slot_id, class_id),
  INDEX idx_slot_classes_class (class_id),
  INDEX idx_slot_classes_narasumber (narasumber_id)
);