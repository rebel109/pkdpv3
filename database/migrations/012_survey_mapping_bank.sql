ALTER TABLE survey_phase_mappings
  ADD COLUMN bank_id INT NULL AFTER narasumber_id,
  ADD INDEX idx_spm_bank (bank_id),
  ADD CONSTRAINT fk_spm_bank FOREIGN KEY (bank_id) REFERENCES survey_banks(id) ON DELETE SET NULL;

UPDATE survey_phase_mappings spm
JOIN survey_activation_mappings sam ON sam.mapping_id=spm.id
SET spm.bank_id=COALESCE(sam.bank_id,spm.bank_id)
WHERE spm.bank_id IS NULL;
