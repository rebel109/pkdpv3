ALTER TABLE survey_activation_mappings
  DROP FOREIGN KEY fk_sam_isc1_matrix_row,
  DROP COLUMN isc1_matrix_row_id;

ALTER TABLE survey_activation_response_answers
  DROP FOREIGN KEY fk_sara_isc1_matrix_row,
  DROP COLUMN isc1_matrix_row_id;

DROP TABLE survey_isc1_matrix_rows;
