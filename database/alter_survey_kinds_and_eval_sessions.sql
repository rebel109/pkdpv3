ALTER TABLE survey_instances
  ADD COLUMN IF NOT EXISTS survey_kind ENUM('GENERAL','EVAL_NARASUMBER') NOT NULL DEFAULT 'GENERAL' AFTER target_role;

CREATE TABLE IF NOT EXISTS survey_eval_sessions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  survey_instance_id INT NOT NULL,
  period_id INT NOT NULL,
  class_id INT NOT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_by INT NOT NULL,
  material_titles_json JSON NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (survey_instance_id) REFERENCES survey_instances(id) ON DELETE CASCADE,
  FOREIGN KEY (period_id) REFERENCES periods(id) ON DELETE CASCADE,
  FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE CASCADE,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
);

ALTER TABLE survey_eval_sessions
  ADD COLUMN IF NOT EXISTS material_titles_json JSON NULL AFTER created_by;

CREATE TABLE IF NOT EXISTS survey_eval_session_tasks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  session_id INT NOT NULL,
  task_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_eval_session_task(session_id,task_id),
  FOREIGN KEY (session_id) REFERENCES survey_eval_sessions(id) ON DELETE CASCADE,
  FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS survey_eval_session_narasumbers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  session_id INT NOT NULL,
  narasumber_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_eval_session_ns(session_id,narasumber_id),
  FOREIGN KEY (session_id) REFERENCES survey_eval_sessions(id) ON DELETE CASCADE,
  FOREIGN KEY (narasumber_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS survey_eval_responses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  session_id INT NOT NULL,
  user_id INT NOT NULL,
  submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_eval_response(session_id,user_id),
  FOREIGN KEY (session_id) REFERENCES survey_eval_sessions(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS survey_eval_answer_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  response_id INT NOT NULL,
  narasumber_id INT NOT NULL,
  question_id INT NOT NULL,
  answer_text TEXT,
  answer_choice ENUM('a','b','c','d') NULL,
  answer_scale TINYINT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_eval_answer(response_id,narasumber_id,question_id),
  FOREIGN KEY (response_id) REFERENCES survey_eval_responses(id) ON DELETE CASCADE,
  FOREIGN KEY (narasumber_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (question_id) REFERENCES survey_instance_questions(id) ON DELETE CASCADE
);