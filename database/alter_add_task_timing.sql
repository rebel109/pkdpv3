-- Add timing columns for ISC1 pretest/posttest
ALTER TABLE tasks
  ADD COLUMN pretest_open DATETIME NULL AFTER order_no,
  ADD COLUMN pretest_close DATETIME NULL AFTER pretest_open,
  ADD COLUMN posttest_open DATETIME NULL AFTER pretest_close,
  ADD COLUMN posttest_close DATETIME NULL AFTER posttest_close;

-- Add index for date queries
CREATE INDEX idx_tasks_isc1_timing ON tasks(phase, pretest_open, pretest_close, posttest_open, posttest_close);