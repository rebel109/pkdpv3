ALTER TABLE survey_bank_questions
  ADD COLUMN option_d VARCHAR(500) NULL AFTER option_c;

ALTER TABLE survey_instance_questions
  ADD COLUMN option_d VARCHAR(500) NULL AFTER option_c;

ALTER TABLE survey_response_answers
  MODIFY COLUMN answer_choice ENUM('a','b','c','d') NULL;