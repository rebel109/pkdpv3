ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS full_name_with_title VARCHAR(200) NULL AFTER user_id,
  ADD COLUMN IF NOT EXISTS full_name_without_title VARCHAR(200) NULL AFTER full_name_with_title;