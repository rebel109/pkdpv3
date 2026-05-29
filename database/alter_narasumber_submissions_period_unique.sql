ALTER TABLE narasumber_submissions
  ADD UNIQUE KEY uq_narasumber_submissions_user_period (user_id, period_id);
