ALTER TABLE survey_bank_questions
  MODIFY COLUMN question_type ENUM('single_choice','text','scale_1_4') NOT NULL DEFAULT 'single_choice';

ALTER TABLE survey_instance_questions
  MODIFY COLUMN question_type ENUM('single_choice','text','scale_1_4') NOT NULL;

UPDATE survey_bank_questions SET question_type='scale_1_4' WHERE question_type='scale_1_3';
UPDATE survey_instance_questions SET question_type='scale_1_4' WHERE question_type='scale_1_3';