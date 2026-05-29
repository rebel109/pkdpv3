-- Add timing columns for UPLOAD tasks (OJC/ISC2)
ALTER TABLE tasks
  ADD COLUMN upload_open DATETIME NULL AFTER posttest_close,
  ADD COLUMN upload_close DATETIME NULL AFTER upload_open;

-- Add index for upload timing queries
CREATE INDEX idx_tasks_upload_timing ON tasks(phase, task_type, upload_open, upload_close);
