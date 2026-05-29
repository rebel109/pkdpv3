SET @has_selected_class_id := (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'profiles' AND COLUMN_NAME = 'selected_class_id');
SET @sql := IF(@has_selected_class_id = 0, 'ALTER TABLE profiles ADD COLUMN selected_class_id INT NULL AFTER bio', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @has_class_selection_locked := (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'profiles' AND COLUMN_NAME = 'class_selection_locked');
SET @sql := IF(@has_class_selection_locked = 0, 'ALTER TABLE profiles ADD COLUMN class_selection_locked TINYINT(1) NOT NULL DEFAULT 0 AFTER selected_class_id', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @has_fk := (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'profiles' AND CONSTRAINT_NAME = 'fk_profiles_selected_class');
SET @sql := IF(@has_fk = 0, 'ALTER TABLE profiles ADD CONSTRAINT fk_profiles_selected_class FOREIGN KEY (selected_class_id) REFERENCES classes(id) ON DELETE SET NULL', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @has_idx := (SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'profiles' AND INDEX_NAME = 'idx_profiles_class_selection');
SET @sql := IF(@has_idx = 0, 'CREATE INDEX idx_profiles_class_selection ON profiles(selected_class_id, class_selection_locked)', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
