ALTER TABLE survey_activation_response_answers
  DROP INDEX uq_sara_response_question,
  ADD UNIQUE KEY uq_sara_response_assignment_question (response_id, isc1_assignment_id, question_id);
