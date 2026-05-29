-- Update schema to support per-material narasumber assignment
-- Add material_id to tasks table
ALTER TABLE tasks
  ADD COLUMN material_id INT NULL AFTER class_id;

-- Add material_id to class_narasumber to support per-material assignment
ALTER TABLE class_narasumber
  ADD COLUMN material_id INT NULL AFTER class_id;

-- Add foreign keys for material_id
ALTER TABLE tasks
  ADD CONSTRAINT fk_tasks_material FOREIGN KEY (material_id) REFERENCES materials(id) ON DELETE SET NULL;

ALTER TABLE class_narasumber
  ADD CONSTRAINT fk_class_narasumber_material FOREIGN KEY (material_id) REFERENCES materials(id) ON DELETE SET NULL;

-- Add index for faster lookup
CREATE INDEX idx_tasks_material ON tasks(material_id);
CREATE INDEX idx_class_narasumber_material ON class_narasumber(material_id);