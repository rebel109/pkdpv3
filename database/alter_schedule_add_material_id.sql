ALTER TABLE schedule_slots
  ADD COLUMN material_id INT NULL AFTER period_id,
  ADD CONSTRAINT fk_schedule_slots_material FOREIGN KEY (material_id) REFERENCES materials(id) ON DELETE SET NULL,
  ADD INDEX idx_schedule_slots_material (material_id);