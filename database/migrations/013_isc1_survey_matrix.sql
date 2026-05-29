CREATE TABLE IF NOT EXISTS survey_isc1_matrix_rows (
  id INT AUTO_INCREMENT PRIMARY KEY,
  period_id INT NOT NULL,
  class_id INT NOT NULL,
  task_id INT NULL,
  material_title VARCHAR(255) NOT NULL,
  narasumber_id INT NOT NULL,
  bank_id INT NOT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_by INT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_isc1_matrix_unique (period_id,class_id,task_id,narasumber_id),
  KEY idx_isc1_matrix_period_class (period_id,class_id,is_active),
  KEY idx_isc1_matrix_narasumber (narasumber_id),
  KEY idx_isc1_matrix_bank (bank_id),
  CONSTRAINT fk_isc1_matrix_period FOREIGN KEY (period_id) REFERENCES periods(id) ON DELETE CASCADE,
  CONSTRAINT fk_isc1_matrix_class FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE,
  CONSTRAINT fk_isc1_matrix_task FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE SET NULL,
  CONSTRAINT fk_isc1_matrix_narasumber FOREIGN KEY (narasumber_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_isc1_matrix_bank FOREIGN KEY (bank_id) REFERENCES survey_banks(id) ON DELETE CASCADE,
  CONSTRAINT fk_isc1_matrix_created_by FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
);

ALTER TABLE survey_activation_mappings
  ADD COLUMN isc1_matrix_row_id INT NULL AFTER mapping_id,
  ADD KEY idx_sam_isc1_matrix_row (isc1_matrix_row_id),
  ADD CONSTRAINT fk_sam_isc1_matrix_row FOREIGN KEY (isc1_matrix_row_id) REFERENCES survey_isc1_matrix_rows(id) ON DELETE CASCADE;

ALTER TABLE survey_activation_response_answers
  ADD COLUMN isc1_matrix_row_id INT NULL AFTER response_id,
  ADD KEY idx_sara_isc1_matrix_row (isc1_matrix_row_id),
  ADD CONSTRAINT fk_sara_isc1_matrix_row FOREIGN KEY (isc1_matrix_row_id) REFERENCES survey_isc1_matrix_rows(id) ON DELETE CASCADE;

INSERT INTO survey_isc1_matrix_rows (period_id,class_id,task_id,material_title,narasumber_id,bank_id,is_active,created_by,created_at,updated_at)
SELECT spm.period_id,spm.class_id,spm.task_id,spm.material_title,spm.narasumber_id,spm.bank_id,spm.is_active,spm.created_by,spm.created_at,spm.updated_at
FROM survey_phase_mappings spm
WHERE spm.phase='ISC1' AND spm.bank_id IS NOT NULL
ON DUPLICATE KEY UPDATE
  material_title=VALUES(material_title),
  bank_id=VALUES(bank_id),
  is_active=VALUES(is_active),
  updated_at=VALUES(updated_at);

UPDATE survey_activation_mappings sam
JOIN survey_phase_mappings spm ON spm.id=sam.mapping_id AND spm.phase='ISC1'
JOIN survey_isc1_matrix_rows simr ON simr.period_id=spm.period_id
  AND simr.class_id=spm.class_id
  AND ((simr.task_id IS NULL AND spm.task_id IS NULL) OR simr.task_id=spm.task_id)
  AND simr.narasumber_id=spm.narasumber_id
SET sam.isc1_matrix_row_id=simr.id
WHERE sam.isc1_matrix_row_id IS NULL;
