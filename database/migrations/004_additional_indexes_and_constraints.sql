SET @has_grades_locked_idx := (SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'grades' AND INDEX_NAME = 'idx_grades_locked');
SET @sql := IF(@has_grades_locked_idx = 0, 'CREATE INDEX idx_grades_locked ON grades(is_locked)', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @has_phase_component_idx := (SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'tasks' AND INDEX_NAME = 'idx_tasks_phase_component');
SET @sql := IF(@has_phase_component_idx = 0, 'CREATE INDEX idx_tasks_phase_component ON tasks(phase, assessment_component)', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @has_cn_material_unique := (SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'class_narasumber' AND INDEX_NAME = 'uq_cn_class_ns_material');
SET @sql := IF(@has_cn_material_unique = 0, 'ALTER TABLE class_narasumber ADD UNIQUE KEY uq_cn_class_ns_material (class_id,narasumber_id,material_id)', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
