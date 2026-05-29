CREATE TABLE IF NOT EXISTS question_banks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  period_id INT NULL,
  phase ENUM('ISC1') NOT NULL DEFAULT 'ISC1',
  title VARCHAR(200) NOT NULL,
  description TEXT,
  status ENUM('draft','published') NOT NULL DEFAULT 'draft',
  created_by INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (period_id) REFERENCES periods(id) ON DELETE SET NULL,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS question_bank_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  bank_id INT NOT NULL,
  order_no INT NOT NULL DEFAULT 1,
  question_text TEXT NOT NULL,
  image_url VARCHAR(1000),
  option_a VARCHAR(1000) NOT NULL,
  option_b VARCHAR(1000) NOT NULL,
  option_c VARCHAR(1000) NOT NULL,
  option_d VARCHAR(1000) NOT NULL,
  correct_answer ENUM('a','b','c','d') NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (bank_id) REFERENCES question_banks(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS instrument_banks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  period_id INT NULL,
  phase ENUM('OJC','ISC2') NOT NULL,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  max_score DECIMAL(6,2) NOT NULL DEFAULT 90,
  status ENUM('draft','published') NOT NULL DEFAULT 'draft',
  created_by INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (period_id) REFERENCES periods(id) ON DELETE SET NULL,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS instrument_bank_aspects (
  id INT AUTO_INCREMENT PRIMARY KEY,
  bank_id INT NOT NULL,
  order_no INT NOT NULL DEFAULT 1,
  aspect_name TEXT NOT NULL,
  score_3 VARCHAR(500) DEFAULT 'Baik',
  score_2 VARCHAR(500) DEFAULT 'Cukup',
  score_1 VARCHAR(500) DEFAULT 'Kurang',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (bank_id) REFERENCES instrument_banks(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS survey_banks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  period_id INT NULL,
  target_role ENUM('DOSEN','NARASUMBER') NOT NULL,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  status ENUM('draft','published') NOT NULL DEFAULT 'draft',
  created_by INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (period_id) REFERENCES periods(id) ON DELETE SET NULL,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS survey_bank_questions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  bank_id INT NOT NULL,
  order_no INT NOT NULL DEFAULT 1,
  question_text TEXT NOT NULL,
  question_type ENUM('single_choice','text','scale_1_3') NOT NULL DEFAULT 'single_choice',
  option_a VARCHAR(500),
  option_b VARCHAR(500),
  option_c VARCHAR(500),
  option_d VARCHAR(500),
  required TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (bank_id) REFERENCES survey_banks(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS task_question_snapshots (
  id INT AUTO_INCREMENT PRIMARY KEY,
  task_id INT NOT NULL,
  source_type ENUM('legacy','bank_snapshot') NOT NULL DEFAULT 'bank_snapshot',
  source_bank_id INT NULL,
  order_no INT NOT NULL DEFAULT 1,
  question_text TEXT NOT NULL,
  image_url VARCHAR(1000),
  option_a VARCHAR(1000) NOT NULL,
  option_b VARCHAR(1000) NOT NULL,
  option_c VARCHAR(1000) NOT NULL,
  option_d VARCHAR(1000) NOT NULL,
  correct_answer ENUM('a','b','c','d') NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
  FOREIGN KEY (source_bank_id) REFERENCES question_banks(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS task_instrument_snapshots (
  id INT AUTO_INCREMENT PRIMARY KEY,
  task_id INT NOT NULL,
  source_type ENUM('legacy','bank_snapshot') NOT NULL DEFAULT 'bank_snapshot',
  source_bank_id INT NULL,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  max_score DECIMAL(6,2) NOT NULL DEFAULT 90,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE,
  FOREIGN KEY (source_bank_id) REFERENCES instrument_banks(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS task_instrument_snapshot_aspects (
  id INT AUTO_INCREMENT PRIMARY KEY,
  snapshot_id INT NOT NULL,
  order_no INT NOT NULL DEFAULT 1,
  aspect_name TEXT NOT NULL,
  score_3 VARCHAR(500) DEFAULT 'Baik',
  score_2 VARCHAR(500) DEFAULT 'Cukup',
  score_1 VARCHAR(500) DEFAULT 'Kurang',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (snapshot_id) REFERENCES task_instrument_snapshots(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS survey_instances (
  id INT AUTO_INCREMENT PRIMARY KEY,
  bank_id INT NOT NULL,
  period_id INT NOT NULL,
  target_role ENUM('DOSEN','NARASUMBER') NOT NULL,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_by INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (bank_id) REFERENCES survey_banks(id) ON DELETE CASCADE,
  FOREIGN KEY (period_id) REFERENCES periods(id) ON DELETE CASCADE,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS survey_instance_questions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  instance_id INT NOT NULL,
  order_no INT NOT NULL DEFAULT 1,
  question_text TEXT NOT NULL,
  question_type ENUM('single_choice','text','scale_1_3') NOT NULL,
  option_a VARCHAR(500),
  option_b VARCHAR(500),
  option_c VARCHAR(500),
  option_d VARCHAR(500),
  required TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (instance_id) REFERENCES survey_instances(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS survey_responses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  instance_id INT NOT NULL,
  user_id INT NOT NULL,
  submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_survey_response (instance_id,user_id),
  FOREIGN KEY (instance_id) REFERENCES survey_instances(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS survey_response_answers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  response_id INT NOT NULL,
  question_id INT NOT NULL,
  answer_text TEXT,
  answer_choice ENUM('a','b','c','d') NULL,
  answer_scale TINYINT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_response_question (response_id,question_id),
  FOREIGN KEY (response_id) REFERENCES survey_responses(id) ON DELETE CASCADE,
  FOREIGN KEY (question_id) REFERENCES survey_instance_questions(id) ON DELETE CASCADE
);