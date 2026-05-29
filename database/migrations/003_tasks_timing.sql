SET @has_pretest_open := (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'tasks' AND COLUMN_NAME = 'pretest_open');
SET @sql := IF(@has_pretest_open = 0, 'ALTER TABLE tasks ADD COLUMN pretest_open DATETIME NULL AFTER order_no', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @has_pretest_close := (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'tasks' AND COLUMN_NAME = 'pretest_close');
SET @sql := IF(@has_pretest_close = 0, 'ALTER TABLE tasks ADD COLUMN pretest_close DATETIME NULL AFTER pretest_open', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @has_posttest_open := (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'tasks' AND COLUMN_NAME = 'posttest_open');
SET @sql := IF(@has_posttest_open = 0, 'ALTER TABLE tasks ADD COLUMN posttest_open DATETIME NULL AFTER pretest_close', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @has_posttest_close := (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'tasks' AND COLUMN_NAME = 'posttest_close');
SET @sql := IF(@has_posttest_close = 0, 'ALTER TABLE tasks ADD COLUMN posttest_close DATETIME NULL AFTER posttest_open', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @has_idx := (SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'tasks' AND INDEX_NAME = 'idx_tasks_isc1_timing');
SET @sql := IF(@has_idx = 0, 'CREATE INDEX idx_tasks_isc1_timing ON tasks(phase, pretest_open, pretest_close, posttest_open, posttest_close)', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @has_upload_open := (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'tasks' AND COLUMN_NAME = 'upload_open');
SET @sql := IF(@has_upload_open = 0, 'ALTER TABLE tasks ADD COLUMN upload_open DATETIME NULL AFTER posttest_close', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @has_upload_close := (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'tasks' AND COLUMN_NAME = 'upload_close');
SET @sql := IF(@has_upload_close = 0, 'ALTER TABLE tasks ADD COLUMN upload_close DATETIME NULL AFTER upload_open', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @has_upload_idx := (SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'tasks' AND INDEX_NAME = 'idx_tasks_upload_timing');
SET @sql := IF(@has_upload_idx = 0, 'CREATE INDEX idx_tasks_upload_timing ON tasks(phase, task_type, upload_open, upload_close)', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
