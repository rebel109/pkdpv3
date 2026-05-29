CREATE TABLE `app_settings` (
  `id` int(11) NOT NULL,
  `setting_key` varchar(120) NOT NULL,
  `setting_value` text DEFAULT NULL,
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `certificates` (
  `id` int(11) NOT NULL,
  `certificate_no` varchar(120) NOT NULL,
  `certificate_type` enum('PESERTA','NARASUMBER') NOT NULL,
  `user_id` int(11) NOT NULL,
  `period_id` int(11) DEFAULT NULL,
  `class_id` int(11) DEFAULT NULL,
  `template_id` int(11) NOT NULL,
  `status` enum('draft','published') NOT NULL DEFAULT 'draft',
  `issued_at` datetime DEFAULT NULL,
  `published_at` datetime DEFAULT NULL,
  `published_by` int(11) DEFAULT NULL,
  `payload_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`payload_json`)),
  `pdf_file` varchar(500) DEFAULT NULL,
  `verification_token` varchar(120) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `certificate_distribution_logs` (
  `id` int(11) NOT NULL,
  `certificate_type` enum('PESERTA','NARASUMBER') NOT NULL,
  `mode` enum('INDIVIDUAL','BATCH') NOT NULL,
  `requested_by` int(11) NOT NULL,
  `filter_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`filter_json`)),
  `total_target` int(11) NOT NULL DEFAULT 0,
  `total_created` int(11) NOT NULL DEFAULT 0,
  `total_published` int(11) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `certificate_settings` (
  `id` int(11) NOT NULL,
  `signer1_name` varchar(200) DEFAULT NULL,
  `signer1_title` varchar(200) DEFAULT NULL,
  `signer1_signature_file` varchar(500) DEFAULT NULL,
  `signer2_name` varchar(200) DEFAULT NULL,
  `signer2_title` varchar(200) DEFAULT NULL,
  `signer2_signature_file` varchar(500) DEFAULT NULL,
  `verification_base_url` varchar(500) DEFAULT NULL,
  `updated_by` int(11) DEFAULT NULL,
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `signer1_nip` varchar(100) DEFAULT NULL,
  `signer2_nip` varchar(100) DEFAULT NULL,
  `sample_date_text` varchar(255) DEFAULT 'Palembang, 19 Mei 2026',
  `certificate_no_start` int(11) DEFAULT 1,
  `signer1_cap_file` varchar(500) DEFAULT NULL,
  `signer2_cap_file` varchar(500) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `certificate_templates` (
  `id` int(11) NOT NULL,
  `type` enum('PESERTA','NARASUMBER') NOT NULL,
  `name` varchar(200) NOT NULL,
  `page1_background_file` varchar(500) NOT NULL,
  `page2_background_file` varchar(500) NOT NULL,
  `layout_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`layout_json`)),
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_by` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `classes` (
  `id` int(11) NOT NULL,
  `period_id` int(11) NOT NULL,
  `cohort_id` int(11) DEFAULT NULL,
  `name` varchar(100) NOT NULL,
  `phase` enum('ISC1','OJC','ISC2') NOT NULL,
  `description` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `class_members` (
  `id` int(11) NOT NULL,
  `class_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `joined_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `class_narasumber` (
  `id` int(11) NOT NULL,
  `class_id` int(11) NOT NULL,
  `material_id` int(11) DEFAULT NULL,
  `narasumber_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `cohorts` (
  `id` int(11) NOT NULL,
  `period_id` int(11) NOT NULL,
  `cohort_no` int(11) NOT NULL,
  `ojc_mode` enum('2x20','4x10') NOT NULL DEFAULT '2x20',
  `participant_target` int(11) NOT NULL DEFAULT 40,
  `created_by` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `dosen_verification_submissions` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `period_id` int(11) DEFAULT NULL,
  `employee_status` enum('PNS','PPPK','NON_PNS') NOT NULL,
  `sk_file` varchar(255) NOT NULL,
  `tmt_sk_dosen` date NOT NULL,
  `functional_title` enum('ASISTEN_AHLI','LEKTOR','LEKTOR_KEPALA') NOT NULL,
  `functional_title_file` varchar(255) NOT NULL,
  `status` enum('pending','verified','rejected') NOT NULL DEFAULT 'pending',
  `reviewed_by` int(11) DEFAULT NULL,
  `reviewed_at` datetime DEFAULT NULL,
  `reject_reason` varchar(500) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `grades` (
  `id` int(11) NOT NULL,
  `submission_id` int(11) NOT NULL,
  `narasumber_id` int(11) NOT NULL,
  `instrument_id` int(11) DEFAULT NULL,
  `total_score` decimal(6,2) NOT NULL DEFAULT 0.00,
  `final_score` decimal(6,2) NOT NULL DEFAULT 0.00,
  `notes` text DEFAULT NULL,
  `graded_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `is_locked` tinyint(1) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `grade_aspects` (
  `id` int(11) NOT NULL,
  `grade_id` int(11) NOT NULL,
  `aspect_id` int(11) NOT NULL,
  `score` tinyint(4) NOT NULL DEFAULT 1,
  `note` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `instruments` (
  `id` int(11) NOT NULL,
  `period_id` int(11) NOT NULL,
  `phase` enum('OJC','ISC2') NOT NULL,
  `title` varchar(200) NOT NULL,
  `description` text DEFAULT NULL,
  `max_score` decimal(6,2) NOT NULL DEFAULT 90.00,
  `created_by` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `instrument_aspects` (
  `id` int(11) NOT NULL,
  `instrument_id` int(11) NOT NULL,
  `order_no` int(11) NOT NULL DEFAULT 1,
  `aspect_name` text NOT NULL,
  `score_3` varchar(500) DEFAULT 'Baik',
  `score_2` varchar(500) DEFAULT 'Cukup',
  `score_1` varchar(500) DEFAULT 'Kurang'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `instrument_banks` (
  `id` int(11) NOT NULL,
  `period_id` int(11) DEFAULT NULL,
  `phase` enum('OJC','ISC2') NOT NULL,
  `title` varchar(200) NOT NULL,
  `description` text DEFAULT NULL,
  `max_score` decimal(6,2) NOT NULL DEFAULT 90.00,
  `status` enum('draft','published') NOT NULL DEFAULT 'draft',
  `created_by` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `instrument_bank_aspects` (
  `id` int(11) NOT NULL,
  `bank_id` int(11) NOT NULL,
  `order_no` int(11) NOT NULL DEFAULT 1,
  `aspect_name` text NOT NULL,
  `score_3` varchar(500) DEFAULT 'Baik',
  `score_2` varchar(500) DEFAULT 'Cukup',
  `score_1` varchar(500) DEFAULT 'Kurang',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `materials` (
  `id` int(11) NOT NULL,
  `period_id` int(11) NOT NULL,
  `title` varchar(200) NOT NULL,
  `description` text DEFAULT NULL,
  `phase` enum('ISC1','OJC','ISC2','GENERAL') NOT NULL,
  `file_path` varchar(500) DEFAULT NULL,
  `link_url` varchar(1000) DEFAULT NULL,
  `created_by` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `mcq_answers` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `task_id` int(11) NOT NULL,
  `question_id` int(11) NOT NULL,
  `answer` enum('a','b','c','d') NOT NULL,
  `is_correct` tinyint(1) DEFAULT 0,
  `answered_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `narasumber_submissions` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `period_id` int(11) DEFAULT NULL,
  `consent_file` varchar(500) NOT NULL,
  `status` enum('pending','verified','rejected') NOT NULL DEFAULT 'pending',
  `reviewed_by` int(11) DEFAULT NULL,
  `reviewed_at` datetime DEFAULT NULL,
  `reject_reason` varchar(500) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `payment_submissions` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `period_id` int(11) DEFAULT NULL,
  `amount` decimal(12,2) DEFAULT NULL,
  `proof_file` varchar(500) NOT NULL,
  `note` text DEFAULT NULL,
  `status` enum('pending','verified','rejected') NOT NULL DEFAULT 'pending',
  `reviewed_by` int(11) DEFAULT NULL,
  `reviewed_at` datetime DEFAULT NULL,
  `reject_reason` varchar(500) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `periods` (
  `id` int(11) NOT NULL,
  `year` year(4) NOT NULL,
  `label` varchar(100) NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `profiles` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `full_name_with_title` varchar(200) DEFAULT NULL,
  `full_name_without_title` varchar(200) DEFAULT NULL,
  `nip` varchar(30) DEFAULT NULL,
  `nuptk` varchar(30) DEFAULT NULL,
  `institution` varchar(200) DEFAULT NULL,
  `department` varchar(200) DEFAULT NULL,
  `phone` varchar(30) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `bio` text DEFAULT NULL,
  `selected_class_id` int(11) DEFAULT NULL,
  `class_selection_locked` tinyint(1) NOT NULL DEFAULT 0,
  `avatar_url` varchar(500) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `gender` enum('L','P') DEFAULT NULL,
  `nik` varchar(20) DEFAULT NULL,
  `nidn` varchar(20) DEFAULT NULL,
  `birthplace` varchar(100) DEFAULT NULL,
  `birthdate` date DEFAULT NULL,
  `unit_kerja` varchar(255) DEFAULT NULL,
  `city` varchar(100) DEFAULT NULL,
  `province` varchar(100) DEFAULT NULL,
  `employee_status` enum('PNS','PPPK','NON_PNS') DEFAULT NULL,
  `sk_file` varchar(500) DEFAULT NULL,
  `tmt_sk_dosen` date DEFAULT NULL,
  `functional_title` enum('ASISTEN_AHLI','LEKTOR','LEKTOR_KEPALA') DEFAULT NULL,
  `functional_title_file` varchar(500) DEFAULT NULL,
  `diploma_file` varchar(500) DEFAULT NULL,
  `golongan` varchar(20) DEFAULT NULL,
  `npwp` varchar(20) DEFAULT NULL,
  `is_complete` tinyint(1) DEFAULT 0,
  `rekening_no` varchar(50) DEFAULT NULL,
  `rekening_name` varchar(100) DEFAULT NULL,
  `bank_name` varchar(100) DEFAULT NULL,
  `cv_file` varchar(255) DEFAULT NULL,
  `rekening_file` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `public_documents` (
  `id` int(11) NOT NULL,
  `title` varchar(200) NOT NULL,
  `description` text DEFAULT NULL,
  `doc_type` enum('GUIDE','REGULATION','NEWS') NOT NULL DEFAULT 'GUIDE',
  `file_path` varchar(500) NOT NULL,
  `is_published` tinyint(1) NOT NULL DEFAULT 1,
  `created_by` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `questions` (
  `id` int(11) NOT NULL,
  `task_id` int(11) NOT NULL,
  `order_no` int(11) DEFAULT 1,
  `question_text` text NOT NULL,
  `option_a` varchar(1000) NOT NULL,
  `option_b` varchar(1000) NOT NULL,
  `option_c` varchar(1000) NOT NULL,
  `option_d` varchar(1000) NOT NULL,
  `correct_answer` enum('a','b','c','d') NOT NULL,
  `image_url` varchar(1000) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `question_banks` (
  `id` int(11) NOT NULL,
  `period_id` int(11) DEFAULT NULL,
  `phase` enum('ISC1') NOT NULL DEFAULT 'ISC1',
  `title` varchar(200) NOT NULL,
  `description` text DEFAULT NULL,
  `status` enum('draft','published') NOT NULL DEFAULT 'draft',
  `created_by` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `question_bank_items` (
  `id` int(11) NOT NULL,
  `bank_id` int(11) NOT NULL,
  `order_no` int(11) NOT NULL DEFAULT 1,
  `question_text` text NOT NULL,
  `image_url` varchar(1000) DEFAULT NULL,
  `option_a` varchar(1000) NOT NULL,
  `option_b` varchar(1000) NOT NULL,
  `option_c` varchar(1000) NOT NULL,
  `option_d` varchar(1000) NOT NULL,
  `correct_answer` enum('a','b','c','d') NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `revisions` (
  `id` int(11) NOT NULL,
  `submission_id` int(11) NOT NULL,
  `comment` text NOT NULL,
  `created_by` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `revision_threads` (
  `id` int(11) NOT NULL,
  `submission_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL COMMENT 'siapa yang kirim pesan',
  `role` enum('DOSEN','NARASUMBER','ADMIN') NOT NULL,
  `message` text NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `schedule_slots` (
  `id` int(11) NOT NULL,
  `period_id` int(11) NOT NULL,
  `material_id` int(11) DEFAULT NULL,
  `task_id` int(11) DEFAULT NULL,
  `phase` enum('ISC1','OJC','ISC2') NOT NULL,
  `slot_date` date NOT NULL,
  `start_time` time NOT NULL,
  `end_time` time NOT NULL,
  `module_title` varchar(200) NOT NULL,
  `jp` int(11) DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `schedule_slot_classes` (
  `id` int(11) NOT NULL,
  `schedule_slot_id` int(11) NOT NULL,
  `class_id` int(11) NOT NULL,
  `narasumber_id` int(11) DEFAULT NULL,
  `room_or_link` varchar(500) DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `schedule_visibility` (
  `id` int(11) NOT NULL,
  `period_id` int(11) NOT NULL,
  `phase` enum('OJC','ISC2') NOT NULL,
  `is_visible` tinyint(1) NOT NULL DEFAULT 0,
  `updated_by` int(11) DEFAULT NULL,
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `submissions` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `task_id` int(11) NOT NULL,
  `period_id` int(11) NOT NULL,
  `file_path` varchar(500) DEFAULT NULL,
  `link_url` varchar(1000) DEFAULT NULL,
  `status` enum('submitted','reviewed','revision','approved','remedial_open','remedial_submitted','remedial_reviewed','remedial_approved') NOT NULL DEFAULT 'submitted',
  `remedial_enabled` tinyint(1) NOT NULL DEFAULT 0,
  `remedial_opened_by` int(11) DEFAULT NULL,
  `remedial_opened_at` datetime DEFAULT NULL,
  `remedial_attempt_no` int(11) NOT NULL DEFAULT 0,
  `initial_final_score` decimal(6,2) DEFAULT NULL,
  `remedial_final_score` decimal(6,2) DEFAULT NULL,
  `submitted_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `submission_mcq_attempts` (
  `id` int(11) NOT NULL,
  `submission_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `task_id` int(11) NOT NULL,
  `attempt_no` int(11) NOT NULL DEFAULT 1,
  `is_remedial` tinyint(1) NOT NULL DEFAULT 0,
  `score` decimal(6,2) NOT NULL DEFAULT 0.00,
  `correct_count` int(11) NOT NULL DEFAULT 0,
  `total_count` int(11) NOT NULL DEFAULT 0,
  `answers_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`answers_json`)),
  `submitted_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `submission_upload_history` (
  `id` int(11) NOT NULL,
  `submission_id` int(11) NOT NULL,
  `file_path` varchar(500) DEFAULT NULL,
  `link_url` varchar(1000) DEFAULT NULL,
  `status` varchar(30) DEFAULT NULL,
  `uploaded_at` timestamp NULL DEFAULT NULL,
  `archived_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `survey_banks` (
  `id` int(11) NOT NULL,
  `period_id` int(11) DEFAULT NULL,
  `target_role` enum('DOSEN','NARASUMBER') NOT NULL,
  `title` varchar(200) NOT NULL,
  `description` text DEFAULT NULL,
  `status` enum('draft','published') NOT NULL DEFAULT 'draft',
  `created_by` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `survey_bank_questions` (
  `id` int(11) NOT NULL,
  `bank_id` int(11) NOT NULL,
  `order_no` int(11) NOT NULL DEFAULT 1,
  `question_text` text NOT NULL,
  `question_type` enum('single_choice','text','scale_1_4') NOT NULL DEFAULT 'single_choice',
  `option_a` varchar(500) DEFAULT NULL,
  `option_b` varchar(500) DEFAULT NULL,
  `option_c` varchar(500) DEFAULT NULL,
  `option_d` varchar(500) DEFAULT NULL,
  `required` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `survey_eval_answer_items` (
  `id` int(11) NOT NULL,
  `response_id` int(11) NOT NULL,
  `narasumber_id` int(11) NOT NULL,
  `question_id` int(11) NOT NULL,
  `answer_text` text DEFAULT NULL,
  `answer_choice` enum('a','b','c','d') DEFAULT NULL,
  `answer_scale` tinyint(4) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `survey_eval_responses` (
  `id` int(11) NOT NULL,
  `session_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `submitted_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `survey_eval_sessions` (
  `id` int(11) NOT NULL,
  `survey_instance_id` int(11) NOT NULL,
  `period_id` int(11) NOT NULL,
  `class_id` int(11) NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_by` int(11) NOT NULL,
  `material_titles_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`material_titles_json`)),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `survey_eval_session_narasumbers` (
  `id` int(11) NOT NULL,
  `session_id` int(11) NOT NULL,
  `narasumber_id` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `survey_eval_session_tasks` (
  `id` int(11) NOT NULL,
  `session_id` int(11) NOT NULL,
  `task_id` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `survey_instances` (
  `id` int(11) NOT NULL,
  `bank_id` int(11) NOT NULL,
  `period_id` int(11) NOT NULL,
  `target_role` enum('DOSEN','NARASUMBER') NOT NULL,
  `survey_kind` enum('GENERAL','EVAL_NARASUMBER') NOT NULL DEFAULT 'GENERAL',
  `title` varchar(200) NOT NULL,
  `description` text DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_by` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `survey_instance_questions` (
  `id` int(11) NOT NULL,
  `instance_id` int(11) NOT NULL,
  `order_no` int(11) NOT NULL DEFAULT 1,
  `question_text` text NOT NULL,
  `question_type` enum('single_choice','text','scale_1_4') NOT NULL,
  `option_a` varchar(500) DEFAULT NULL,
  `option_b` varchar(500) DEFAULT NULL,
  `option_c` varchar(500) DEFAULT NULL,
  `option_d` varchar(500) DEFAULT NULL,
  `required` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `survey_responses` (
  `id` int(11) NOT NULL,
  `instance_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `submitted_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `survey_response_answers` (
  `id` int(11) NOT NULL,
  `response_id` int(11) NOT NULL,
  `question_id` int(11) NOT NULL,
  `answer_text` text DEFAULT NULL,
  `answer_choice` enum('a','b','c','d') DEFAULT NULL,
  `answer_scale` tinyint(4) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `tasks` (
  `id` int(11) NOT NULL,
  `period_id` int(11) NOT NULL,
  `class_id` int(11) DEFAULT NULL,
  `material_id` int(11) DEFAULT NULL,
  `title` varchar(200) NOT NULL,
  `description` text DEFAULT NULL,
  `phase` enum('ISC1','OJC','ISC2') NOT NULL,
  `task_type` enum('PRETEST','POSTTEST','UPLOAD') NOT NULL DEFAULT 'UPLOAD',
  `assessment_component` enum('OJC_RPS_INSTRUMEN','OJC_VIDEO_PEMBELAJARAN_PRAKTIK','OJC_ARTIKEL_ILMIAH','OJC_KONTEN_MODERASI','ISC2_VIDEO_PRAKTIK','ISC2_ARTIKEL_SUBMITTED') DEFAULT NULL,
  `order_no` int(11) DEFAULT 1,
  `pretest_open` datetime DEFAULT NULL,
  `pretest_close` datetime DEFAULT NULL,
  `posttest_open` datetime DEFAULT NULL,
  `posttest_close` datetime DEFAULT NULL,
  `upload_open` datetime DEFAULT NULL,
  `upload_close` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `task_attendance_records` (
  `id` int(11) NOT NULL,
  `task_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `attendance_role` enum('DOSEN','NARASUMBER') NOT NULL,
  `attended_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `task_attendance_settings` (
  `task_id` int(11) NOT NULL,
  `is_open_override` tinyint(1) NOT NULL DEFAULT 0,
  `updated_by` int(11) DEFAULT NULL,
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `task_instruments` (
  `id` int(11) NOT NULL,
  `task_id` int(11) NOT NULL,
  `instrument_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `task_instrument_snapshots` (
  `id` int(11) NOT NULL,
  `task_id` int(11) NOT NULL,
  `source_type` enum('legacy','bank_snapshot') NOT NULL DEFAULT 'bank_snapshot',
  `source_bank_id` int(11) DEFAULT NULL,
  `title` varchar(200) NOT NULL,
  `description` text DEFAULT NULL,
  `max_score` decimal(6,2) NOT NULL DEFAULT 90.00,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `task_instrument_snapshot_aspects` (
  `id` int(11) NOT NULL,
  `snapshot_id` int(11) NOT NULL,
  `order_no` int(11) NOT NULL DEFAULT 1,
  `aspect_name` text NOT NULL,
  `score_3` varchar(500) DEFAULT 'Baik',
  `score_2` varchar(500) DEFAULT 'Cukup',
  `score_1` varchar(500) DEFAULT 'Kurang',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `task_question_snapshots` (
  `id` int(11) NOT NULL,
  `task_id` int(11) NOT NULL,
  `source_type` enum('legacy','bank_snapshot') NOT NULL DEFAULT 'bank_snapshot',
  `source_bank_id` int(11) DEFAULT NULL,
  `order_no` int(11) NOT NULL DEFAULT 1,
  `question_text` text NOT NULL,
  `image_url` varchar(1000) DEFAULT NULL,
  `option_a` varchar(1000) NOT NULL,
  `option_b` varchar(1000) NOT NULL,
  `option_c` varchar(1000) NOT NULL,
  `option_d` varchar(1000) NOT NULL,
  `correct_answer` enum('a','b','c','d') NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `name` varchar(150) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('DOSEN','NARASUMBER','ADMIN') NOT NULL DEFAULT 'DOSEN',
  `period_id` int(11) DEFAULT NULL,
  `status` enum('active','blocked') NOT NULL DEFAULT 'active',
  `payment_status` enum('unpaid','pending','verified','rejected') NOT NULL DEFAULT 'unpaid',
  `payment_verified_at` datetime DEFAULT NULL,
  `payment_verified_by` int(11) DEFAULT NULL,
  `payment_reject_reason` varchar(500) DEFAULT NULL,
  `dosen_verification_status` enum('unverified','pending','verified','rejected') NOT NULL DEFAULT 'unverified',
  `dosen_verification_verified_at` datetime DEFAULT NULL,
  `dosen_verification_verified_by` int(11) DEFAULT NULL,
  `dosen_verification_reject_reason` varchar(500) DEFAULT NULL,
  `narasumber_status` enum('pending','verified','rejected') NOT NULL DEFAULT 'pending',
  `narasumber_verified_at` datetime DEFAULT NULL,
  `narasumber_verified_by` int(11) DEFAULT NULL,
  `narasumber_reject_reason` varchar(500) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `profile_complete` tinyint(1) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `user_period_roles` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `period_id` int(11) NOT NULL,
  `role` enum('DOSEN','NARASUMBER') NOT NULL,
  `status` varchar(30) NOT NULL DEFAULT 'pending',
  `source_type` enum('registration','narasumber_submission','admin_assignment') NOT NULL DEFAULT 'registration',
  `source_id` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `user_period_profile_snapshots` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `period_id` int(11) NOT NULL,
  `role` enum('DOSEN','NARASUMBER') NOT NULL,
  `source_submission_id` int(11) DEFAULT NULL,
  `name` varchar(150) DEFAULT NULL,
  `email` varchar(150) DEFAULT NULL,
  `avatar_url` varchar(500) DEFAULT NULL,
  `nip` varchar(30) DEFAULT NULL,
  `nidn` varchar(20) DEFAULT NULL,
  `unit_kerja` varchar(255) DEFAULT NULL,
  `institution` varchar(200) DEFAULT NULL,
  `department` varchar(200) DEFAULT NULL,
  `golongan` varchar(20) DEFAULT NULL,
  `npwp` varchar(20) DEFAULT NULL,
  `phone` varchar(30) DEFAULT NULL,
  `rekening_no` varchar(50) DEFAULT NULL,
  `rekening_name` varchar(100) DEFAULT NULL,
  `bank_name` varchar(100) DEFAULT NULL,
  `cv_file` varchar(255) DEFAULT NULL,
  `rekening_file` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE `app_settings`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `setting_key` (`setting_key`);

ALTER TABLE `certificates`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `certificate_no` (`certificate_no`),
  ADD UNIQUE KEY `verification_token` (`verification_token`),
  ADD KEY `period_id` (`period_id`),
  ADD KEY `class_id` (`class_id`),
  ADD KEY `template_id` (`template_id`),
  ADD KEY `published_by` (`published_by`),
  ADD KEY `idx_certificates_user_status` (`user_id`,`status`),
  ADD KEY `idx_certificates_type_period` (`certificate_type`,`period_id`);

ALTER TABLE `certificate_distribution_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `requested_by` (`requested_by`);

ALTER TABLE `certificate_settings`
  ADD PRIMARY KEY (`id`),
  ADD KEY `updated_by` (`updated_by`);

ALTER TABLE `certificate_templates`
  ADD PRIMARY KEY (`id`),
  ADD KEY `created_by` (`created_by`),
  ADD KEY `idx_certificate_templates_type_active` (`type`,`is_active`);

ALTER TABLE `classes`
  ADD PRIMARY KEY (`id`),
  ADD KEY `period_id` (`period_id`),
  ADD KEY `idx_classes_cohort` (`cohort_id`);

ALTER TABLE `class_members`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_cm` (`class_id`,`user_id`),
  ADD KEY `user_id` (`user_id`);

ALTER TABLE `class_narasumber`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_cn_class_ns_material` (`class_id`,`narasumber_id`,`material_id`),
  ADD KEY `narasumber_id` (`narasumber_id`),
  ADD KEY `idx_cn_class_ns` (`class_id`,`narasumber_id`);

ALTER TABLE `cohorts`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_cohort_period_no` (`period_id`,`cohort_no`),
  ADD KEY `created_by` (`created_by`);

ALTER TABLE `dosen_verification_submissions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_dvs_status_created` (`status`,`created_at`),
  ADD KEY `idx_dvs_user_created` (`user_id`,`created_at`),
  ADD KEY `period_id` (`period_id`),
  ADD KEY `reviewed_by` (`reviewed_by`);

ALTER TABLE `grades`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_grade` (`submission_id`),
  ADD KEY `narasumber_id` (`narasumber_id`),
  ADD KEY `instrument_id` (`instrument_id`),
  ADD KEY `idx_grades_locked` (`is_locked`);

ALTER TABLE `grade_aspects`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_ga` (`grade_id`,`aspect_id`),
  ADD KEY `aspect_id` (`aspect_id`);

ALTER TABLE `instruments`
  ADD PRIMARY KEY (`id`),
  ADD KEY `period_id` (`period_id`),
  ADD KEY `created_by` (`created_by`);

ALTER TABLE `instrument_aspects`
  ADD PRIMARY KEY (`id`),
  ADD KEY `instrument_id` (`instrument_id`);

ALTER TABLE `instrument_banks`
  ADD PRIMARY KEY (`id`),
  ADD KEY `period_id` (`period_id`),
  ADD KEY `created_by` (`created_by`);

ALTER TABLE `instrument_bank_aspects`
  ADD PRIMARY KEY (`id`),
  ADD KEY `bank_id` (`bank_id`);

ALTER TABLE `materials`
  ADD PRIMARY KEY (`id`),
  ADD KEY `period_id` (`period_id`),
  ADD KEY `created_by` (`created_by`);

ALTER TABLE `mcq_answers`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_ans` (`user_id`,`question_id`),
  ADD KEY `task_id` (`task_id`),
  ADD KEY `question_id` (`question_id`);

ALTER TABLE `narasumber_submissions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `period_id` (`period_id`),
  ADD KEY `reviewed_by` (`reviewed_by`);

ALTER TABLE `payment_submissions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `period_id` (`period_id`),
  ADD KEY `reviewed_by` (`reviewed_by`);

ALTER TABLE `periods`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `year` (`year`);

ALTER TABLE `profiles`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `user_id` (`user_id`),
  ADD KEY `fk_profiles_selected_class` (`selected_class_id`);

ALTER TABLE `public_documents`
  ADD PRIMARY KEY (`id`),
  ADD KEY `created_by` (`created_by`);

ALTER TABLE `questions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `task_id` (`task_id`);

ALTER TABLE `question_banks`
  ADD PRIMARY KEY (`id`),
  ADD KEY `period_id` (`period_id`),
  ADD KEY `created_by` (`created_by`);

ALTER TABLE `question_bank_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `bank_id` (`bank_id`);

ALTER TABLE `revisions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `submission_id` (`submission_id`),
  ADD KEY `created_by` (`created_by`);

ALTER TABLE `revision_threads`
  ADD PRIMARY KEY (`id`),
  ADD KEY `submission_id` (`submission_id`),
  ADD KEY `user_id` (`user_id`);

ALTER TABLE `schedule_slots`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_schedule_slots_period_phase_date` (`period_id`,`phase`,`slot_date`),
  ADD KEY `idx_schedule_slots_material` (`material_id`),
  ADD KEY `idx_schedule_slots_task` (`task_id`);

ALTER TABLE `schedule_slot_classes`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_slot_class` (`schedule_slot_id`,`class_id`),
  ADD KEY `idx_slot_classes_class` (`class_id`),
  ADD KEY `idx_slot_classes_narasumber` (`narasumber_id`);

ALTER TABLE `schedule_visibility`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_schedule_visibility_period_phase` (`period_id`,`phase`),
  ADD KEY `idx_schedule_visibility_visible` (`period_id`,`phase`,`is_visible`),
  ADD KEY `updated_by` (`updated_by`);

ALTER TABLE `submissions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `task_id` (`task_id`),
  ADD KEY `period_id` (`period_id`);

ALTER TABLE `submission_mcq_attempts`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_submission_mcq_attempt` (`submission_id`,`attempt_no`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `task_id` (`task_id`);

ALTER TABLE `submission_upload_history`
  ADD PRIMARY KEY (`id`),
  ADD KEY `submission_id` (`submission_id`);

ALTER TABLE `survey_banks`
  ADD PRIMARY KEY (`id`),
  ADD KEY `period_id` (`period_id`),
  ADD KEY `created_by` (`created_by`);

ALTER TABLE `survey_bank_questions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `bank_id` (`bank_id`);

ALTER TABLE `survey_eval_answer_items`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_eval_answer` (`response_id`,`narasumber_id`,`question_id`),
  ADD KEY `narasumber_id` (`narasumber_id`),
  ADD KEY `question_id` (`question_id`);

ALTER TABLE `survey_eval_responses`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_eval_response` (`session_id`,`user_id`),
  ADD KEY `user_id` (`user_id`);

ALTER TABLE `survey_eval_sessions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `survey_instance_id` (`survey_instance_id`),
  ADD KEY `period_id` (`period_id`),
  ADD KEY `class_id` (`class_id`),
  ADD KEY `created_by` (`created_by`);

ALTER TABLE `survey_eval_session_narasumbers`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_eval_session_ns` (`session_id`,`narasumber_id`),
  ADD KEY `narasumber_id` (`narasumber_id`);

ALTER TABLE `survey_eval_session_tasks`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_eval_session_task` (`session_id`,`task_id`),
  ADD KEY `task_id` (`task_id`);

ALTER TABLE `survey_instances`
  ADD PRIMARY KEY (`id`),
  ADD KEY `bank_id` (`bank_id`),
  ADD KEY `period_id` (`period_id`),
  ADD KEY `created_by` (`created_by`);

ALTER TABLE `survey_instance_questions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `instance_id` (`instance_id`);

ALTER TABLE `survey_responses`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_survey_response` (`instance_id`,`user_id`),
  ADD KEY `user_id` (`user_id`);

ALTER TABLE `survey_response_answers`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_response_question` (`response_id`,`question_id`),
  ADD KEY `question_id` (`question_id`);

ALTER TABLE `tasks`
  ADD PRIMARY KEY (`id`),
  ADD KEY `period_id` (`period_id`),
  ADD KEY `class_id` (`class_id`),
  ADD KEY `idx_tasks_phase_component` (`phase`,`assessment_component`);

ALTER TABLE `task_attendance_records`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uniq_task_attendance_user_role` (`task_id`,`user_id`,`attendance_role`),
  ADD KEY `fk_task_attendance_records_user` (`user_id`);

ALTER TABLE `task_attendance_settings`
  ADD PRIMARY KEY (`task_id`),
  ADD KEY `fk_task_attendance_settings_user` (`updated_by`);

ALTER TABLE `task_instruments`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_ti` (`task_id`,`instrument_id`),
  ADD KEY `instrument_id` (`instrument_id`);

ALTER TABLE `task_instrument_snapshots`
  ADD PRIMARY KEY (`id`),
  ADD KEY `task_id` (`task_id`),
  ADD KEY `source_bank_id` (`source_bank_id`);

ALTER TABLE `task_instrument_snapshot_aspects`
  ADD PRIMARY KEY (`id`),
  ADD KEY `snapshot_id` (`snapshot_id`);

ALTER TABLE `task_question_snapshots`
  ADD PRIMARY KEY (`id`),
  ADD KEY `task_id` (`task_id`),
  ADD KEY `source_bank_id` (`source_bank_id`);

ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD KEY `period_id` (`period_id`),
  ADD KEY `fk_users_payment_verified_by` (`payment_verified_by`),
  ADD KEY `fk_users_narasumber_verified_by` (`narasumber_verified_by`),
  ADD KEY `fk_users_dosen_verification_verified_by` (`dosen_verification_verified_by`);

ALTER TABLE `user_period_roles`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_user_period_role` (`user_id`,`period_id`,`role`),
  ADD KEY `idx_upr_period_role` (`period_id`,`role`);

ALTER TABLE `user_period_profile_snapshots`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_user_period_profile_role` (`user_id`,`period_id`,`role`),
  ADD KEY `idx_upps_period_role` (`period_id`,`role`),
  ADD KEY `idx_upps_source_submission` (`source_submission_id`);

ALTER TABLE `app_settings`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

ALTER TABLE `certificates`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=16;

ALTER TABLE `certificate_distribution_logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;

ALTER TABLE `certificate_settings`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

ALTER TABLE `certificate_templates`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

ALTER TABLE `classes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=122;

ALTER TABLE `class_members`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=63;

ALTER TABLE `class_narasumber`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=54;

ALTER TABLE `cohorts`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=31;

ALTER TABLE `dosen_verification_submissions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

ALTER TABLE `grades`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

ALTER TABLE `grade_aspects`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=563;

ALTER TABLE `instruments`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

ALTER TABLE `instrument_aspects`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=229;

ALTER TABLE `instrument_banks`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

ALTER TABLE `instrument_bank_aspects`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=184;

ALTER TABLE `materials`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=16;

ALTER TABLE `mcq_answers`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=156;

ALTER TABLE `narasumber_submissions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

ALTER TABLE `payment_submissions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

ALTER TABLE `periods`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

ALTER TABLE `profiles`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=79;

ALTER TABLE `public_documents`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

ALTER TABLE `questions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=209;

ALTER TABLE `question_banks`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

ALTER TABLE `question_bank_items`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=52;

ALTER TABLE `revisions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

ALTER TABLE `revision_threads`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=22;

ALTER TABLE `schedule_slots`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

ALTER TABLE `schedule_slot_classes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

ALTER TABLE `schedule_visibility`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

ALTER TABLE `submissions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=29;

ALTER TABLE `submission_mcq_attempts`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

ALTER TABLE `submission_upload_history`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

ALTER TABLE `survey_banks`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=15;

ALTER TABLE `survey_bank_questions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=51;

ALTER TABLE `survey_eval_answer_items`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;

ALTER TABLE `survey_eval_responses`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

ALTER TABLE `survey_eval_sessions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

ALTER TABLE `survey_eval_session_narasumbers`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

ALTER TABLE `survey_eval_session_tasks`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

ALTER TABLE `survey_instances`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

ALTER TABLE `survey_instance_questions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=44;

ALTER TABLE `survey_responses`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

ALTER TABLE `survey_response_answers`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

ALTER TABLE `tasks`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=102;

ALTER TABLE `task_attendance_records`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

ALTER TABLE `task_instruments`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

ALTER TABLE `task_instrument_snapshots`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=75;

ALTER TABLE `task_instrument_snapshot_aspects`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1131;

ALTER TABLE `task_question_snapshots`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=205;

ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=36;

ALTER TABLE `user_period_roles`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

ALTER TABLE `user_period_profile_snapshots`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

ALTER TABLE `certificates`
  ADD CONSTRAINT `certificates_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `certificates_ibfk_2` FOREIGN KEY (`period_id`) REFERENCES `periods` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `certificates_ibfk_3` FOREIGN KEY (`class_id`) REFERENCES `classes` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `certificates_ibfk_4` FOREIGN KEY (`template_id`) REFERENCES `certificate_templates` (`id`),
  ADD CONSTRAINT `certificates_ibfk_5` FOREIGN KEY (`published_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

ALTER TABLE `certificate_distribution_logs`
  ADD CONSTRAINT `certificate_distribution_logs_ibfk_1` FOREIGN KEY (`requested_by`) REFERENCES `users` (`id`);

ALTER TABLE `certificate_settings`
  ADD CONSTRAINT `certificate_settings_ibfk_1` FOREIGN KEY (`updated_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

ALTER TABLE `certificate_templates`
  ADD CONSTRAINT `certificate_templates_ibfk_1` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`);

ALTER TABLE `classes`
  ADD CONSTRAINT `classes_ibfk_1` FOREIGN KEY (`period_id`) REFERENCES `periods` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_classes_cohort` FOREIGN KEY (`cohort_id`) REFERENCES `cohorts` (`id`) ON DELETE SET NULL;

ALTER TABLE `class_members`
  ADD CONSTRAINT `class_members_ibfk_1` FOREIGN KEY (`class_id`) REFERENCES `classes` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `class_members_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

ALTER TABLE `class_narasumber`
  ADD CONSTRAINT `class_narasumber_ibfk_1` FOREIGN KEY (`class_id`) REFERENCES `classes` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `class_narasumber_ibfk_2` FOREIGN KEY (`narasumber_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

ALTER TABLE `cohorts`
  ADD CONSTRAINT `cohorts_ibfk_1` FOREIGN KEY (`period_id`) REFERENCES `periods` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `cohorts_ibfk_2` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE CASCADE;

ALTER TABLE `dosen_verification_submissions`
  ADD CONSTRAINT `dosen_verification_submissions_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `dosen_verification_submissions_ibfk_2` FOREIGN KEY (`period_id`) REFERENCES `periods` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `dosen_verification_submissions_ibfk_3` FOREIGN KEY (`reviewed_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

ALTER TABLE `grades`
  ADD CONSTRAINT `grades_ibfk_1` FOREIGN KEY (`submission_id`) REFERENCES `submissions` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `grades_ibfk_2` FOREIGN KEY (`narasumber_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `grades_ibfk_3` FOREIGN KEY (`instrument_id`) REFERENCES `instruments` (`id`) ON DELETE SET NULL;

ALTER TABLE `grade_aspects`
  ADD CONSTRAINT `grade_aspects_ibfk_1` FOREIGN KEY (`grade_id`) REFERENCES `grades` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `grade_aspects_ibfk_2` FOREIGN KEY (`aspect_id`) REFERENCES `instrument_aspects` (`id`) ON DELETE CASCADE;

ALTER TABLE `instruments`
  ADD CONSTRAINT `instruments_ibfk_1` FOREIGN KEY (`period_id`) REFERENCES `periods` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `instruments_ibfk_2` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`);

ALTER TABLE `instrument_aspects`
  ADD CONSTRAINT `instrument_aspects_ibfk_1` FOREIGN KEY (`instrument_id`) REFERENCES `instruments` (`id`) ON DELETE CASCADE;

ALTER TABLE `instrument_banks`
  ADD CONSTRAINT `instrument_banks_ibfk_1` FOREIGN KEY (`period_id`) REFERENCES `periods` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `instrument_banks_ibfk_2` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE CASCADE;

ALTER TABLE `instrument_bank_aspects`
  ADD CONSTRAINT `instrument_bank_aspects_ibfk_1` FOREIGN KEY (`bank_id`) REFERENCES `instrument_banks` (`id`) ON DELETE CASCADE;

ALTER TABLE `materials`
  ADD CONSTRAINT `materials_ibfk_1` FOREIGN KEY (`period_id`) REFERENCES `periods` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `materials_ibfk_2` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`);

ALTER TABLE `mcq_answers`
  ADD CONSTRAINT `mcq_answers_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `mcq_answers_ibfk_2` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `mcq_answers_ibfk_3` FOREIGN KEY (`question_id`) REFERENCES `questions` (`id`) ON DELETE CASCADE;

ALTER TABLE `narasumber_submissions`
  ADD CONSTRAINT `narasumber_submissions_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `narasumber_submissions_ibfk_2` FOREIGN KEY (`period_id`) REFERENCES `periods` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `narasumber_submissions_ibfk_3` FOREIGN KEY (`reviewed_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

ALTER TABLE `payment_submissions`
  ADD CONSTRAINT `payment_submissions_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `payment_submissions_ibfk_2` FOREIGN KEY (`period_id`) REFERENCES `periods` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `payment_submissions_ibfk_3` FOREIGN KEY (`reviewed_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

ALTER TABLE `profiles`
  ADD CONSTRAINT `fk_profiles_selected_class` FOREIGN KEY (`selected_class_id`) REFERENCES `classes` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `profiles_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

ALTER TABLE `public_documents`
  ADD CONSTRAINT `public_documents_ibfk_1` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE CASCADE;

ALTER TABLE `questions`
  ADD CONSTRAINT `questions_ibfk_1` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`) ON DELETE CASCADE;

ALTER TABLE `question_banks`
  ADD CONSTRAINT `question_banks_ibfk_1` FOREIGN KEY (`period_id`) REFERENCES `periods` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `question_banks_ibfk_2` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE CASCADE;

ALTER TABLE `question_bank_items`
  ADD CONSTRAINT `question_bank_items_ibfk_1` FOREIGN KEY (`bank_id`) REFERENCES `question_banks` (`id`) ON DELETE CASCADE;

ALTER TABLE `revisions`
  ADD CONSTRAINT `revisions_ibfk_1` FOREIGN KEY (`submission_id`) REFERENCES `submissions` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `revisions_ibfk_2` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`);

ALTER TABLE `revision_threads`
  ADD CONSTRAINT `revision_threads_ibfk_1` FOREIGN KEY (`submission_id`) REFERENCES `submissions` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `revision_threads_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

ALTER TABLE `schedule_slots`
  ADD CONSTRAINT `fk_schedule_slots_material` FOREIGN KEY (`material_id`) REFERENCES `materials` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_schedule_slots_task` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `schedule_slots_ibfk_1` FOREIGN KEY (`period_id`) REFERENCES `periods` (`id`) ON DELETE CASCADE;

ALTER TABLE `schedule_slot_classes`
  ADD CONSTRAINT `schedule_slot_classes_ibfk_1` FOREIGN KEY (`schedule_slot_id`) REFERENCES `schedule_slots` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `schedule_slot_classes_ibfk_2` FOREIGN KEY (`class_id`) REFERENCES `classes` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `schedule_slot_classes_ibfk_3` FOREIGN KEY (`narasumber_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

ALTER TABLE `schedule_visibility`
  ADD CONSTRAINT `schedule_visibility_ibfk_1` FOREIGN KEY (`period_id`) REFERENCES `periods` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `schedule_visibility_ibfk_2` FOREIGN KEY (`updated_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

ALTER TABLE `submissions`
  ADD CONSTRAINT `submissions_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `submissions_ibfk_2` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `submissions_ibfk_3` FOREIGN KEY (`period_id`) REFERENCES `periods` (`id`) ON DELETE CASCADE;

ALTER TABLE `submission_mcq_attempts`
  ADD CONSTRAINT `submission_mcq_attempts_ibfk_1` FOREIGN KEY (`submission_id`) REFERENCES `submissions` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `submission_mcq_attempts_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `submission_mcq_attempts_ibfk_3` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`) ON DELETE CASCADE;

ALTER TABLE `submission_upload_history`
  ADD CONSTRAINT `submission_upload_history_ibfk_1` FOREIGN KEY (`submission_id`) REFERENCES `submissions` (`id`) ON DELETE CASCADE;

ALTER TABLE `survey_banks`
  ADD CONSTRAINT `survey_banks_ibfk_1` FOREIGN KEY (`period_id`) REFERENCES `periods` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `survey_banks_ibfk_2` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE CASCADE;

ALTER TABLE `survey_bank_questions`
  ADD CONSTRAINT `survey_bank_questions_ibfk_1` FOREIGN KEY (`bank_id`) REFERENCES `survey_banks` (`id`) ON DELETE CASCADE;

ALTER TABLE `survey_eval_answer_items`
  ADD CONSTRAINT `survey_eval_answer_items_ibfk_1` FOREIGN KEY (`response_id`) REFERENCES `survey_eval_responses` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `survey_eval_answer_items_ibfk_2` FOREIGN KEY (`narasumber_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `survey_eval_answer_items_ibfk_3` FOREIGN KEY (`question_id`) REFERENCES `survey_instance_questions` (`id`) ON DELETE CASCADE;

ALTER TABLE `survey_eval_responses`
  ADD CONSTRAINT `survey_eval_responses_ibfk_1` FOREIGN KEY (`session_id`) REFERENCES `survey_eval_sessions` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `survey_eval_responses_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

ALTER TABLE `survey_eval_sessions`
  ADD CONSTRAINT `survey_eval_sessions_ibfk_1` FOREIGN KEY (`survey_instance_id`) REFERENCES `survey_instances` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `survey_eval_sessions_ibfk_2` FOREIGN KEY (`period_id`) REFERENCES `periods` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `survey_eval_sessions_ibfk_3` FOREIGN KEY (`class_id`) REFERENCES `classes` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `survey_eval_sessions_ibfk_5` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE CASCADE;

ALTER TABLE `survey_eval_session_narasumbers`
  ADD CONSTRAINT `survey_eval_session_narasumbers_ibfk_1` FOREIGN KEY (`session_id`) REFERENCES `survey_eval_sessions` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `survey_eval_session_narasumbers_ibfk_2` FOREIGN KEY (`narasumber_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

ALTER TABLE `survey_eval_session_tasks`
  ADD CONSTRAINT `survey_eval_session_tasks_ibfk_1` FOREIGN KEY (`session_id`) REFERENCES `survey_eval_sessions` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `survey_eval_session_tasks_ibfk_2` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`) ON DELETE CASCADE;

ALTER TABLE `survey_instances`
  ADD CONSTRAINT `survey_instances_ibfk_1` FOREIGN KEY (`bank_id`) REFERENCES `survey_banks` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `survey_instances_ibfk_2` FOREIGN KEY (`period_id`) REFERENCES `periods` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `survey_instances_ibfk_3` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE CASCADE;

ALTER TABLE `survey_instance_questions`
  ADD CONSTRAINT `survey_instance_questions_ibfk_1` FOREIGN KEY (`instance_id`) REFERENCES `survey_instances` (`id`) ON DELETE CASCADE;

ALTER TABLE `survey_responses`
  ADD CONSTRAINT `survey_responses_ibfk_1` FOREIGN KEY (`instance_id`) REFERENCES `survey_instances` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `survey_responses_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

ALTER TABLE `survey_response_answers`
  ADD CONSTRAINT `survey_response_answers_ibfk_1` FOREIGN KEY (`response_id`) REFERENCES `survey_responses` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `survey_response_answers_ibfk_2` FOREIGN KEY (`question_id`) REFERENCES `survey_instance_questions` (`id`) ON DELETE CASCADE;

ALTER TABLE `tasks`
  ADD CONSTRAINT `tasks_ibfk_1` FOREIGN KEY (`period_id`) REFERENCES `periods` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `tasks_ibfk_2` FOREIGN KEY (`class_id`) REFERENCES `classes` (`id`) ON DELETE SET NULL;

ALTER TABLE `task_attendance_records`
  ADD CONSTRAINT `fk_task_attendance_records_task` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_task_attendance_records_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

ALTER TABLE `task_attendance_settings`
  ADD CONSTRAINT `fk_task_attendance_settings_task` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_task_attendance_settings_user` FOREIGN KEY (`updated_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

ALTER TABLE `task_instruments`
  ADD CONSTRAINT `task_instruments_ibfk_1` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `task_instruments_ibfk_2` FOREIGN KEY (`instrument_id`) REFERENCES `instruments` (`id`) ON DELETE CASCADE;

ALTER TABLE `task_instrument_snapshots`
  ADD CONSTRAINT `task_instrument_snapshots_ibfk_1` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `task_instrument_snapshots_ibfk_2` FOREIGN KEY (`source_bank_id`) REFERENCES `instrument_banks` (`id`) ON DELETE SET NULL;

ALTER TABLE `task_instrument_snapshot_aspects`
  ADD CONSTRAINT `task_instrument_snapshot_aspects_ibfk_1` FOREIGN KEY (`snapshot_id`) REFERENCES `task_instrument_snapshots` (`id`) ON DELETE CASCADE;

ALTER TABLE `task_question_snapshots`
  ADD CONSTRAINT `task_question_snapshots_ibfk_1` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `task_question_snapshots_ibfk_2` FOREIGN KEY (`source_bank_id`) REFERENCES `question_banks` (`id`) ON DELETE SET NULL;

ALTER TABLE `users`
  ADD CONSTRAINT `fk_users_dosen_verification_verified_by` FOREIGN KEY (`dosen_verification_verified_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_users_narasumber_verified_by` FOREIGN KEY (`narasumber_verified_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_users_payment_verified_by` FOREIGN KEY (`payment_verified_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `users_ibfk_1` FOREIGN KEY (`period_id`) REFERENCES `periods` (`id`) ON DELETE SET NULL;

ALTER TABLE `user_period_roles`
  ADD CONSTRAINT `fk_upr_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_upr_period` FOREIGN KEY (`period_id`) REFERENCES `periods` (`id`) ON DELETE CASCADE;

ALTER TABLE `user_period_profile_snapshots`
  ADD CONSTRAINT `fk_upps_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_upps_period` FOREIGN KEY (`period_id`) REFERENCES `periods` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_upps_narasumber_submission` FOREIGN KEY (`source_submission_id`) REFERENCES `narasumber_submissions` (`id`) ON DELETE SET NULL;
