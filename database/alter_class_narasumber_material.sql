-- Add material_id to class_narasumber to support per-material narasumber assignment
-- NULL means narasumber covers all materials in the class
ALTER TABLE class_narasumber
  ADD COLUMN material_id INT NULL AFTER class_id;

-- Add foreign key constraint (will fail if there are existing records - drop and recreate if needed)
-- For existing records, material_id will be NULL (covers all materials)