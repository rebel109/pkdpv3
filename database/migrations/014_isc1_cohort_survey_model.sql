CREATE TABLE IF NOT EXISTS survey_isc1_materials (
  id INT AUTO_INCREMENT PRIMARY KEY,
  period_id INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_by INT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_survey_isc1_materials_period_name (period_id,name),
  KEY idx_survey_isc1_materials_period (period_id,is_active),
  CONSTRAINT fk_survey_isc1_materials_period FOREIGN KEY (period_id) REFERENCES periods(id) ON DELETE CASCADE,
  CONSTRAINT fk_survey_isc1_materials_created_by FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS survey_isc1_narasumbers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  period_id INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_by INT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_survey_isc1_narasumbers_period_name (period_id,name),
  KEY idx_survey_isc1_narasumbers_period (period_id,is_active),
  CONSTRAINT fk_survey_isc1_narasumbers_period FOREIGN KEY (period_id) REFERENCES periods(id) ON DELETE CASCADE,
  CONSTRAINT fk_survey_isc1_narasumbers_created_by FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS survey_isc1_assignments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  period_id INT NOT NULL,
  cohort_id INT NOT NULL,
  material_id INT NOT NULL,
  narasumber_id INT NOT NULL,
  bank_id INT NOT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_by INT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_survey_isc1_assignments (period_id,cohort_id,material_id,narasumber_id),
  KEY idx_survey_isc1_assignments_period (period_id,cohort_id,is_active),
  KEY idx_survey_isc1_assignments_bank (bank_id),
  CONSTRAINT fk_survey_isc1_assignments_period FOREIGN KEY (period_id) REFERENCES periods(id) ON DELETE CASCADE,
  CONSTRAINT fk_survey_isc1_assignments_cohort FOREIGN KEY (cohort_id) REFERENCES cohorts(id) ON DELETE CASCADE,
  CONSTRAINT fk_survey_isc1_assignments_material FOREIGN KEY (material_id) REFERENCES survey_isc1_materials(id) ON DELETE CASCADE,
  CONSTRAINT fk_survey_isc1_assignments_narasumber FOREIGN KEY (narasumber_id) REFERENCES survey_isc1_narasumbers(id) ON DELETE CASCADE,
  CONSTRAINT fk_survey_isc1_assignments_bank FOREIGN KEY (bank_id) REFERENCES survey_banks(id) ON DELETE CASCADE,
  CONSTRAINT fk_survey_isc1_assignments_created_by FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
);

ALTER TABLE survey_activation_mappings
  ADD COLUMN isc1_assignment_id INT NULL AFTER isc1_matrix_row_id,
  ADD KEY idx_sam_isc1_assignment (isc1_assignment_id),
  ADD CONSTRAINT fk_sam_isc1_assignment FOREIGN KEY (isc1_assignment_id) REFERENCES survey_isc1_assignments(id) ON DELETE CASCADE;

ALTER TABLE survey_activation_response_answers
  ADD COLUMN isc1_assignment_id INT NULL AFTER isc1_matrix_row_id,
  ADD KEY idx_sara_isc1_assignment (isc1_assignment_id),
  ADD CONSTRAINT fk_sara_isc1_assignment FOREIGN KEY (isc1_assignment_id) REFERENCES survey_isc1_assignments(id) ON DELETE CASCADE;
