-- Add is_locked column to grades table
-- Purpose: Lock nilai narasumber after submission is approved to prevent further edits
ALTER TABLE grades ADD COLUMN is_locked TINYINT(1) NOT NULL DEFAULT 0 AFTER updated_at;

-- Add index for faster lookups
CREATE INDEX idx_grades_locked ON grades(is_locked);
