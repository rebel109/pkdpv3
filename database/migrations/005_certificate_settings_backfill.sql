SET @has_row := (SELECT COUNT(*) FROM certificate_settings WHERE id = 1);
SET @sql := IF(@has_row = 0, 'INSERT INTO certificate_settings (id) VALUES (1)', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
