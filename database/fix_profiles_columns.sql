-- Add class selection columns to profiles table (safe - skips if exists)
-- Run this SQL to fix the error

-- Check and add selected_class_id if not exists
SET @sql = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
   WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'profiles' AND COLUMN_NAME = 'selected_class_id') = 0,
  'ALTER TABLE profiles ADD COLUMN selected_class_id INT NULL AFTER bio',
  'SELECT ''selected_class_id already exists'' AS msg'
));
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- Check and add class_selection_locked if not exists
SET @sql = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
   WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'profiles' AND COLUMN_NAME = 'class_selection_locked') = 0,
  'ALTER TABLE profiles ADD COLUMN class_selection_locked TINYINT(1) NOT NULL DEFAULT 0 AFTER selected_class_id',
  'SELECT ''class_selection_locked already exists'' AS msg'
));
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- Add foreign key (skip if already exists)
SET @sql = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
   WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'profiles' AND CONSTRAINT_NAME = 'fk_profiles_selected_class') = 0,
  'ALTER TABLE profiles ADD CONSTRAINT fk_profiles_selected_class FOREIGN KEY (selected_class_id) REFERENCES classes(id) ON DELETE SET NULL',
  'SELECT ''foreign key already exists'' AS msg'
));
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

-- Add index for faster lookups
SET @sql = (SELECT IF(
  (SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS
   WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'profiles' AND INDEX_NAME = 'idx_profiles_class_selection') = 0,
  'CREATE INDEX idx_profiles_class_selection ON profiles(selected_class_id, class_selection_locked)',
  'SELECT ''index already exists'' AS msg'
));
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;