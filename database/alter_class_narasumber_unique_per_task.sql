CREATE INDEX idx_cn_class_ns ON class_narasumber (class_id,narasumber_id);

ALTER TABLE class_narasumber
  DROP INDEX uq_cn,
  ADD UNIQUE KEY uq_cn_class_ns_material (class_id,narasumber_id,material_id);
