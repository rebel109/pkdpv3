CREATE TABLE IF NOT EXISTS survey_activation_responses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  activation_id INT NOT NULL,
  mapping_id INT NULL,
  ojc_category_id INT NULL,
  user_id INT NOT NULL,
  submitted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_sar_activation_mapping_user (activation_id, mapping_id, user_id),
  UNIQUE KEY uq_sar_activation_ojc_user (activation_id, ojc_category_id, user_id),
  INDEX idx_sar_user (user_id),
  INDEX idx_sar_mapping (mapping_id),
  FOREIGN KEY (activation_id) REFERENCES survey_activations(id) ON DELETE CASCADE,
  FOREIGN KEY (mapping_id) REFERENCES survey_phase_mappings(id) ON DELETE CASCADE,
  FOREIGN KEY (ojc_category_id) REFERENCES survey_ojc_categories(id) ON DELETE SET NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS survey_activation_response_answers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  response_id INT NOT NULL,
  question_id INT NOT NULL,
  answer_text TEXT NULL,
  answer_choice VARCHAR(10) NULL,
  answer_scale INT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_sara_response_question (response_id, question_id),
  INDEX idx_sara_question (question_id),
  FOREIGN KEY (response_id) REFERENCES survey_activation_responses(id) ON DELETE CASCADE,
  FOREIGN KEY (question_id) REFERENCES survey_bank_questions(id) ON DELETE CASCADE
);
