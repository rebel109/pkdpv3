-- Add class selection columns to profiles table
-- Purpose: Allow DOSEN to select a class and lock their selection

ALTER TABLE profiles ADD COLUMN selected_class_id INT NULL AFTER bio;
ALTER TABLE profiles ADD COLUMN class_selection_locked TINYINT(1) NOT NULL DEFAULT 0 AFTER selected_class_id;

-- Add foreign key constraint
ALTER TABLE profiles ADD CONSTRAINT fk_selected_class FOREIGN KEY (selected_class_id) REFERENCES classes(id) ON DELETE SET NULL;

-- Add index for faster lookups
CREATE INDEX idx_profiles_class_selection ON profiles(selected_class_id, class_selection_locked);
