-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: May 29, 2026 at 08:54 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `pkdp_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `app_settings`
--

CREATE TABLE `app_settings` (
  `id` int(11) NOT NULL,
  `setting_key` varchar(120) NOT NULL,
  `setting_value` text DEFAULT NULL,
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `app_settings`
--

INSERT INTO `app_settings` (`id`, `setting_key`, `setting_value`, `updated_at`) VALUES
(1, 'narasumber_consent_template', '/uploads/1778773873075-337855.pdf', '2026-05-14 15:51:13');

-- --------------------------------------------------------

--
-- Table structure for table `certificates`
--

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

-- --------------------------------------------------------

--
-- Table structure for table `certificate_distribution_logs`
--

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

--
-- Dumping data for table `certificate_distribution_logs`
--

INSERT INTO `certificate_distribution_logs` (`id`, `certificate_type`, `mode`, `requested_by`, `filter_json`, `total_target`, `total_created`, `total_published`, `created_at`) VALUES
(1, 'PESERTA', 'INDIVIDUAL', 1, '{\"period_id\":null,\"class_id\":null,\"user_ids\":[27]}', 0, 0, 0, '2026-05-17 02:26:37'),
(2, 'PESERTA', 'INDIVIDUAL', 1, '{\"period_id\":null,\"class_id\":null,\"user_ids\":[27]}', 0, 0, 0, '2026-05-17 02:30:40'),
(3, 'PESERTA', 'INDIVIDUAL', 1, '{\"period_id\":null,\"class_id\":null,\"user_ids\":[27]}', 0, 0, 0, '2026-05-17 02:37:26'),
(4, 'PESERTA', 'INDIVIDUAL', 1, '{\"period_id\":null,\"class_id\":null,\"user_ids\":[27]}', 1, 1, 1, '2026-05-17 02:40:57'),
(5, 'PESERTA', 'INDIVIDUAL', 1, '{\"period_id\":null,\"class_id\":null,\"user_ids\":[27]}', 1, 0, 0, '2026-05-17 03:00:15'),
(6, 'PESERTA', 'INDIVIDUAL', 1, '{\"period_id\":null,\"class_id\":null,\"user_ids\":[27]}', 1, 1, 1, '2026-05-17 03:31:41'),
(7, 'PESERTA', 'INDIVIDUAL', 1, '{\"period_id\":null,\"class_id\":null,\"user_ids\":[27]}', 1, 1, 1, '2026-05-17 13:47:36'),
(8, 'PESERTA', 'INDIVIDUAL', 1, '{\"period_id\":null,\"class_id\":null,\"user_ids\":[27]}', 1, 1, 1, '2026-05-18 04:23:50'),
(9, 'PESERTA', 'INDIVIDUAL', 1, '{\"period_id\":null,\"class_id\":null,\"user_ids\":[27]}', 1, 1, 1, '2026-05-18 04:28:11'),
(10, 'PESERTA', 'INDIVIDUAL', 1, '{\"period_id\":null,\"class_id\":null,\"user_ids\":[27]}', 1, 1, 1, '2026-05-18 04:57:11'),
(11, 'PESERTA', 'INDIVIDUAL', 1, '{\"period_id\":null,\"class_id\":null,\"user_ids\":[27]}', 1, 1, 1, '2026-05-18 05:17:00'),
(12, 'PESERTA', 'INDIVIDUAL', 1, '{\"period_id\":null,\"class_id\":null,\"user_ids\":[27]}', 1, 1, 1, '2026-05-18 05:21:43'),
(13, 'PESERTA', 'INDIVIDUAL', 1, '{\"period_id\":null,\"class_id\":null,\"user_ids\":[27]}', 1, 1, 1, '2026-05-18 05:41:24'),
(14, 'PESERTA', 'INDIVIDUAL', 1, '{\"period_id\":null,\"class_id\":null,\"user_ids\":[27]}', 1, 1, 1, '2026-05-18 07:58:26'),
(15, 'PESERTA', 'INDIVIDUAL', 1, '{\"period_id\":null,\"class_id\":null,\"user_ids\":[27]}', 1, 1, 1, '2026-05-18 07:59:57'),
(16, 'PESERTA', 'INDIVIDUAL', 1, '{\"period_id\":null,\"class_id\":null,\"user_ids\":[27]}', 1, 1, 1, '2026-05-18 08:16:12'),
(17, 'PESERTA', 'INDIVIDUAL', 1, '{\"period_id\":null,\"class_id\":null,\"user_ids\":[27]}', 1, 1, 1, '2026-05-18 08:28:25'),
(18, 'PESERTA', 'BATCH', 1, '{\"period_id\":null,\"class_id\":null,\"user_ids\":[]}', 1, 1, 1, '2026-05-18 08:28:48'),
(19, 'PESERTA', 'INDIVIDUAL', 1, '{\"period_id\":null,\"class_id\":null,\"user_ids\":[27]}', 1, 1, 1, '2026-05-19 01:56:54'),
(20, 'PESERTA', 'INDIVIDUAL', 1, '{\"period_id\":null,\"class_id\":null,\"user_ids\":[34]}', 0, 0, 0, '2026-05-19 04:29:56'),
(21, 'NARASUMBER', 'INDIVIDUAL', 1, '{\"period_id\":null,\"class_id\":null,\"user_ids\":[47]}', 1, 1, 1, '2026-05-25 09:07:07'),
(22, 'PESERTA', 'INDIVIDUAL', 1, '{\"period_id\":null,\"class_id\":null,\"user_ids\":[46]}', 0, 0, 0, '2026-05-25 13:31:34'),
(23, 'PESERTA', 'INDIVIDUAL', 1, '{\"period_id\":null,\"class_id\":null,\"user_ids\":[49]}', 0, 0, 0, '2026-05-26 07:44:56'),
(24, 'NARASUMBER', 'INDIVIDUAL', 1, '{\"period_id\":null,\"class_id\":null,\"user_ids\":[50]}', 1, 1, 1, '2026-05-26 07:45:15');

-- --------------------------------------------------------

--
-- Table structure for table `certificate_settings`
--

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

--
-- Dumping data for table `certificate_settings`
--

INSERT INTO `certificate_settings` (`id`, `signer1_name`, `signer1_title`, `signer1_signature_file`, `signer2_name`, `signer2_title`, `signer2_signature_file`, `verification_base_url`, `updated_by`, `updated_at`, `signer1_nip`, `signer2_nip`, `sample_date_text`, `certificate_no_start`, `signer1_cap_file`, `signer2_cap_file`) VALUES
(1, 'Prof. Dr. Muhammad Adil, M.A', 'Rektor', '/uploads/1779091037139-271576.png', 'Dr. Irham Falahudin, S.Pd., M.Si.', 'Ketua Penyelenggara', '/uploads/1779091037177-765741.png', '', 1, '2026-05-18 07:57:17', '197306041999031006', '197110021999031002', 'Palembang, 19 Mei 2026', 1, '/uploads/1779091037140-49688.png', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `certificate_templates`
--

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

--
-- Dumping data for table `certificate_templates`
--

INSERT INTO `certificate_templates` (`id`, `type`, `name`, `page1_background_file`, `page2_background_file`, `layout_json`, `is_active`, `created_by`, `created_at`, `updated_at`) VALUES
(1, 'PESERTA', 'testing', '/uploads/1779177047983-891789.png', '/uploads/1779025627448-544425.png', '{\"page1\":{\"width\":1920,\"height\":1358,\"elements\":[{\"id\":\"t1\",\"kind\":\"text\",\"key\":\"full_name\",\"x\":447,\"y\":579,\"fontSize\":49,\"fontWeight\":700,\"color\":\"#1f2937\",\"align\":\"center\",\"maxWidth\":1026,\"fontFamily\":\"Arial\",\"customText\":\"\"},{\"id\":\"txt_1778984717596\",\"kind\":\"text\",\"key\":\"certificate_no\",\"customText\":\"Teks Baru\",\"x\":571,\"y\":422,\"fontSize\":30,\"fontFamily\":\"Arial\",\"fontWeight\":400,\"color\":\"#1f2937\",\"align\":\"center\",\"maxWidth\":778,\"width\":778},{\"id\":\"txt_1779025479342\",\"kind\":\"text\",\"key\":\"custom\",\"customText\":\"Telah mengikuti dan dinyatakan **Lulus** dalam **Peningkatan Kompetensi Dosen Pemula  (PKDP)**  pada tanggal 21 Juli 2025 s.d 05 Agustus 2025 yang meliputi 64 JP\",\"x\":343,\"y\":870,\"fontSize\":32,\"fontFamily\":\"Arial\",\"fontWeight\":400,\"color\":\"#1f2937\",\"align\":\"center\",\"maxWidth\":1234,\"width\":1234},{\"id\":\"txt_1779025535928\",\"kind\":\"text\",\"key\":\"custom\",\"customText\":\"NIDN     :\",\"x\":649,\"y\":716,\"fontSize\":30,\"fontFamily\":\"Arial\",\"fontWeight\":400,\"color\":\"#1f2937\",\"align\":\"left\",\"maxWidth\":119,\"width\":119},{\"id\":\"txt_1779025546875\",\"kind\":\"text\",\"key\":\"nidn\",\"customText\":\"Teks Baru\",\"x\":780,\"y\":717,\"fontSize\":30,\"fontFamily\":\"Arial\",\"fontWeight\":400,\"color\":\"#1f2937\",\"align\":\"left\",\"maxWidth\":444,\"width\":444},{\"id\":\"txt_1779078105588\",\"kind\":\"text\",\"key\":\"custom\",\"customText\":\"Asal PT :\",\"x\":650,\"y\":787,\"fontSize\":30,\"fontFamily\":\"Arial\",\"fontWeight\":400,\"color\":\"#1f2937\",\"align\":\"left\",\"maxWidth\":119,\"width\":119},{\"id\":\"txt_1779078142477\",\"kind\":\"text\",\"key\":\"institution\",\"customText\":\"Teks Baru\",\"x\":780,\"y\":787,\"fontSize\":30,\"fontFamily\":\"Arial\",\"fontWeight\":400,\"color\":\"#1f2937\",\"align\":\"left\",\"maxWidth\":611,\"width\":611},{\"id\":\"signer1_group_1779155730909\",\"kind\":\"ttd_group\",\"key\":\"signer1\",\"x\":1122,\"y\":1012,\"width\":360,\"height\":290,\"fontSize\":22,\"fontFamily\":\"Arial\",\"titleGap\":38,\"spaceGap\":84,\"spaceHeight\":120,\"nameGap\":214,\"nipGap\":248},{\"id\":\"qr_1779155740124\",\"kind\":\"qr\",\"x\":314,\"y\":1068,\"width\":200,\"height\":200},{\"id\":\"sign_image_1779155768220\",\"kind\":\"sign_image\",\"key\":\"signer1\",\"x\":1151,\"y\":1083,\"width\":250,\"height\":130},{\"id\":\"cap_image_1779155783636\",\"kind\":\"cap_image\",\"key\":\"signer1\",\"x\":1028,\"y\":1055,\"width\":200,\"height\":200}]},\"page2\":{\"width\":1920,\"height\":1358,\"elements\":[{\"id\":\"signer2_group_1779090917156\",\"kind\":\"ttd_group\",\"key\":\"signer2\",\"x\":1156,\"y\":1053,\"width\":320,\"height\":289,\"fontSize\":28,\"fontFamily\":\"Arial\",\"titleGap\":0,\"spaceGap\":58,\"spaceHeight\":138,\"nameGap\":209,\"nipGap\":251},{\"id\":\"sign_image_1779155918799\",\"kind\":\"sign_image\",\"key\":\"signer2\",\"x\":1190,\"y\":1118,\"width\":220,\"height\":118}]}}', 1, 1, '2026-05-17 02:26:21', '2026-05-19 08:04:22'),
(2, 'NARASUMBER', 'narsum', '/uploads/1779699971875-966675.png', '/uploads/1779699971887-866853.png', '{\"page1\":{\"width\":1920,\"height\":1358,\"elements\":[{\"id\":\"t1\",\"kind\":\"text\",\"key\":\"full_name\",\"x\":451,\"y\":556,\"fontSize\":82,\"fontWeight\":700,\"color\":\"#1f2937\",\"align\":\"center\",\"maxWidth\":1026,\"fontFamily\":\"Arial\",\"customText\":\"\"},{\"id\":\"q1\",\"kind\":\"qr\",\"x\":342,\"y\":1120,\"width\":100,\"height\":100},{\"id\":\"g1\",\"kind\":\"ttd_group\",\"key\":\"signer1\",\"x\":1197,\"y\":932,\"width\":547,\"height\":419,\"fontSize\":21,\"fontFamily\":\"Arial\",\"titleGap\":34,\"spaceGap\":75,\"spaceHeight\":154,\"nameGap\":250,\"nipGap\":291},{\"id\":\"participant_photo_1779699992132\",\"kind\":\"participant_photo\",\"x\":486,\"y\":985,\"width\":180,\"height\":240,\"key\":\"signer1\"}]},\"page2\":{\"width\":1920,\"height\":1358,\"elements\":[{\"id\":\"g2\",\"kind\":\"ttd_group\",\"key\":\"signer2\",\"x\":1143,\"y\":1022,\"width\":487,\"height\":282,\"fontSize\":21,\"fontFamily\":\"Arial\",\"titleGap\":0,\"spaceGap\":44,\"spaceHeight\":120,\"nameGap\":178,\"nipGap\":219}]}}', 1, 1, '2026-05-25 09:06:11', '2026-05-25 09:06:56');

-- --------------------------------------------------------

--
-- Table structure for table `classes`
--

CREATE TABLE `classes` (
  `id` int(11) NOT NULL,
  `period_id` int(11) NOT NULL,
  `cohort_id` int(11) DEFAULT NULL,
  `name` varchar(100) NOT NULL,
  `phase` enum('ISC1','OJC','ISC2') NOT NULL,
  `description` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `class_members`
--

CREATE TABLE `class_members` (
  `id` int(11) NOT NULL,
  `class_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `joined_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `class_narasumber`
--

CREATE TABLE `class_narasumber` (
  `id` int(11) NOT NULL,
  `class_id` int(11) NOT NULL,
  `material_id` int(11) DEFAULT NULL,
  `narasumber_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `cohorts`
--

CREATE TABLE `cohorts` (
  `id` int(11) NOT NULL,
  `period_id` int(11) NOT NULL,
  `cohort_no` int(11) NOT NULL,
  `ojc_mode` enum('2x20','4x10') NOT NULL DEFAULT '2x20',
  `participant_target` int(11) NOT NULL DEFAULT 40,
  `created_by` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `dosen_verification_submissions`
--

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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `grades`
--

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

-- --------------------------------------------------------

--
-- Table structure for table `grade_aspects`
--

CREATE TABLE `grade_aspects` (
  `id` int(11) NOT NULL,
  `grade_id` int(11) NOT NULL,
  `aspect_id` int(11) NOT NULL,
  `score` tinyint(4) NOT NULL DEFAULT 1,
  `note` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `instruments`
--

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

--
-- Dumping data for table `instruments`
--

INSERT INTO `instruments` (`id`, `period_id`, `phase`, `title`, `description`, `max_score`, `created_by`, `created_at`) VALUES
(4, 5, 'OJC', 'Instrumen RPS dan Instrumen Penilaian', '', 100.00, 1, '2026-05-13 05:29:31'),
(5, 5, 'OJC', 'Instrumen Pembuatan Video Interaktif Bahan/Sumber Pembelajaran dan Praktik Mengajar', '', 100.00, 1, '2026-05-13 05:29:51'),
(6, 5, 'OJC', 'Instrumen Penilaian Artikel', '', 100.00, 1, '2026-05-13 05:30:14'),
(7, 5, 'OJC', 'Instrumen Penilaian Moderasi Beragama', '', 100.00, 1, '2026-05-13 05:30:32'),
(8, 5, 'ISC2', 'Instrumen Pembuatan Video Interaktif Bahan/Sumber Pembelajaran dan Praktik Mengajar', '', 100.00, 1, '2026-05-13 05:33:29'),
(9, 5, 'ISC2', 'Instrumen Penilaian Artikel', '', 100.00, 1, '2026-05-13 05:33:49');

-- --------------------------------------------------------

--
-- Table structure for table `instrument_aspects`
--

CREATE TABLE `instrument_aspects` (
  `id` int(11) NOT NULL,
  `instrument_id` int(11) NOT NULL,
  `order_no` int(11) NOT NULL DEFAULT 1,
  `aspect_name` text NOT NULL,
  `score_3` varchar(500) DEFAULT 'Baik',
  `score_2` varchar(500) DEFAULT 'Cukup',
  `score_1` varchar(500) DEFAULT 'Kurang'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `instrument_aspects`
--

INSERT INTO `instrument_aspects` (`id`, `instrument_id`, `order_no`, `aspect_name`, `score_3`, `score_2`, `score_1`) VALUES
(51, 4, 1, 'Kelengkapan Unsur RPS', 'Baik', 'Cukup', 'Kurang'),
(52, 4, 2, 'Keterkaitan antara Capaian Pembelajaran Lulusan (CPL) dengan Capaian Pembelajaran Nama Materi (CPMK)', 'Baik', 'Cukup', 'Kurang'),
(53, 4, 3, 'Rumusan kemampuan dalam CPMK menggunakan kata kerja spesifik dan operasional untuk memudahkan proses penilaian', 'Baik', 'Cukup', 'Kurang'),
(54, 4, 4, 'Rumusan CPMK harus berorientasi kepada mahasiswa atau peserta didik', 'Baik', 'Cukup', 'Kurang'),
(55, 4, 5, 'Rumusan kemampuan akhir menunjukkan ketercapaian CPMK', 'Baik', 'Cukup', 'Kurang'),
(56, 4, 6, 'Ketersediaan dan kebaruan sumber belajar', 'Baik', 'Cukup', 'Kurang'),
(57, 4, 7, 'Minimal ada tiga model/metode/ strategi pembelajaran berbeda yang digunakan', 'Baik', 'Cukup', 'Kurang'),
(58, 4, 8, 'Pengalaman belajar menggunakan paradigma pedagogi', 'Baik', 'Cukup', 'Kurang'),
(59, 4, 9, 'Integrasi moderasi beragama dalam penyusunan RPS', 'Baik', 'Cukup', 'Kurang'),
(60, 4, 10, 'Integrasi sains dan Islam dalam penyusunan RPS', 'Baik', 'Cukup', 'Kurang'),
(61, 4, 11, 'Integrasi pembelajaran dengan hasil riset', 'Baik', 'Cukup', 'Kurang'),
(62, 4, 12, 'Integrasi pembelajaran dengan hasil Pengabdian kepada masyarakat', 'Baik', 'Cukup', 'Kurang'),
(63, 4, 13, 'Kejelasan dalam pemilihan teknik penilaian', 'Baik', 'Cukup', 'Kurang'),
(64, 4, 14, 'Ada Validasi dan Verifikasi (Pengesahan)', 'Baik', 'Cukup', 'Kurang'),
(65, 4, 15, 'Kejelasan dalam penyusunan instrument penilaian', 'Baik', 'Cukup', 'Kurang'),
(66, 4, 16, 'Kesesuaian antara format penilaian dengan capaian pembelajaran', 'Baik', 'Cukup', 'Kurang'),
(67, 4, 17, 'Kisi-Kisi Penilaian Pengetahuan', 'Baik', 'Cukup', 'Kurang'),
(68, 4, 18, 'Rubrik Penilaian Keterampilan', 'Baik', 'Cukup', 'Kurang'),
(69, 4, 19, 'Rubrik Penilaian Sikap', 'Baik', 'Cukup', 'Kurang'),
(70, 4, 20, 'Ketersediaan Rencangan Penilian Harian/Formatif/Quiz', 'Baik', 'Cukup', 'Kurang'),
(71, 4, 21, 'Ketersediaan Rancangan UTS dan UAS', 'Baik', 'Cukup', 'Kurang'),
(72, 4, 22, 'Ketersediaan Soal dan Bahan Penilaian', 'Baik', 'Cukup', 'Kurang'),
(73, 4, 23, 'Soal Tes Pengetahuan', 'Baik', 'Cukup', 'Kurang'),
(74, 4, 24, 'Rubrik Penugasan', 'Baik', 'Cukup', 'Kurang'),
(75, 4, 25, 'Pengolahan Penilaian Pengetahuan', 'Baik', 'Cukup', 'Kurang'),
(76, 4, 26, 'Pengolahan niai Sikap', 'Baik', 'Cukup', 'Kurang'),
(77, 4, 27, 'Pengolahan Nilai Keterampilan', 'Baik', 'Cukup', 'Kurang'),
(78, 4, 28, 'Rancangan Remedial', 'Baik', 'Cukup', 'Kurang'),
(79, 4, 29, 'Rancangan Pengayaan', 'Baik', 'Cukup', 'Kurang'),
(80, 4, 30, 'Kumpulan/Daftar Nilai', 'Baik', 'Cukup', 'Kurang'),
(87, 5, 1, 'A.I Kualitas Tampilan - Kesesuaian gambar/video yang ditampilkan dengan materi yang disampaikan', 'Baik', 'Cukup', 'Kurang'),
(88, 5, 2, 'A.I Kualitas Tampilan - Kesesuaian ukuran gambar/video yang digunakan dengan ukuran media', 'Baik', 'Cukup', 'Kurang'),
(89, 5, 3, 'A.I Kualitas Tampilan - Kejelasan gambar/video yang ditampilkan', 'Baik', 'Cukup', 'Kurang'),
(90, 5, 4, 'A.I Kualitas Tampilan - Kejelasan gambar/video dapat mendukung proses pembelajaran', 'Baik', 'Cukup', 'Kurang'),
(91, 5, 5, 'A.II Kemudahan Penggunaan - Kemudahan pengoperasian/penggunaan media pembelajaran video interaktif', 'Baik', 'Cukup', 'Kurang'),
(92, 5, 6, 'A.II Kemudahan Penggunaan - Kemudahan dalam memilih materi yang akan dipelajari', 'Baik', 'Cukup', 'Kurang'),
(93, 5, 7, 'A.III Kejelasan Suara - Kejelasan penggunaan efek suara/musik', 'Baik', 'Cukup', 'Kurang'),
(94, 5, 8, 'A.III Kejelasan Suara - Kejelasan suara/musik membuat video menarik', 'Baik', 'Cukup', 'Kurang'),
(95, 5, 9, 'A.IV Kejelasan Teks/Keterbacaan - Pemilihan warna teks dan background kontras sehingga mudah terbaca', 'Baik', 'Cukup', 'Kurang'),
(96, 5, 10, 'A.IV Kejelasan Teks/Keterbacaan - Kesesuaian ukuran huruf dengan background', 'Baik', 'Cukup', 'Kurang'),
(97, 5, 11, 'A.IV Kejelasan Teks/Keterbacaan - Kejelasan bentuk huruf', 'Baik', 'Cukup', 'Kurang'),
(98, 5, 12, 'A.IV Kejelasan Teks/Keterbacaan - Ketepatan penggunaan huruf kapital', 'Baik', 'Cukup', 'Kurang'),
(99, 5, 13, 'A.IV Kejelasan Teks/Keterbacaan - Penggunaan teks dapat terbaca dengan jelas', 'Baik', 'Cukup', 'Kurang'),
(100, 5, 14, 'B.I Kualitas Penggunaan Bahasa - Penggunaan bahasa mengacu pada Pedoman Umum Ejaan Bahasa Indonesia (PUEBI)', 'Baik', 'Cukup', 'Kurang'),
(101, 5, 15, 'B.I Kualitas Penggunaan Bahasa - Ketepatan penggunaan dan penulisan bahasa asing', 'Baik', 'Cukup', 'Kurang'),
(102, 5, 16, 'B.I Kualitas Penggunaan Bahasa - Kejelasan kata dan istilah yang digunakan', 'Baik', 'Cukup', 'Kurang'),
(103, 5, 17, 'B.I Kualitas Penggunaan Bahasa - Penyajian kalimat dengan bahasa yang lugas dan mudah dipahami', 'Baik', 'Cukup', 'Kurang'),
(104, 5, 18, 'B.II Kesesuaian Penempatan Kalimat - Pengaturan jarak yang digunakan dalam tiap kalimat', 'Baik', 'Cukup', 'Kurang'),
(105, 5, 19, 'B.II Kesesuaian Penempatan Kalimat - Kesesuaian bentuk dan ukuran huruf yang digunakan', 'Baik', 'Cukup', 'Kurang'),
(106, 5, 20, 'B.II Kesesuaian Penempatan Kalimat - Kesesuaian penempatan kata/kalimat pada video', 'Baik', 'Cukup', 'Kurang'),
(107, 5, 21, 'C.I Penyajian Video - Kualitas tampilan tiap slide', 'Baik', 'Cukup', 'Kurang'),
(108, 5, 22, 'C.I Penyajian Video - Kualitas paduan warna background dengan jelas', 'Baik', 'Cukup', 'Kurang'),
(109, 5, 23, 'C.I Penyajian Video - Kualitas animasi dalam pergantian slide', 'Baik', 'Cukup', 'Kurang'),
(110, 5, 24, 'C.I Penyajian Video - Kualitas suara/musik video', 'Baik', 'Cukup', 'Kurang'),
(111, 5, 25, 'C.II Tata Letak - Keserasian tata letak tulisan pada video', 'Baik', 'Cukup', 'Kurang'),
(112, 5, 26, 'C.II Tata Letak - Kejelasan tampilan judul dalam setiap pokok bahasan', 'Baik', 'Cukup', 'Kurang'),
(113, 5, 27, 'C.II Tata Letak - Kesesuaian proporsi gambar dan tulisan video', 'Baik', 'Cukup', 'Kurang'),
(114, 5, 28, 'D Aspek Pengoperasian - Kemudahan untuk digunakan', 'Baik', 'Cukup', 'Kurang'),
(115, 5, 29, 'D Aspek Pengoperasian - Penyajian video sudah runtut dari materi yang mudah ke materi yang sulit', 'Baik', 'Cukup', 'Kurang'),
(116, 5, 30, 'D Aspek Pengoperasian - Kemudahan memilih materi yang akan dipelajari', 'Baik', 'Cukup', 'Kurang'),
(117, 5, 31, 'E Aspek Kemanfaatan - Penyajian video dapat mempermudah pembelajaran mahasiswa', 'Baik', 'Cukup', 'Kurang'),
(118, 5, 32, 'E Aspek Kemanfaatan - Penyajian video dapat menarik perhatian mahasiswa', 'Baik', 'Cukup', 'Kurang'),
(119, 5, 33, 'E Aspek Kemanfaatan - Penyajian video dapat membangkitkan daya tangkap belajar', 'Baik', 'Cukup', 'Kurang'),
(120, 5, 34, 'E Aspek Kemanfaatan - Penyajian musik dapat menambah minat dan motivasi belajar', 'Baik', 'Cukup', 'Kurang'),
(121, 5, 35, 'F.I Persiapan - Ketersediaan dokumen RPS', 'Baik', 'Cukup', 'Kurang'),
(122, 5, 36, 'F.I Persiapan - Ketersediaan media dan sumber belajar yang akan digunakan', 'Baik', 'Cukup', 'Kurang'),
(123, 5, 37, 'F.I Persiapan - Kesiapan pendekatan/metode/strategi pembelajaran yang akan digunakan', 'Baik', 'Cukup', 'Kurang'),
(124, 5, 38, 'F.I Persiapan - Kesiapan instrumen evaluasi pembelajaran yang akan digunakan', 'Baik', 'Cukup', 'Kurang'),
(125, 5, 39, 'F.II.1 Keterampilan Membuka Pelajaran - Mengkondisikan kesiapan kelas dan kesiapan peserta didik', 'Baik', 'Cukup', 'Kurang'),
(126, 5, 40, 'F.II.1 Keterampilan Membuka Pelajaran - Melakukan apersepsi', 'Baik', 'Cukup', 'Kurang'),
(127, 5, 41, 'F.II.1 Keterampilan Membuka Pelajaran - Membangkitkan rasa ingin tahu peserta didik/motivasi', 'Baik', 'Cukup', 'Kurang'),
(128, 5, 42, 'F.II.1 Keterampilan Membuka Pelajaran - Menyampaikan capaian pembelajaran yang ingin dicapai', 'Baik', 'Cukup', 'Kurang'),
(129, 5, 43, 'F.II.2 Pendekatan/Metode/Strategi Pembelajaran - Melaksanakan pembelajaran sesuai dengan CPMK dan karakteristik peserta didik', 'Baik', 'Cukup', 'Kurang'),
(130, 5, 44, 'F.II.2 Pendekatan/Metode/Strategi Pembelajaran - Melaksanakan pembelajaran secara runtut', 'Baik', 'Cukup', 'Kurang'),
(131, 5, 45, 'F.II.2 Pendekatan/Metode/Strategi Pembelajaran - Melaksanakan pembelajaran yang bersifat kontekstual', 'Baik', 'Cukup', 'Kurang'),
(132, 5, 46, 'F.II.2 Pendekatan/Metode/Strategi Pembelajaran - Melaksanakan pembelajaran dengan memasukkan perspektif moderasi beragama dan integrasi keilmuan (sains dan Islam) dalam pengalaman belajar peserta didik', 'Baik', 'Cukup', 'Kurang'),
(133, 5, 47, 'F.II.2 Pendekatan/Metode/Strategi Pembelajaran - Kemampuan menghidupkan suasana kelas dan menumbuhkan partisipasi aktif peserta didik', 'Baik', 'Cukup', 'Kurang'),
(134, 5, 48, 'F.II.2 Pendekatan/Metode/Strategi Pembelajaran - Melaksanakan pembelajaran sesuai dengan alokasi waktu yang direncanakan', 'Baik', 'Cukup', 'Kurang'),
(135, 5, 49, 'F.II.2 Pendekatan/Metode/Strategi Pembelajaran - Menggunakan variasi model/metode/strategi pembelajaran yang sesuai dengan capaian pembelajaran', 'Baik', 'Cukup', 'Kurang'),
(136, 5, 50, 'F.II.3 Penggunaan Media/Alat Bantu - Menunjukkan keterampilan dalam menggunakan media/alat bantu pembelajaran', 'Baik', 'Cukup', 'Kurang'),
(137, 5, 51, 'F.II.3 Penggunaan Media/Alat Bantu - Kesesuaian media/alat bantu pembelajaran yang digunakan dengan capaian pembelajaran dan materi ajar', 'Baik', 'Cukup', 'Kurang'),
(138, 5, 52, 'F.II.3 Penggunaan Media/Alat Bantu - Melibatkan peserta didik dalam pemanfaatan media/alat bantu pembelajaran', 'Baik', 'Cukup', 'Kurang'),
(139, 5, 53, 'F.II.4 Keterampilan Menutup Pelajaran - Melakukan refleksi atau membuat simpulan dengan melibatkan peserta didik', 'Baik', 'Cukup', 'Kurang'),
(140, 5, 54, 'F.II.4 Keterampilan Menutup Pelajaran - Melaksanakan tindak lanjut dengan memberikan arahan, kegiatan, atau tugas sebagai bagian remedial/pengayaan', 'Baik', 'Cukup', 'Kurang'),
(141, 5, 55, 'F.III Evaluasi Pembelajaran - Ketepatan menggunakan teknik dan instrumen penilaian', 'Baik', 'Cukup', 'Kurang'),
(142, 5, 56, 'F.III Evaluasi Pembelajaran - Kesesuaian teknik, instrumen, dan pembobotan penilaian yang digunakan dengan capaian pembelajaran', 'Baik', 'Cukup', 'Kurang'),
(143, 5, 57, 'G Kompetensi Profesional - Kemampuan menjelaskan bahan kajian secara tepat', 'Baik', 'Cukup', 'Kurang'),
(144, 5, 58, 'G Kompetensi Profesional - Kemampuan memberi contoh relevan dari konsep yang diajarkan', 'Baik', 'Cukup', 'Kurang'),
(145, 5, 59, 'G Kompetensi Profesional - Kemampuan menjelaskan keterkaitan bahan kajian yang diajarkan dengan bahan kajian lain', 'Baik', 'Cukup', 'Kurang'),
(146, 5, 60, 'G Kompetensi Profesional - Kemampuan menjelaskan keterkaitan bahan kajian yang diajarkan dengan konteks kehidupan dan isu-isu mutakhir', 'Baik', 'Cukup', 'Kurang'),
(147, 5, 61, 'G Kompetensi Profesional - Penggunaan hasil-hasil penelitian dan pengabdian untuk meningkatkan kualitas perkuliahan', 'Baik', 'Cukup', 'Kurang'),
(148, 5, 62, 'G Kompetensi Profesional - Kemampuan menggunakan beragam teknologi komunikasi', 'Baik', 'Cukup', 'Kurang'),
(149, 5, 63, 'H Kompetensi Kepribadian - Kewibawaan sebagai pribadi dosen', 'Baik', 'Cukup', 'Kurang'),
(150, 5, 64, 'H Kompetensi Kepribadian - Kearifan dalam mengambil keputusan', 'Baik', 'Cukup', 'Kurang'),
(151, 5, 65, 'H Kompetensi Kepribadian - Menjadi contoh dalam bersikap dan berperilaku', 'Baik', 'Cukup', 'Kurang'),
(152, 5, 66, 'H Kompetensi Kepribadian - Konsistensi kata dan tindakan', 'Baik', 'Cukup', 'Kurang'),
(153, 5, 67, 'H Kompetensi Kepribadian - Kemampuan mengendalikan diri dalam berbagai situasi dan kondisi', 'Baik', 'Cukup', 'Kurang'),
(154, 5, 68, 'H Kompetensi Kepribadian - Adil dalam memperlakukan mahasiswa', 'Baik', 'Cukup', 'Kurang'),
(155, 5, 69, 'H Kompetensi Kepribadian - Menunjukkan sifat terbuka terhadap respons peserta didik', 'Baik', 'Cukup', 'Kurang'),
(156, 5, 70, 'I Kompetensi Sosial - Kemampuan menyampaikan pendapat', 'Baik', 'Cukup', 'Kurang'),
(157, 5, 71, 'I Kompetensi Sosial - Kemampuan menerima kritik, saran, dan pendapat orang lain', 'Baik', 'Cukup', 'Kurang'),
(158, 5, 72, 'I Kompetensi Sosial - Mengenal dengan baik mahasiswa yang mengikuti perkuliahannya', 'Baik', 'Cukup', 'Kurang'),
(159, 5, 73, 'I Kompetensi Sosial - Mudah bergaul di kalangan sejawat, karyawan, dan mahasiswa', 'Baik', 'Cukup', 'Kurang'),
(160, 5, 74, 'I Kompetensi Sosial - Toleransi terhadap keberagaman mahasiswa', 'Baik', 'Cukup', 'Kurang'),
(161, 6, 1, 'Tema yang menarik', 'Baik', 'Cukup', 'Kurang'),
(162, 6, 2, 'Abstrak yang singkat dan komprehensif', 'Baik', 'Cukup', 'Kurang'),
(163, 6, 3, 'Pendahuluan yang meyakinkan, menunjukkan novelty dan state of art dari penelitian tersebut', 'Baik', 'Cukup', 'Kurang'),
(164, 6, 4, 'Metode penelitian secara detail', 'Baik', 'Cukup', 'Kurang'),
(165, 6, 5, 'Hasil yang argumentatif berbasiskan data yang diperoleh', 'Baik', 'Cukup', 'Kurang'),
(166, 6, 6, 'Pembahasan yang mampu mendialogkan antara hasil dengan hasil penelitian terdahulu/teori yang ada', 'Baik', 'Cukup', 'Kurang'),
(167, 6, 7, 'Simpulan dan rekomendasi hasil penelitian yang jelas', 'Baik', 'Cukup', 'Kurang'),
(168, 6, 8, 'Penggunaan aplikasi referencing yang terstandar', 'Baik', 'Cukup', 'Kurang'),
(169, 6, 9, 'Pemilihan jurnal untuk publikasi yang sesuai dengan scope dan isi karya yang ditulis', 'Baik', 'Cukup', 'Kurang'),
(170, 8, 1, 'F.I Persiapan - Ketersediaan dokumen RPS', 'Baik', 'Cukup', 'Kurang'),
(171, 8, 2, 'F.I Persiapan - Ketersediaan media dan sumber belajar yang akan digunakan', 'Baik', 'Cukup', 'Kurang'),
(172, 8, 3, 'F.I Persiapan - Kesiapan pendekatan/metode/strategi pembelajaran yang akan digunakan', 'Baik', 'Cukup', 'Kurang'),
(173, 8, 4, 'F.I Persiapan - Kesiapan instrumen evaluasi pembelajaran yang akan digunakan', 'Baik', 'Cukup', 'Kurang'),
(174, 8, 5, 'F.II.1 Keterampilan Membuka Pelajaran - Mengkondisikan kesiapan kelas dan kesiapan peserta didik', 'Baik', 'Cukup', 'Kurang'),
(175, 8, 6, 'F.II.1 Keterampilan Membuka Pelajaran - Melakukan apersepsi', 'Baik', 'Cukup', 'Kurang'),
(176, 8, 7, 'F.II.1 Keterampilan Membuka Pelajaran - Membangkitkan rasa ingin tahu peserta didik/motivasi', 'Baik', 'Cukup', 'Kurang'),
(177, 8, 8, 'F.II.1 Keterampilan Membuka Pelajaran - Menyampaikan capaian pembelajaran yang ingin dicapai', 'Baik', 'Cukup', 'Kurang'),
(178, 8, 9, 'F.II.2 Pendekatan/Metode/Strategi Pembelajaran - Melaksanakan pembelajaran sesuai dengan CPMK dan karakteristik peserta didik', 'Baik', 'Cukup', 'Kurang'),
(179, 8, 10, 'F.II.2 Pendekatan/Metode/Strategi Pembelajaran - Melaksanakan pembelajaran secara runtut', 'Baik', 'Cukup', 'Kurang'),
(180, 8, 11, 'F.II.2 Pendekatan/Metode/Strategi Pembelajaran - Melaksanakan pembelajaran yang bersifat kontekstual', 'Baik', 'Cukup', 'Kurang'),
(181, 8, 12, 'F.II.2 Pendekatan/Metode/Strategi Pembelajaran - Melaksanakan pembelajaran dengan memasukkan perspektif moderasi beragama dan integrasi keilmuan (sains dan Islam) dalam pengalaman belajar peserta didik', 'Baik', 'Cukup', 'Kurang'),
(182, 8, 13, 'F.II.2 Pendekatan/Metode/Strategi Pembelajaran - Kemampuan menghidupkan suasana kelas dan menumbuhkan partisipasi aktif peserta didik', 'Baik', 'Cukup', 'Kurang'),
(183, 8, 14, 'F.II.2 Pendekatan/Metode/Strategi Pembelajaran - Melaksanakan pembelajaran sesuai dengan alokasi waktu yang direncanakan', 'Baik', 'Cukup', 'Kurang'),
(184, 8, 15, 'F.II.2 Pendekatan/Metode/Strategi Pembelajaran - Menggunakan variasi model/metode/strategi pembelajaran yang sesuai dengan capaian pembelajaran', 'Baik', 'Cukup', 'Kurang'),
(185, 8, 16, 'F.II.3 Penggunaan Media/Alat Bantu - Menunjukkan keterampilan dalam menggunakan media/alat bantu pembelajaran', 'Baik', 'Cukup', 'Kurang'),
(186, 8, 17, 'F.II.3 Penggunaan Media/Alat Bantu - Kesesuaian media/alat bantu pembelajaran yang digunakan dengan capaian pembelajaran dan materi ajar', 'Baik', 'Cukup', 'Kurang'),
(187, 8, 18, 'F.II.3 Penggunaan Media/Alat Bantu - Melibatkan peserta didik dalam pemanfaatan media/alat bantu pembelajaran', 'Baik', 'Cukup', 'Kurang'),
(188, 8, 19, 'F.II.4 Keterampilan Menutup Pelajaran - Melakukan refleksi atau membuat simpulan dengan melibatkan peserta didik', 'Baik', 'Cukup', 'Kurang'),
(189, 8, 20, 'F.II.4 Keterampilan Menutup Pelajaran - Melaksanakan tindak lanjut dengan memberikan arahan, kegiatan, atau tugas sebagai bagian remedial/pengayaan', 'Baik', 'Cukup', 'Kurang'),
(190, 8, 21, 'F.III Evaluasi Pembelajaran - Ketepatan menggunakan teknik dan instrumen penilaian', 'Baik', 'Cukup', 'Kurang'),
(191, 8, 22, 'F.III Evaluasi Pembelajaran - Kesesuaian teknik, instrumen, dan pembobotan penilaian yang digunakan dengan capaian pembelajaran', 'Baik', 'Cukup', 'Kurang'),
(192, 8, 23, 'G Kompetensi Profesional - Kemampuan menjelaskan bahan kajian secara tepat', 'Baik', 'Cukup', 'Kurang'),
(193, 8, 24, 'G Kompetensi Profesional - Kemampuan memberi contoh relevan dari konsep yang diajarkan', 'Baik', 'Cukup', 'Kurang'),
(194, 8, 25, 'G Kompetensi Profesional - Kemampuan menjelaskan keterkaitan bahan kajian yang diajarkan dengan bahan kajian lain', 'Baik', 'Cukup', 'Kurang'),
(195, 8, 26, 'G Kompetensi Profesional - Kemampuan menjelaskan keterkaitan bahan kajian yang diajarkan dengan konteks kehidupan dan isu-isu mutakhir', 'Baik', 'Cukup', 'Kurang'),
(196, 8, 27, 'G Kompetensi Profesional - Penggunaan hasil-hasil penelitian dan pengabdian untuk meningkatkan kualitas perkuliahan', 'Baik', 'Cukup', 'Kurang'),
(197, 8, 28, 'G Kompetensi Profesional - Kemampuan menggunakan beragam teknologi komunikasi', 'Baik', 'Cukup', 'Kurang'),
(198, 8, 29, 'H Kompetensi Kepribadian - Kewibawaan sebagai pribadi dosen', 'Baik', 'Cukup', 'Kurang'),
(199, 8, 30, 'H Kompetensi Kepribadian - Kearifan dalam mengambil keputusan', 'Baik', 'Cukup', 'Kurang'),
(200, 8, 31, 'H Kompetensi Kepribadian - Menjadi contoh dalam bersikap dan berperilaku', 'Baik', 'Cukup', 'Kurang'),
(201, 8, 32, 'H Kompetensi Kepribadian - Konsistensi kata dan tindakan', 'Baik', 'Cukup', 'Kurang'),
(202, 8, 33, 'H Kompetensi Kepribadian - Kemampuan mengendalikan diri dalam berbagai situasi dan kondisi', 'Baik', 'Cukup', 'Kurang'),
(203, 8, 34, 'H Kompetensi Kepribadian - Adil dalam memperlakukan mahasiswa', 'Baik', 'Cukup', 'Kurang'),
(204, 8, 35, 'H Kompetensi Kepribadian - Menunjukkan sifat terbuka terhadap respons peserta didik', 'Baik', 'Cukup', 'Kurang'),
(205, 8, 36, 'I Kompetensi Sosial - Kemampuan menyampaikan pendapat', 'Baik', 'Cukup', 'Kurang'),
(206, 8, 37, 'I Kompetensi Sosial - Kemampuan menerima kritik, saran, dan pendapat orang lain', 'Baik', 'Cukup', 'Kurang'),
(207, 8, 38, 'I Kompetensi Sosial - Mengenal dengan baik mahasiswa yang mengikuti perkuliahannya', 'Baik', 'Cukup', 'Kurang'),
(208, 8, 39, 'I Kompetensi Sosial - Mudah bergaul di kalangan sejawat, karyawan, dan mahasiswa', 'Baik', 'Cukup', 'Kurang'),
(209, 8, 40, 'I Kompetensi Sosial - Toleransi terhadap keberagaman mahasiswa', 'Baik', 'Cukup', 'Kurang'),
(210, 9, 1, 'Tema yang menarik', 'Baik', 'Cukup', 'Kurang'),
(211, 9, 2, 'Abstrak yang singkat dan komprehensif', 'Baik', 'Cukup', 'Kurang'),
(212, 9, 3, 'Pendahuluan yang meyakinkan, menunjukkan novelty dan state of art dari penelitian tersebut', 'Baik', 'Cukup', 'Kurang'),
(213, 9, 4, 'Metode penelitian secara detail', 'Baik', 'Cukup', 'Kurang'),
(214, 9, 5, 'Hasil yang argumentatif berbasiskan data yang diperoleh', 'Baik', 'Cukup', 'Kurang'),
(215, 9, 6, 'Pembahasan yang mampu mendialogkan antara hasil dengan hasil penelitian terdahulu/teori yang ada', 'Baik', 'Cukup', 'Kurang'),
(216, 9, 7, 'Simpulan dan rekomendasi hasil penelitian yang jelas', 'Baik', 'Cukup', 'Kurang'),
(217, 9, 8, 'Penggunaan aplikasi referencing yang terstandar', 'Baik', 'Cukup', 'Kurang'),
(218, 9, 9, 'Pemilihan jurnal untuk publikasi yang sesuai dengan scope dan isi karya yang ditulis', 'Baik', 'Cukup', 'Kurang'),
(219, 7, 1, 'Peserta mencantumkan 9 kata kunci moderasi beragama', 'Baik', 'Cukup', 'Kurang'),
(220, 7, 2, 'Peserta mencantumkan quote moderasi beragama dalam media', 'Baik', 'Cukup', 'Kurang'),
(221, 7, 3, 'Quote moderasi beragama mudah dipahami masyarakat', 'Baik', 'Cukup', 'Kurang'),
(222, 7, 4, 'Quote berisi kontra isu ekstrim moderasi beragama', 'Baik', 'Cukup', 'Kurang'),
(223, 7, 5, 'Quote berisi ajakan hidup moderat', 'Baik', 'Cukup', 'Kurang'),
(224, 7, 6, 'Media berisi informasi moderasi beragama', 'Baik', 'Cukup', 'Kurang'),
(225, 7, 7, 'Jumlah respon dari komentar, like, dan viewer/penonton pada konten moderasi', 'Baik', 'Cukup', 'Kurang'),
(226, 7, 8, 'Media sosial yang digunakan: youtube, FB, IG, Tiktok, Twitter', 'Baik', 'Cukup', 'Kurang'),
(227, 7, 9, 'Kesesuaian konten dengan moderasi beragama', 'Baik', 'Cukup', 'Kurang'),
(228, 7, 10, 'Kreatifitas media/konten moderasi', 'Baik', 'Cukup', 'Kurang');

-- --------------------------------------------------------

--
-- Table structure for table `instrument_banks`
--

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

--
-- Dumping data for table `instrument_banks`
--

INSERT INTO `instrument_banks` (`id`, `period_id`, `phase`, `title`, `description`, `max_score`, `status`, `created_by`, `created_at`, `updated_at`) VALUES
(5, 5, 'OJC', 'Penyusunan RPS dan Instrumen Penilaian', 'Bank instrumen OJC untuk materi Penyusunan RPS dan Instrumen Penilaian', 100.00, 'published', 1, '2026-05-15 03:43:45', '2026-05-15 07:43:42'),
(6, 5, 'OJC', 'Pembuatan video bahan/sumber pembelajaran & video praktik mengajar', NULL, 100.00, 'published', 1, '2026-05-15 03:44:03', '2026-05-15 03:44:03'),
(7, 5, 'OJC', 'Penulisan Artikel Ilmiah', NULL, 100.00, 'published', 1, '2026-05-15 03:44:20', '2026-05-15 03:44:20'),
(8, 5, 'OJC', 'Penyusunan konten moderasi beragama pada media sosial', NULL, 100.00, 'published', 1, '2026-05-15 03:44:37', '2026-05-15 03:44:37'),
(9, 5, 'ISC2', 'Video praktik mengajar', NULL, 100.00, 'published', 1, '2026-05-15 03:44:59', '2026-05-15 03:44:59'),
(10, 5, 'ISC2', 'Artikel ilmiah siap submitted pada jurnal', NULL, 100.00, 'published', 1, '2026-05-15 03:45:16', '2026-05-15 03:45:16');

-- --------------------------------------------------------

--
-- Table structure for table `instrument_bank_aspects`
--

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

--
-- Dumping data for table `instrument_bank_aspects`
--

INSERT INTO `instrument_bank_aspects` (`id`, `bank_id`, `order_no`, `aspect_name`, `score_3`, `score_2`, `score_1`, `created_at`) VALUES
(6, 5, 1, 'Kelengkapan Unsur RPS', 'Baik', 'Cukup', 'Kurang', '2026-05-15 07:42:27'),
(7, 5, 2, 'Keterkaitan antara Capaian Pembelajaran Lulusan (CPL) dengan Capaian Pembelajaran Nama Materi (CPMK)', 'Baik', 'Cukup', 'Kurang', '2026-05-15 07:42:27'),
(8, 5, 3, 'Rumusan kemampuan dalam CPMK menggunakan kata kerja spesifik dan operasional untuk memudahkan proses penilaian', 'Baik', 'Cukup', 'Kurang', '2026-05-15 07:42:27'),
(9, 5, 4, 'Rumusan CPMK harus berorientasi kepada mahasiswa atau peserta didik', 'Baik', 'Cukup', 'Kurang', '2026-05-15 07:42:27'),
(10, 5, 5, 'Rumusan kemampuan akhir menunjukkan ketercapaian CPMK', 'Baik', 'Cukup', 'Kurang', '2026-05-15 07:42:27'),
(11, 5, 6, 'Ketersediaan dan kebaruan sumber belajar', 'Baik', 'Cukup', 'Kurang', '2026-05-15 07:42:27'),
(12, 5, 7, 'Minimal ada tiga model/metode/ strategi pembelajaran berbeda yang digunakan', 'Baik', 'Cukup', 'Kurang', '2026-05-15 07:42:27'),
(13, 5, 8, 'Pengalaman belajar menggunakan paradigma pedagogi', 'Baik', 'Cukup', 'Kurang', '2026-05-15 07:42:27'),
(14, 5, 9, 'Integrasi moderasi beragama dalam penyusunan RPS', 'Baik', 'Cukup', 'Kurang', '2026-05-15 07:42:27'),
(15, 5, 10, 'Integrasi sains dan Islam dalam penyusunan RPS', 'Baik', 'Cukup', 'Kurang', '2026-05-15 07:42:27'),
(16, 5, 11, 'Integrasi pembelajaran dengan hasil riset', 'Baik', 'Cukup', 'Kurang', '2026-05-15 07:42:27'),
(17, 5, 12, 'Integrasi pembelajaran dengan hasil Pengabdian kepada masyarakat', 'Baik', 'Cukup', 'Kurang', '2026-05-15 07:42:27'),
(18, 5, 13, 'Kejelasan dalam pemilihan teknik penilaian', 'Baik', 'Cukup', 'Kurang', '2026-05-15 07:42:27'),
(19, 5, 14, 'Ada Validasi dan Verifikasi (Pengesahan)', 'Baik', 'Cukup', 'Kurang', '2026-05-15 07:42:27'),
(20, 5, 15, 'Kejelasan dalam penyusunan instrument penilaian', 'Baik', 'Cukup', 'Kurang', '2026-05-15 07:42:27'),
(21, 5, 16, 'Kesesuaian antara format penilaian dengan capaian pembelajaran', 'Baik', 'Cukup', 'Kurang', '2026-05-15 07:42:27'),
(22, 5, 17, 'Kisi-Kisi Penilaian Pengetahuan', 'Baik', 'Cukup', 'Kurang', '2026-05-15 07:42:27'),
(23, 5, 18, 'Rubrik Penilaian Keterampilan', 'Baik', 'Cukup', 'Kurang', '2026-05-15 07:42:27'),
(24, 5, 19, 'Rubrik Penilaian Sikap', 'Baik', 'Cukup', 'Kurang', '2026-05-15 07:42:27'),
(25, 5, 20, 'Ketersediaan Rencangan Penilian Harian/Formatif/Quiz', 'Baik', 'Cukup', 'Kurang', '2026-05-15 07:42:27'),
(26, 5, 21, 'Ketersediaan Rancangan UTS dan UAS', 'Baik', 'Cukup', 'Kurang', '2026-05-15 07:42:27'),
(27, 5, 22, 'Ketersediaan Soal dan Bahan Penilaian', 'Baik', 'Cukup', 'Kurang', '2026-05-15 07:42:27'),
(28, 5, 23, 'Soal Tes Pengetahuan', 'Baik', 'Cukup', 'Kurang', '2026-05-15 07:42:27'),
(29, 5, 24, 'Rubrik Penugasan', 'Baik', 'Cukup', 'Kurang', '2026-05-15 07:42:27'),
(30, 5, 25, 'Pengolahan Penilaian Pengetahuan', 'Baik', 'Cukup', 'Kurang', '2026-05-15 07:42:27'),
(31, 5, 26, 'Pengolahan niai Sikap', 'Baik', 'Cukup', 'Kurang', '2026-05-15 07:42:27'),
(32, 5, 27, 'Pengolahan Nilai Keterampilan', 'Baik', 'Cukup', 'Kurang', '2026-05-15 07:42:27'),
(33, 5, 28, 'Rancangan Remedial', 'Baik', 'Cukup', 'Kurang', '2026-05-15 07:42:27'),
(34, 5, 29, 'Rancangan Pengayaan', 'Baik', 'Cukup', 'Kurang', '2026-05-15 07:42:27'),
(35, 5, 30, 'Kumpulan/Daftar Nilai', 'Baik', 'Cukup', 'Kurang', '2026-05-15 07:42:27'),
(42, 6, 1, 'A.I Kualitas Tampilan - Kesesuaian gambar/video yang ditampilkan dengan materi yang disampaikan', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(43, 6, 2, 'A.I Kualitas Tampilan - Kesesuaian ukuran gambar/video yang digunakan dengan ukuran media', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(44, 6, 3, 'A.I Kualitas Tampilan - Kejelasan gambar/video yang ditampilkan', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(45, 6, 4, 'A.I Kualitas Tampilan - Kejelasan gambar/video dapat mendukung proses pembelajaran', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(46, 6, 5, 'A.II Kemudahan Penggunaan - Kemudahan pengoperasian/penggunaan media pembelajaran video interaktif', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(47, 6, 6, 'A.II Kemudahan Penggunaan - Kemudahan dalam memilih materi yang akan dipelajari', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(48, 6, 7, 'A.III Kejelasan Suara - Kejelasan penggunaan efek suara/musik', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(49, 6, 8, 'A.III Kejelasan Suara - Kejelasan suara/musik membuat video menarik', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(50, 6, 9, 'A.IV Kejelasan Teks/Keterbacaan - Pemilihan warna teks dan background kontras sehingga mudah terbaca', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(51, 6, 10, 'A.IV Kejelasan Teks/Keterbacaan - Kesesuaian ukuran huruf dengan background', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(52, 6, 11, 'A.IV Kejelasan Teks/Keterbacaan - Kejelasan bentuk huruf', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(53, 6, 12, 'A.IV Kejelasan Teks/Keterbacaan - Ketepatan penggunaan huruf kapital', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(54, 6, 13, 'A.IV Kejelasan Teks/Keterbacaan - Penggunaan teks dapat terbaca dengan jelas', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(55, 6, 14, 'B.I Kualitas Penggunaan Bahasa - Penggunaan bahasa mengacu pada Pedoman Umum Ejaan Bahasa Indonesia (PUEBI)', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(56, 6, 15, 'B.I Kualitas Penggunaan Bahasa - Ketepatan penggunaan dan penulisan bahasa asing', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(57, 6, 16, 'B.I Kualitas Penggunaan Bahasa - Kejelasan kata dan istilah yang digunakan', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(58, 6, 17, 'B.I Kualitas Penggunaan Bahasa - Penyajian kalimat dengan bahasa yang lugas dan mudah dipahami', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(59, 6, 18, 'B.II Kesesuaian Penempatan Kalimat - Pengaturan jarak yang digunakan dalam tiap kalimat', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(60, 6, 19, 'B.II Kesesuaian Penempatan Kalimat - Kesesuaian bentuk dan ukuran huruf yang digunakan', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(61, 6, 20, 'B.II Kesesuaian Penempatan Kalimat - Kesesuaian penempatan kata/kalimat pada video', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(62, 6, 21, 'C.I Penyajian Video - Kualitas tampilan tiap slide', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(63, 6, 22, 'C.I Penyajian Video - Kualitas paduan warna background dengan jelas', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(64, 6, 23, 'C.I Penyajian Video - Kualitas animasi dalam pergantian slide', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(65, 6, 24, 'C.I Penyajian Video - Kualitas suara/musik video', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(66, 6, 25, 'C.II Tata Letak - Keserasian tata letak tulisan pada video', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(67, 6, 26, 'C.II Tata Letak - Kejelasan tampilan judul dalam setiap pokok bahasan', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(68, 6, 27, 'C.II Tata Letak - Kesesuaian proporsi gambar dan tulisan video', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(69, 6, 28, 'D Aspek Pengoperasian - Kemudahan untuk digunakan', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(70, 6, 29, 'D Aspek Pengoperasian - Penyajian video sudah runtut dari materi yang mudah ke materi yang sulit', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(71, 6, 30, 'D Aspek Pengoperasian - Kemudahan memilih materi yang akan dipelajari', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(72, 6, 31, 'E Aspek Kemanfaatan - Penyajian video dapat mempermudah pembelajaran mahasiswa', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(73, 6, 32, 'E Aspek Kemanfaatan - Penyajian video dapat menarik perhatian mahasiswa', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(74, 6, 33, 'E Aspek Kemanfaatan - Penyajian video dapat membangkitkan daya tangkap belajar', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(75, 6, 34, 'E Aspek Kemanfaatan - Penyajian musik dapat menambah minat dan motivasi belajar', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(76, 6, 35, 'F.I Persiapan - Ketersediaan dokumen RPS', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(77, 6, 36, 'F.I Persiapan - Ketersediaan media dan sumber belajar yang akan digunakan', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(78, 6, 37, 'F.I Persiapan - Kesiapan pendekatan/metode/strategi pembelajaran yang akan digunakan', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(79, 6, 38, 'F.I Persiapan - Kesiapan instrumen evaluasi pembelajaran yang akan digunakan', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(80, 6, 39, 'F.II.1 Keterampilan Membuka Pelajaran - Mengkondisikan kesiapan kelas dan kesiapan peserta didik', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(81, 6, 40, 'F.II.1 Keterampilan Membuka Pelajaran - Melakukan apersepsi', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(82, 6, 41, 'F.II.1 Keterampilan Membuka Pelajaran - Membangkitkan rasa ingin tahu peserta didik/motivasi', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(83, 6, 42, 'F.II.1 Keterampilan Membuka Pelajaran - Menyampaikan capaian pembelajaran yang ingin dicapai', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(84, 6, 43, 'F.II.2 Pendekatan/Metode/Strategi Pembelajaran - Melaksanakan pembelajaran sesuai dengan CPMK dan karakteristik peserta didik', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(85, 6, 44, 'F.II.2 Pendekatan/Metode/Strategi Pembelajaran - Melaksanakan pembelajaran secara runtut', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(86, 6, 45, 'F.II.2 Pendekatan/Metode/Strategi Pembelajaran - Melaksanakan pembelajaran yang bersifat kontekstual', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(87, 6, 46, 'F.II.2 Pendekatan/Metode/Strategi Pembelajaran - Melaksanakan pembelajaran dengan memasukkan perspektif moderasi beragama dan integrasi keilmuan (sains dan Islam) dalam pengalaman belajar peserta didik', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(88, 6, 47, 'F.II.2 Pendekatan/Metode/Strategi Pembelajaran - Kemampuan menghidupkan suasana kelas dan menumbuhkan partisipasi aktif peserta didik', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(89, 6, 48, 'F.II.2 Pendekatan/Metode/Strategi Pembelajaran - Melaksanakan pembelajaran sesuai dengan alokasi waktu yang direncanakan', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(90, 6, 49, 'F.II.2 Pendekatan/Metode/Strategi Pembelajaran - Menggunakan variasi model/metode/strategi pembelajaran yang sesuai dengan capaian pembelajaran', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(91, 6, 50, 'F.II.3 Penggunaan Media/Alat Bantu - Menunjukkan keterampilan dalam menggunakan media/alat bantu pembelajaran', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(92, 6, 51, 'F.II.3 Penggunaan Media/Alat Bantu - Kesesuaian media/alat bantu pembelajaran yang digunakan dengan capaian pembelajaran dan materi ajar', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(93, 6, 52, 'F.II.3 Penggunaan Media/Alat Bantu - Melibatkan peserta didik dalam pemanfaatan media/alat bantu pembelajaran', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(94, 6, 53, 'F.II.4 Keterampilan Menutup Pelajaran - Melakukan refleksi atau membuat simpulan dengan melibatkan peserta didik', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(95, 6, 54, 'F.II.4 Keterampilan Menutup Pelajaran - Melaksanakan tindak lanjut dengan memberikan arahan, kegiatan, atau tugas sebagai bagian remedial/pengayaan', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(96, 6, 55, 'F.III Evaluasi Pembelajaran - Ketepatan menggunakan teknik dan instrumen penilaian', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(97, 6, 56, 'F.III Evaluasi Pembelajaran - Kesesuaian teknik, instrumen, dan pembobotan penilaian yang digunakan dengan capaian pembelajaran', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(98, 6, 57, 'G Kompetensi Profesional - Kemampuan menjelaskan bahan kajian secara tepat', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(99, 6, 58, 'G Kompetensi Profesional - Kemampuan memberi contoh relevan dari konsep yang diajarkan', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(100, 6, 59, 'G Kompetensi Profesional - Kemampuan menjelaskan keterkaitan bahan kajian yang diajarkan dengan bahan kajian lain', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(101, 6, 60, 'G Kompetensi Profesional - Kemampuan menjelaskan keterkaitan bahan kajian yang diajarkan dengan konteks kehidupan dan isu-isu mutakhir', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(102, 6, 61, 'G Kompetensi Profesional - Penggunaan hasil-hasil penelitian dan pengabdian untuk meningkatkan kualitas perkuliahan', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(103, 6, 62, 'G Kompetensi Profesional - Kemampuan menggunakan beragam teknologi komunikasi', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(104, 6, 63, 'H Kompetensi Kepribadian - Kewibawaan sebagai pribadi dosen', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(105, 6, 64, 'H Kompetensi Kepribadian - Kearifan dalam mengambil keputusan', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(106, 6, 65, 'H Kompetensi Kepribadian - Menjadi contoh dalam bersikap dan berperilaku', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(107, 6, 66, 'H Kompetensi Kepribadian - Konsistensi kata dan tindakan', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(108, 6, 67, 'H Kompetensi Kepribadian - Kemampuan mengendalikan diri dalam berbagai situasi dan kondisi', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(109, 6, 68, 'H Kompetensi Kepribadian - Adil dalam memperlakukan mahasiswa', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(110, 6, 69, 'H Kompetensi Kepribadian - Menunjukkan sifat terbuka terhadap respons peserta didik', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(111, 6, 70, 'I Kompetensi Sosial - Kemampuan menyampaikan pendapat', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(112, 6, 71, 'I Kompetensi Sosial - Kemampuan menerima kritik, saran, dan pendapat orang lain', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(113, 6, 72, 'I Kompetensi Sosial - Mengenal dengan baik mahasiswa yang mengikuti perkuliahannya', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(114, 6, 73, 'I Kompetensi Sosial - Mudah bergaul di kalangan sejawat, karyawan, dan mahasiswa', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(115, 6, 74, 'I Kompetensi Sosial - Toleransi terhadap keberagaman mahasiswa', 'Baik', 'Cukup', 'Kurang', '2026-05-15 08:29:12'),
(116, 7, 1, 'Tema yang menarik', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:03:27'),
(117, 7, 2, 'Abstrak yang singkat dan komprehensif', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:03:27'),
(118, 7, 3, 'Pendahuluan yang meyakinkan, menunjukkan novelty dan state of art dari penelitian tersebut', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:03:27'),
(119, 7, 4, 'Metode penelitian secara detail', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:03:27'),
(120, 7, 5, 'Hasil yang argumentatif berbasiskan data yang diperoleh', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:03:27'),
(121, 7, 6, 'Pembahasan yang mampu mendialogkan antara hasil dengan hasil penelitian terdahulu/teori yang ada', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:03:27'),
(122, 7, 7, 'Simpulan dan rekomendasi hasil penelitian yang jelas', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:03:27'),
(123, 7, 8, 'Penggunaan aplikasi referencing yang terstandar', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:03:27'),
(124, 7, 9, 'Pemilihan jurnal untuk publikasi yang sesuai dengan scope dan isi karya yang ditulis', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:03:27'),
(125, 9, 1, 'F.I Persiapan - Ketersediaan dokumen RPS', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:09:43'),
(126, 9, 2, 'F.I Persiapan - Ketersediaan media dan sumber belajar yang akan digunakan', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:09:43'),
(127, 9, 3, 'F.I Persiapan - Kesiapan pendekatan/metode/strategi pembelajaran yang akan digunakan', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:09:43'),
(128, 9, 4, 'F.I Persiapan - Kesiapan instrumen evaluasi pembelajaran yang akan digunakan', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:09:43'),
(129, 9, 5, 'F.II.1 Keterampilan Membuka Pelajaran - Mengkondisikan kesiapan kelas dan kesiapan peserta didik', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:09:43'),
(130, 9, 6, 'F.II.1 Keterampilan Membuka Pelajaran - Melakukan apersepsi', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:09:43'),
(131, 9, 7, 'F.II.1 Keterampilan Membuka Pelajaran - Membangkitkan rasa ingin tahu peserta didik/motivasi', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:09:43'),
(132, 9, 8, 'F.II.1 Keterampilan Membuka Pelajaran - Menyampaikan capaian pembelajaran yang ingin dicapai', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:09:43'),
(133, 9, 9, 'F.II.2 Pendekatan/Metode/Strategi Pembelajaran - Melaksanakan pembelajaran sesuai dengan CPMK dan karakteristik peserta didik', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:09:43'),
(134, 9, 10, 'F.II.2 Pendekatan/Metode/Strategi Pembelajaran - Melaksanakan pembelajaran secara runtut', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:09:43'),
(135, 9, 11, 'F.II.2 Pendekatan/Metode/Strategi Pembelajaran - Melaksanakan pembelajaran yang bersifat kontekstual', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:09:43'),
(136, 9, 12, 'F.II.2 Pendekatan/Metode/Strategi Pembelajaran - Melaksanakan pembelajaran dengan memasukkan perspektif moderasi beragama dan integrasi keilmuan (sains dan Islam) dalam pengalaman belajar peserta didik', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:09:43'),
(137, 9, 13, 'F.II.2 Pendekatan/Metode/Strategi Pembelajaran - Kemampuan menghidupkan suasana kelas dan menumbuhkan partisipasi aktif peserta didik', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:09:43'),
(138, 9, 14, 'F.II.2 Pendekatan/Metode/Strategi Pembelajaran - Melaksanakan pembelajaran sesuai dengan alokasi waktu yang direncanakan', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:09:43'),
(139, 9, 15, 'F.II.2 Pendekatan/Metode/Strategi Pembelajaran - Menggunakan variasi model/metode/strategi pembelajaran yang sesuai dengan capaian pembelajaran', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:09:43'),
(140, 9, 16, 'F.II.3 Penggunaan Media/Alat Bantu - Menunjukkan keterampilan dalam menggunakan media/alat bantu pembelajaran', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:09:43'),
(141, 9, 17, 'F.II.3 Penggunaan Media/Alat Bantu - Kesesuaian media/alat bantu pembelajaran yang digunakan dengan capaian pembelajaran dan materi ajar', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:09:43'),
(142, 9, 18, 'F.II.3 Penggunaan Media/Alat Bantu - Melibatkan peserta didik dalam pemanfaatan media/alat bantu pembelajaran', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:09:43'),
(143, 9, 19, 'F.II.4 Keterampilan Menutup Pelajaran - Melakukan refleksi atau membuat simpulan dengan melibatkan peserta didik', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:09:43'),
(144, 9, 20, 'F.II.4 Keterampilan Menutup Pelajaran - Melaksanakan tindak lanjut dengan memberikan arahan, kegiatan, atau tugas sebagai bagian remedial/pengayaan', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:09:43'),
(145, 9, 21, 'F.III Evaluasi Pembelajaran - Ketepatan menggunakan teknik dan instrumen penilaian', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:09:43'),
(146, 9, 22, 'F.III Evaluasi Pembelajaran - Kesesuaian teknik, instrumen, dan pembobotan penilaian yang digunakan dengan capaian pembelajaran', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:09:43'),
(147, 9, 23, 'G Kompetensi Profesional - Kemampuan menjelaskan bahan kajian secara tepat', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:09:43'),
(148, 9, 24, 'G Kompetensi Profesional - Kemampuan memberi contoh relevan dari konsep yang diajarkan', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:09:43'),
(149, 9, 25, 'G Kompetensi Profesional - Kemampuan menjelaskan keterkaitan bahan kajian yang diajarkan dengan bahan kajian lain', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:09:43'),
(150, 9, 26, 'G Kompetensi Profesional - Kemampuan menjelaskan keterkaitan bahan kajian yang diajarkan dengan konteks kehidupan dan isu-isu mutakhir', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:09:43'),
(151, 9, 27, 'G Kompetensi Profesional - Penggunaan hasil-hasil penelitian dan pengabdian untuk meningkatkan kualitas perkuliahan', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:09:43'),
(152, 9, 28, 'G Kompetensi Profesional - Kemampuan menggunakan beragam teknologi komunikasi', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:09:43'),
(153, 9, 29, 'H Kompetensi Kepribadian - Kewibawaan sebagai pribadi dosen', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:09:43'),
(154, 9, 30, 'H Kompetensi Kepribadian - Kearifan dalam mengambil keputusan', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:09:43'),
(155, 9, 31, 'H Kompetensi Kepribadian - Menjadi contoh dalam bersikap dan berperilaku', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:09:43'),
(156, 9, 32, 'H Kompetensi Kepribadian - Konsistensi kata dan tindakan', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:09:43'),
(157, 9, 33, 'H Kompetensi Kepribadian - Kemampuan mengendalikan diri dalam berbagai situasi dan kondisi', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:09:43'),
(158, 9, 34, 'H Kompetensi Kepribadian - Adil dalam memperlakukan mahasiswa', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:09:43'),
(159, 9, 35, 'H Kompetensi Kepribadian - Menunjukkan sifat terbuka terhadap respons peserta didik', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:09:43'),
(160, 9, 36, 'I Kompetensi Sosial - Kemampuan menyampaikan pendapat', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:09:43'),
(161, 9, 37, 'I Kompetensi Sosial - Kemampuan menerima kritik, saran, dan pendapat orang lain', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:09:43'),
(162, 9, 38, 'I Kompetensi Sosial - Mengenal dengan baik mahasiswa yang mengikuti perkuliahannya', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:09:43'),
(163, 9, 39, 'I Kompetensi Sosial - Mudah bergaul di kalangan sejawat, karyawan, dan mahasiswa', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:09:43'),
(164, 9, 40, 'I Kompetensi Sosial - Toleransi terhadap keberagaman mahasiswa', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:09:43'),
(165, 10, 1, 'Tema yang menarik', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:17:22'),
(166, 10, 2, 'Abstrak yang singkat dan komprehensif', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:17:22'),
(167, 10, 3, 'Pendahuluan yang meyakinkan, menunjukkan novelty dan state of art dari penelitian tersebut', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:17:22'),
(168, 10, 4, 'Metode penelitian secara detail', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:17:22'),
(169, 10, 5, 'Hasil yang argumentatif berbasiskan data yang diperoleh', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:17:22'),
(170, 10, 6, 'Pembahasan yang mampu mendialogkan antara hasil dengan hasil penelitian terdahulu/teori yang ada', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:17:22'),
(171, 10, 7, 'Simpulan dan rekomendasi hasil penelitian yang jelas', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:17:22'),
(172, 10, 8, 'Penggunaan aplikasi referencing yang terstandar', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:17:22'),
(173, 10, 9, 'Pemilihan jurnal untuk publikasi yang sesuai dengan scope dan isi karya yang ditulis', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:17:22'),
(174, 8, 1, 'Peserta mencantumkan 9 kata kunci moderasi beragama', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:21:13'),
(175, 8, 2, 'Peserta mencantumkan quote moderasi beragama dalam media', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:21:13'),
(176, 8, 3, 'Quote moderasi beragama mudah dipahami masyarakat', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:21:13'),
(177, 8, 4, 'Quote berisi kontra isu ekstrim moderasi beragama', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:21:13'),
(178, 8, 5, 'Quote berisi ajakan hidup moderat', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:21:13'),
(179, 8, 6, 'Media berisi informasi moderasi beragama', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:21:13'),
(180, 8, 7, 'Jumlah respon dari komentar, like, dan viewer/penonton pada konten moderasi', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:21:13'),
(181, 8, 8, 'Media sosial yang digunakan: youtube, FB, IG, Tiktok, Twitter', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:21:13'),
(182, 8, 9, 'Kesesuaian konten dengan moderasi beragama', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:21:13'),
(183, 8, 10, 'Kreatifitas media/konten moderasi', 'Baik', 'Cukup', 'Kurang', '2026-05-15 09:21:13');

-- --------------------------------------------------------

--
-- Table structure for table `materials`
--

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

-- --------------------------------------------------------

--
-- Table structure for table `mcq_answers`
--

CREATE TABLE `mcq_answers` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `task_id` int(11) NOT NULL,
  `question_id` int(11) NOT NULL,
  `answer` enum('a','b','c','d') NOT NULL,
  `is_correct` tinyint(1) DEFAULT 0,
  `answered_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `narasumber_submissions`
--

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

-- --------------------------------------------------------

--
-- Table structure for table `password_reset_tokens`
--

CREATE TABLE `password_reset_tokens` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `token_hash` varchar(64) NOT NULL,
  `expires_at` datetime NOT NULL,
  `used_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `payment_submissions`
--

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

-- --------------------------------------------------------

--
-- Table structure for table `periods`
--

CREATE TABLE `periods` (
  `id` int(11) NOT NULL,
  `year` year(4) NOT NULL,
  `label` varchar(100) NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `periods`
--

INSERT INTO `periods` (`id`, `year`, `label`, `is_active`, `created_at`) VALUES
(5, '2026', 'Angkatan 2026', 1, '2026-05-13 05:22:46'),
(7, '2025', 'Angkatan 2025', 0, '2026-05-25 07:51:08');

-- --------------------------------------------------------

--
-- Table structure for table `profiles`
--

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

--
-- Dumping data for table `profiles`
--

INSERT INTO `profiles` (`id`, `user_id`, `full_name_with_title`, `full_name_without_title`, `nip`, `nuptk`, `institution`, `department`, `phone`, `address`, `bio`, `selected_class_id`, `class_selection_locked`, `avatar_url`, `created_at`, `updated_at`, `gender`, `nik`, `nidn`, `birthplace`, `birthdate`, `unit_kerja`, `city`, `province`, `employee_status`, `sk_file`, `tmt_sk_dosen`, `functional_title`, `functional_title_file`, `diploma_file`, `golongan`, `npwp`, `is_complete`, `rekening_no`, `rekening_name`, `bank_name`, `cv_file`, `rekening_file`) VALUES
(1, 1, NULL, NULL, NULL, NULL, 'Lembaga PKDP Pusat', NULL, NULL, NULL, 'Super Administrator PKDP', NULL, 0, NULL, '2026-05-11 02:03:36', '2026-05-11 02:03:36', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, NULL, NULL),
(6, 6, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0, NULL, '2026-05-11 14:07:33', '2026-05-11 14:07:33', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 0, NULL, NULL, NULL, NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `public_documents`
--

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

--
-- Dumping data for table `public_documents`
--

INSERT INTO `public_documents` (`id`, `title`, `description`, `doc_type`, `file_path`, `is_published`, `created_by`, `created_at`, `updated_at`) VALUES
(3, 'LOGIN_LOGO_INSTANSI', 'Asset logo instansi untuk halaman login', 'NEWS', '1778938665971-810834.png', 1, 1, '2026-05-16 13:37:45', '2026-05-16 13:37:45');

-- --------------------------------------------------------

--
-- Table structure for table `questions`
--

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

-- --------------------------------------------------------

--
-- Table structure for table `question_banks`
--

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

--
-- Dumping data for table `question_banks`
--

INSERT INTO `question_banks` (`id`, `period_id`, `phase`, `title`, `description`, `status`, `created_by`, `created_at`, `updated_at`) VALUES
(3, 5, 'ISC1', 'Pre-Test', NULL, 'published', 1, '2026-05-15 03:42:04', '2026-05-15 03:42:04'),
(4, 5, 'ISC1', 'Post-Test', NULL, 'published', 1, '2026-05-15 03:42:15', '2026-05-15 03:42:49');

-- --------------------------------------------------------

--
-- Table structure for table `question_bank_items`
--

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

--
-- Dumping data for table `question_bank_items`
--

INSERT INTO `question_bank_items` (`id`, `bank_id`, `order_no`, `question_text`, `image_url`, `option_a`, `option_b`, `option_c`, `option_d`, `correct_answer`, `created_at`) VALUES
(2, 3, 1, 'Pengembangan kurikulum dan pembelajaran  mengacu pada komponen ', '/uploads/1778824500973-244968.png', '1, 2, 3, dan 4', '3, 4, 5, dan 6', '1, 2, 5, dan 8', '2, 3, 4, dan 8', 'b', '2026-05-15 05:55:00'),
(3, 3, 2, 'Yang termasuk pada contoh rumusan materi faktual adalah ', '/uploads/1778824534747-102125.png', '1', '2', '3', '4', 'a', '2026-05-15 05:55:34'),
(4, 3, 3, 'Yang termasuk pada contoh rumusan materi konseptual adalah ', '/uploads/1778825324892-304664.png', '1', '2', '3', '4', 'b', '2026-05-15 06:08:44'),
(5, 3, 4, 'Yang termasuk pada contoh rumusan materi prosedural adalah', '/uploads/1778825373227-487319.png', '1 dan 2', '2 dan 3', 'Hanya 3', '1, 2, dan 3', 'c', '2026-05-15 06:09:33'),
(6, 3, 5, 'Mahasiswa diberi kesempatan  untuk menyingkap atau mencari tahu tentang suatu permasalahan atau sesuatu yang sebenarnya ada namun belum mengemuka dan menemukan solusinya berdasarkan hasil pengolahan informasi yang dicari dan dikumpulkannya sendiri. Hal ini  termasuk pada ', NULL, 'Model Penyingkapan (Discovery Learning)', 'Model Penemuan (Inquiry Laearing)', 'Model Berbasis Masalah (Problem Based Learning/PBL)', 'Model Berbasis Proyek (Project- Based Learning/PjBL)', 'a', '2026-05-15 06:10:25'),
(7, 3, 6, 'Kegiatan belajar yang melibatkan secara maksimal seluruh kemampuan mahasiswa untuk mencari dan menyelidiki secara sistemik, kritis, logis, dan analisis sehingga mereka dapat merumuskan sendiri penemuannya. Pembelajaran ini menggunakan', NULL, 'Model Penyingkapan (Discovery Learning)', 'Model Penemuan (Inquiry Laearing)', 'Model Berbasis Masalah (Problem Based Learning/PBL)', 'Model Berbasis Proyek (Project- Based Learning/PjBL)', 'b', '2026-05-15 06:11:06'),
(8, 3, 7, 'Model pembelajaran ini bertujuan mendorong mahasiswa untuk belajar melalui berbagai permasalahan nyata dalam kehidupan sehari-hari, atau permasalahan yang dikaitkan dengan pengetahuan yang telah atau akan dipelajarinya. Pembelajaran ini menggunakan', NULL, 'Model Penyingkapan (Discovery Learning)', 'Model Penemuan (Inquiry Laearing)', 'Model Berbasis Masalah (Problem Based Learning/PBL)', 'Model Berbasis Proyek (Project- Based Learning/PjBL)', 'c', '2026-05-15 06:11:41'),
(9, 3, 8, 'Model pembelajaran yang dapat digunakan untuk menerapkan pengetahuan yang sudah dimiliki, melatih berbagai keterampilan berpikir, sikap, dan keterampilan konkret, disebut dengan', NULL, 'Model Penyingkapan (Discovery Learning)', 'Model Penemuan (Inquiry Laearing)', 'Model Berbasis Masalah (Problem Based Learning/PBL)', 'Model Berbasis Proyek (Project- Based Learning/PjBL)', 'd', '2026-05-15 06:12:20'),
(10, 3, 9, 'Penilaian sikap dapat dilakukan dengan teknik', NULL, 'Penilaian diri, test, angket', 'Penilaian diri, penilaian antar teman, jurnal', 'Proyek, angket, test tertulis', 'Test lisan, penilaian diri, dan jurnal', 'b', '2026-05-15 06:12:59'),
(11, 3, 10, 'Penilaian pengetahuan dapat dilakukan dengan teknik', NULL, 'Test tertulis, test lisan, penugasan', 'Penilaian diri, penilaian antar teman, jurnal', 'Proyek, angket, test tertulis', 'Test lisan, penilaian diri, dan jurnal', 'a', '2026-05-15 06:13:30'),
(12, 3, 11, 'Penilaian keterampilan dapat dilakukan dengan teknik', NULL, 'Test tertulis, test lisan, penugasan', 'Penilaian diri, penilaian antar teman, jurnal', 'Produk, proyek, dan portofolio', 'Test lisan, penilaian diri, dan jurnal', 'c', '2026-05-15 06:14:06'),
(13, 3, 12, 'Yang tidak termasuk komponen RPS adalah ', NULL, 'Capaian Pembelajaran Mata Kuliah', 'Kemampuan Akhir', 'Materi', 'Analisis hasil perkuliahan', 'd', '2026-05-15 06:14:41'),
(14, 3, 13, 'Capaian Pembelajaran Mata Kuliah meliputi ', NULL, 'Unsur sikap, keterampilan umum, keterampilan khusus, dan pengetahuan.', 'Unsur sikap, keterampilan khusus, Pengetahuan, dan desain pembelajaran', 'Unsur sikap, keterampilan umum, keterampilan khusus, dan penugasan.', 'Unsur sikap, keterampilan khusus, Pengetahuan, dan kemampuan akhir', 'a', '2026-05-15 06:15:19'),
(15, 3, 14, 'Dalam RPS terdapat unsur pengalaman belajar, yaitu:', NULL, 'Takaran waktu yang menyatakan beban belajar dalam satuan SKS (satuan kredit semester', 'penciri yang dapat menunjukkan pencapaian kemampuan yang dicanangkan, meliputi: kognitif, afektif dan psikomotor.', 'Kegiatan yang harus dilakukan oleh mahasiswa yang dirancang oleh dosen agar yang bersangkutan memiliki kemampuan yang telah ditetapkan', 'Rumusan kemampuan di bidang kognitif, psikomotorik, dan afektif diusahakan lengkap dan utuh', 'c', '2026-05-15 06:15:57'),
(16, 3, 15, 'Mahasiswa mampu menderivasikan teori keislaman pada landasan filosofis struktur keilmuan. Rumusan ini termasuk pada CPMK unsur', NULL, 'Pengetahuan', 'Keterampilan', 'Sikap', 'Tata Nilai', 'a', '2026-05-15 06:16:38'),
(17, 3, 16, 'Dalam artikel ilmiah, biasanya disajikan latar belakang penelitian, keunikan dari penelitian, tinjauan pustaka, dan juga keaslian penelitian (research gap).  Hal ini termasuk pada unsur', NULL, 'Metode', 'Pendahuluan', 'Hasil Penelitian', 'Pembahasan', 'b', '2026-05-15 06:17:36'),
(18, 3, 17, 'Subjek penelitian, variabel penelitian, teknik pengolahan data, dan juga menjelaskan mengenai instrumen yang digunakan dalam kegiatan penelitian. Hal ini termasuk pada unsur', NULL, 'Metode', 'Pendahuluan', 'Hasil Penelitian', 'Pembahasan', 'a', '2026-05-15 06:18:13'),
(19, 3, 18, 'Penulis akan cenderung menyampaikan argumentasinya sehingga hasil penelitian sesuai dengan hipotesis. Namun, bukan berarti semua penelitian harus sesuai hipotesis. Hal ini termasuk pada unsur', NULL, 'Metode', 'Pendahuluan', 'Hasil Penelitian', 'Pembahasan', 'd', '2026-05-15 06:18:45'),
(20, 3, 19, 'Komponen Penilaian Jabatan Akademik Dosen meliputi unsur', NULL, 'Pendidikan dan Pengajaran', 'Penelitian dan Pengabdian kepada Masyarakat', 'Buku Ajar dan Artikel Ilmiah', 'Unsur Utama dan Unsur Penunjang', 'd', '2026-05-15 06:19:22'),
(21, 3, 20, 'Membimbing dan ikut membimbing dalam menghasilkan disertasi, tesis, skripsi dan laporan akhir studi yang sesuai bidang penugasannya. Kegiatan ini termasuk pada unsur', NULL, 'Pelaksanaan Pendidikan', 'Pelaksanaan Penelitian', 'Pelaksanaan Pengabdian kepada Masyarakat', 'Penunjang', 'a', '2026-05-15 06:19:57'),
(22, 3, 21, 'Mengedit/ menyunting karya ilmiah dalam bmtuk buku yang diterbitkan ber-ISBN termasuk pada unsur', NULL, 'Pelaksanaan Pendidikan', 'Pelaksanaan Penelitian', 'Pelaksanaan Pengabdian kepada Masyarakat', 'Penunjang', 'b', '2026-05-15 06:20:38'),
(23, 3, 22, 'Yang tidak termasuk dalam indikator moderasi beragama adalah', NULL, 'Toleransi', 'Menyebarkan ujaran kebencian', 'Komitmen Kebangsaan', 'Anti Kekerasan', 'b', '2026-05-15 06:21:15'),
(24, 3, 23, 'Menjadikan nilai-nilai moral universal dan pokok ajaran agama sebagai pandangan hidup (world view) dengan tetap berpijak pada jati diri Indonesia merupakan pesan keagamaan dalam moderasi beragama yang berhubungan dengan', NULL, 'Memajukan Kehidupan Umat Beragama', 'Mewujudkan Perdamaian', 'Menjunjung tinggi keadaban mulia', 'Menghargai kemajemukan', 'c', '2026-05-15 06:21:57'),
(25, 3, 24, 'Menghormati perbedaan dan memberi ruang orang lain untuk berkeyakinan, mengekspresikan keyakinannya, dan menyampaikan pendapat. Menghargai kesetaraan dan sedia bekerjasama. Pernyataan ini berhubungan', NULL, 'Toleransi', 'Komitmen Kebangsaan', 'Anti kekerasan', 'Ramah terhadap tradisi', 'a', '2026-05-15 06:22:28'),
(26, 3, 25, 'Menerima keberagaman sebagai anugerah, dan karenanya bersikap terbuka terhadap perbedaan, termasuk pada pesan muatan keagamaan dalam hal', NULL, 'Memajukan Kehidupan Umat Beragama', 'Mewujudkan Perdamaian', 'Menjunjung tinggi keadaban mulia', 'Menghargai kemajemukan', 'd', '2026-05-15 06:22:55'),
(27, 4, 1, 'Pengembangan kurikulum dan pembelajaran  mengacu pada komponen ', '/uploads/1778824500973-244968.png', '1, 2, 3, dan 4', '3, 4, 5, dan 6', '1, 2, 5, dan 8', '2, 3, 4, dan 8', 'b', '2026-05-15 06:25:03'),
(28, 4, 2, 'Yang termasuk pada contoh rumusan materi faktual adalah ', '/uploads/1778824534747-102125.png', '1', '2', '3', '4', 'a', '2026-05-15 06:25:03'),
(29, 4, 3, 'Yang termasuk pada contoh rumusan materi konseptual adalah ', '/uploads/1778825324892-304664.png', '1', '2', '3', '4', 'b', '2026-05-15 06:25:03'),
(30, 4, 4, 'Yang termasuk pada contoh rumusan materi prosedural adalah', '/uploads/1778825373227-487319.png', '1 dan 2', '2 dan 3', 'Hanya 3', '1, 2, dan 3', 'c', '2026-05-15 06:25:03'),
(31, 4, 5, 'Mahasiswa diberi kesempatan  untuk menyingkap atau mencari tahu tentang suatu permasalahan atau sesuatu yang sebenarnya ada namun belum mengemuka dan menemukan solusinya berdasarkan hasil pengolahan informasi yang dicari dan dikumpulkannya sendiri. Hal ini  termasuk pada ', NULL, 'Model Penyingkapan (Discovery Learning)', 'Model Penemuan (Inquiry Laearing)', 'Model Berbasis Masalah (Problem Based Learning/PBL)', 'Model Berbasis Proyek (Project- Based Learning/PjBL)', 'a', '2026-05-15 06:25:03'),
(32, 4, 6, 'Kegiatan belajar yang melibatkan secara maksimal seluruh kemampuan mahasiswa untuk mencari dan menyelidiki secara sistemik, kritis, logis, dan analisis sehingga mereka dapat merumuskan sendiri penemuannya. Pembelajaran ini menggunakan', NULL, 'Model Penyingkapan (Discovery Learning)', 'Model Penemuan (Inquiry Laearing)', 'Model Berbasis Masalah (Problem Based Learning/PBL)', 'Model Berbasis Proyek (Project- Based Learning/PjBL)', 'b', '2026-05-15 06:25:03'),
(33, 4, 7, 'Model pembelajaran ini bertujuan mendorong mahasiswa untuk belajar melalui berbagai permasalahan nyata dalam kehidupan sehari-hari, atau permasalahan yang dikaitkan dengan pengetahuan yang telah atau akan dipelajarinya. Pembelajaran ini menggunakan', NULL, 'Model Penyingkapan (Discovery Learning)', 'Model Penemuan (Inquiry Laearing)', 'Model Berbasis Masalah (Problem Based Learning/PBL)', 'Model Berbasis Proyek (Project- Based Learning/PjBL)', 'c', '2026-05-15 06:25:03'),
(34, 4, 8, 'Model pembelajaran yang dapat digunakan untuk menerapkan pengetahuan yang sudah dimiliki, melatih berbagai keterampilan berpikir, sikap, dan keterampilan konkret, disebut dengan', NULL, 'Model Penyingkapan (Discovery Learning)', 'Model Penemuan (Inquiry Laearing)', 'Model Berbasis Masalah (Problem Based Learning/PBL)', 'Model Berbasis Proyek (Project- Based Learning/PjBL)', 'd', '2026-05-15 06:25:03'),
(35, 4, 9, 'Penilaian sikap dapat dilakukan dengan teknik', NULL, 'Penilaian diri, test, angket', 'Penilaian diri, penilaian antar teman, jurnal', 'Proyek, angket, test tertulis', 'Test lisan, penilaian diri, dan jurnal', 'b', '2026-05-15 06:25:03'),
(36, 4, 10, 'Penilaian pengetahuan dapat dilakukan dengan teknik', NULL, 'Test tertulis, test lisan, penugasan', 'Penilaian diri, penilaian antar teman, jurnal', 'Proyek, angket, test tertulis', 'Test lisan, penilaian diri, dan jurnal', 'a', '2026-05-15 06:25:03'),
(37, 4, 11, 'Penilaian keterampilan dapat dilakukan dengan teknik', NULL, 'Test tertulis, test lisan, penugasan', 'Penilaian diri, penilaian antar teman, jurnal', 'Produk, proyek, dan portofolio', 'Test lisan, penilaian diri, dan jurnal', 'c', '2026-05-15 06:25:03'),
(38, 4, 12, 'Yang tidak termasuk komponen RPS adalah ', NULL, 'Capaian Pembelajaran Mata Kuliah', 'Kemampuan Akhir', 'Materi', 'Analisis hasil perkuliahan', 'd', '2026-05-15 06:25:03'),
(39, 4, 13, 'Capaian Pembelajaran Mata Kuliah meliputi ', NULL, 'Unsur sikap, keterampilan umum, keterampilan khusus, dan pengetahuan.', 'Unsur sikap, keterampilan khusus, Pengetahuan, dan desain pembelajaran', 'Unsur sikap, keterampilan umum, keterampilan khusus, dan penugasan.', 'Unsur sikap, keterampilan khusus, Pengetahuan, dan kemampuan akhir', 'a', '2026-05-15 06:25:03'),
(40, 4, 14, 'Dalam RPS terdapat unsur pengalaman belajar, yaitu:', NULL, 'Takaran waktu yang menyatakan beban belajar dalam satuan SKS (satuan kredit semester', 'penciri yang dapat menunjukkan pencapaian kemampuan yang dicanangkan, meliputi: kognitif, afektif dan psikomotor.', 'Kegiatan yang harus dilakukan oleh mahasiswa yang dirancang oleh dosen agar yang bersangkutan memiliki kemampuan yang telah ditetapkan', 'Rumusan kemampuan di bidang kognitif, psikomotorik, dan afektif diusahakan lengkap dan utuh', 'c', '2026-05-15 06:25:03'),
(41, 4, 15, 'Mahasiswa mampu menderivasikan teori keislaman pada landasan filosofis struktur keilmuan. Rumusan ini termasuk pada CPMK unsur', NULL, 'Pengetahuan', 'Keterampilan', 'Sikap', 'Tata Nilai', 'a', '2026-05-15 06:25:03'),
(42, 4, 16, 'Dalam artikel ilmiah, biasanya disajikan latar belakang penelitian, keunikan dari penelitian, tinjauan pustaka, dan juga keaslian penelitian (research gap).  Hal ini termasuk pada unsur', NULL, 'Metode', 'Pendahuluan', 'Hasil Penelitian', 'Pembahasan', 'b', '2026-05-15 06:25:03'),
(43, 4, 17, 'Subjek penelitian, variabel penelitian, teknik pengolahan data, dan juga menjelaskan mengenai instrumen yang digunakan dalam kegiatan penelitian. Hal ini termasuk pada unsur', NULL, 'Metode', 'Pendahuluan', 'Hasil Penelitian', 'Pembahasan', 'a', '2026-05-15 06:25:03'),
(44, 4, 18, 'Penulis akan cenderung menyampaikan argumentasinya sehingga hasil penelitian sesuai dengan hipotesis. Namun, bukan berarti semua penelitian harus sesuai hipotesis. Hal ini termasuk pada unsur', NULL, 'Metode', 'Pendahuluan', 'Hasil Penelitian', 'Pembahasan', 'd', '2026-05-15 06:25:03'),
(45, 4, 19, 'Komponen Penilaian Jabatan Akademik Dosen meliputi unsur', NULL, 'Pendidikan dan Pengajaran', 'Penelitian dan Pengabdian kepada Masyarakat', 'Buku Ajar dan Artikel Ilmiah', 'Unsur Utama dan Unsur Penunjang', 'd', '2026-05-15 06:25:03'),
(46, 4, 20, 'Membimbing dan ikut membimbing dalam menghasilkan disertasi, tesis, skripsi dan laporan akhir studi yang sesuai bidang penugasannya. Kegiatan ini termasuk pada unsur', NULL, 'Pelaksanaan Pendidikan', 'Pelaksanaan Penelitian', 'Pelaksanaan Pengabdian kepada Masyarakat', 'Penunjang', 'a', '2026-05-15 06:25:03'),
(47, 4, 21, 'Mengedit/ menyunting karya ilmiah dalam bmtuk buku yang diterbitkan ber-ISBN termasuk pada unsur', NULL, 'Pelaksanaan Pendidikan', 'Pelaksanaan Penelitian', 'Pelaksanaan Pengabdian kepada Masyarakat', 'Penunjang', 'b', '2026-05-15 06:25:03'),
(48, 4, 22, 'Yang tidak termasuk dalam indikator moderasi beragama adalah', NULL, 'Toleransi', 'Menyebarkan ujaran kebencian', 'Komitmen Kebangsaan', 'Anti Kekerasan', 'b', '2026-05-15 06:25:03'),
(49, 4, 23, 'Menjadikan nilai-nilai moral universal dan pokok ajaran agama sebagai pandangan hidup (world view) dengan tetap berpijak pada jati diri Indonesia merupakan pesan keagamaan dalam moderasi beragama yang berhubungan dengan', NULL, 'Memajukan Kehidupan Umat Beragama', 'Mewujudkan Perdamaian', 'Menjunjung tinggi keadaban mulia', 'Menghargai kemajemukan', 'c', '2026-05-15 06:25:03'),
(50, 4, 24, 'Menghormati perbedaan dan memberi ruang orang lain untuk berkeyakinan, mengekspresikan keyakinannya, dan menyampaikan pendapat. Menghargai kesetaraan dan sedia bekerjasama. Pernyataan ini berhubungan', NULL, 'Toleransi', 'Komitmen Kebangsaan', 'Anti kekerasan', 'Ramah terhadap tradisi', 'a', '2026-05-15 06:25:03'),
(51, 4, 25, 'Menerima keberagaman sebagai anugerah, dan karenanya bersikap terbuka terhadap perbedaan, termasuk pada pesan muatan keagamaan dalam hal', NULL, 'Memajukan Kehidupan Umat Beragama', 'Mewujudkan Perdamaian', 'Menjunjung tinggi keadaban mulia', 'Menghargai kemajemukan', 'd', '2026-05-15 06:25:03');

-- --------------------------------------------------------

--
-- Table structure for table `revisions`
--

CREATE TABLE `revisions` (
  `id` int(11) NOT NULL,
  `submission_id` int(11) NOT NULL,
  `comment` text NOT NULL,
  `created_by` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `revision_threads`
--

CREATE TABLE `revision_threads` (
  `id` int(11) NOT NULL,
  `submission_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL COMMENT 'siapa yang kirim pesan',
  `role` enum('DOSEN','NARASUMBER','ADMIN') NOT NULL,
  `message` text NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `schedule_slots`
--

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

--
-- Dumping data for table `schedule_slots`
--

INSERT INTO `schedule_slots` (`id`, `period_id`, `material_id`, `task_id`, `phase`, `slot_date`, `start_time`, `end_time`, `module_title`, `jp`, `notes`, `created_at`, `updated_at`) VALUES
(3, 5, NULL, NULL, 'OJC', '2026-05-16', '07:33:00', '08:33:00', 'Penulisan Artikel Ilmiah', NULL, NULL, '2026-05-16 00:33:06', '2026-05-16 00:33:06'),
(4, 5, NULL, NULL, 'OJC', '2026-05-19', '14:22:00', '15:23:00', 'Penyusunan RPS dan Instrumen Penilaian', NULL, NULL, '2026-05-19 07:23:07', '2026-05-19 07:23:07'),
(5, 5, NULL, NULL, 'OJC', '2026-05-19', '14:22:00', '15:23:00', 'Penyusunan RPS dan Instrumen Penilaian', NULL, NULL, '2026-05-19 07:23:07', '2026-05-19 07:23:07'),
(6, 5, NULL, NULL, 'OJC', '2026-05-19', '14:22:00', '15:23:00', 'Penyusunan RPS dan Instrumen Penilaian', NULL, NULL, '2026-05-19 07:23:08', '2026-05-19 07:23:08'),
(7, 5, NULL, NULL, 'OJC', '2026-05-19', '14:22:00', '15:23:00', 'Penyusunan RPS dan Instrumen Penilaian', NULL, NULL, '2026-05-19 07:23:08', '2026-05-19 07:23:08'),
(8, 5, NULL, NULL, 'OJC', '2026-05-24', '09:45:00', '10:45:00', 'Penyusunan RPS dan Instrumen Penilaian', NULL, NULL, '2026-05-23 12:14:05', '2026-05-24 02:45:45'),
(9, 5, NULL, NULL, 'OJC', '2026-05-23', '19:13:00', '20:13:00', 'Penyusunan RPS dan Instrumen Penilaian', NULL, NULL, '2026-05-23 12:14:05', '2026-05-23 12:14:05'),
(10, 5, NULL, NULL, 'OJC', '2026-05-24', '09:52:00', '10:52:00', 'Penulisan Artikel Ilmiah', NULL, NULL, '2026-05-24 02:52:27', '2026-05-24 02:52:27'),
(11, 5, NULL, NULL, 'OJC', '2026-05-24', '14:12:00', '15:12:00', 'Penyusunan konten moderasi beragama pada media sosial', NULL, NULL, '2026-05-24 07:12:41', '2026-05-24 07:12:41'),
(12, 5, NULL, NULL, 'OJC', '2026-05-24', '14:12:00', '15:12:00', 'Penyusunan konten moderasi beragama pada media sosial', NULL, NULL, '2026-05-24 07:12:41', '2026-05-24 07:12:41'),
(13, 5, NULL, NULL, 'OJC', '2026-05-25', '15:54:00', '16:54:00', 'Penyusunan RPS dan Instrumen Penilaian', NULL, NULL, '2026-05-25 08:54:50', '2026-05-25 08:54:50'),
(14, 5, NULL, NULL, 'OJC', '2026-05-25', '15:54:00', '16:54:00', 'Penyusunan RPS dan Instrumen Penilaian', NULL, NULL, '2026-05-25 08:54:50', '2026-05-25 08:54:50'),
(15, 5, NULL, NULL, 'OJC', '2026-05-25', '20:15:00', '21:16:00', 'Pembuatan video bahan/sumber pembelajaran & video praktik mengajar', NULL, NULL, '2026-05-25 08:56:16', '2026-05-25 13:16:03'),
(16, 5, NULL, NULL, 'OJC', '2026-05-25', '15:56:00', '16:56:00', 'Pembuatan video bahan/sumber pembelajaran & video praktik mengajar', NULL, NULL, '2026-05-25 08:56:16', '2026-05-25 08:56:16'),
(17, 5, NULL, NULL, 'OJC', '2026-05-25', '15:56:00', '16:56:00', 'Pembuatan video bahan/sumber pembelajaran & video praktik mengajar', NULL, NULL, '2026-05-25 08:56:16', '2026-05-25 08:56:16'),
(18, 5, NULL, NULL, 'OJC', '2026-05-25', '15:56:00', '16:56:00', 'Pembuatan video bahan/sumber pembelajaran & video praktik mengajar', NULL, NULL, '2026-05-25 08:56:16', '2026-05-25 08:56:16'),
(19, 5, NULL, NULL, 'ISC2', '2026-05-25', '20:27:00', '21:27:00', 'Artikel ilmiah siap submitted pada jurnal', NULL, NULL, '2026-05-25 13:27:24', '2026-05-25 13:27:24'),
(20, 5, NULL, NULL, 'ISC2', '2026-05-25', '20:27:00', '21:27:00', 'Artikel ilmiah siap submitted pada jurnal', NULL, NULL, '2026-05-25 13:27:24', '2026-05-25 13:27:24'),
(21, 5, NULL, NULL, 'OJC', '2026-05-25', '20:44:00', '21:44:00', 'Penulisan Artikel Ilmiah', NULL, NULL, '2026-05-25 13:44:19', '2026-05-25 13:44:19'),
(22, 5, NULL, NULL, 'OJC', '2026-05-26', '14:35:00', '15:35:00', 'Penyusunan RPS dan Instrumen Penilaian', NULL, NULL, '2026-05-26 07:32:02', '2026-05-26 07:35:35'),
(23, 5, NULL, NULL, 'OJC', '2026-05-27', '14:31:00', '16:31:00', 'Penyusunan RPS dan Instrumen Penilaian', NULL, NULL, '2026-05-26 07:32:02', '2026-05-26 07:32:02'),
(24, 5, NULL, NULL, 'OJC', '2026-05-27', '14:31:00', '16:31:00', 'Penyusunan RPS dan Instrumen Penilaian', NULL, NULL, '2026-05-26 07:32:02', '2026-05-26 07:32:02'),
(25, 5, NULL, NULL, 'OJC', '2026-05-27', '14:31:00', '16:31:00', 'Penyusunan RPS dan Instrumen Penilaian', NULL, NULL, '2026-05-26 07:32:02', '2026-05-26 07:32:02'),
(26, 5, NULL, NULL, 'OJC', '2026-05-27', '14:31:00', '16:31:00', 'Penyusunan RPS dan Instrumen Penilaian', NULL, NULL, '2026-05-26 07:32:02', '2026-05-26 07:32:02'),
(27, 5, NULL, NULL, 'OJC', '2026-05-27', '14:31:00', '16:31:00', 'Penyusunan RPS dan Instrumen Penilaian', NULL, NULL, '2026-05-26 07:32:02', '2026-05-26 07:32:02'),
(28, 5, NULL, NULL, 'OJC', '2026-05-27', '14:31:00', '16:31:00', 'Penyusunan RPS dan Instrumen Penilaian', NULL, NULL, '2026-05-26 07:32:02', '2026-05-26 07:32:02'),
(29, 5, NULL, NULL, 'OJC', '2026-05-27', '14:31:00', '16:31:00', 'Penyusunan RPS dan Instrumen Penilaian', NULL, NULL, '2026-05-26 07:32:02', '2026-05-26 07:32:02'),
(30, 5, NULL, NULL, 'OJC', '2026-05-26', '14:56:00', '15:56:00', 'Pembuatan video bahan/sumber pembelajaran & video praktik mengajar', NULL, NULL, '2026-05-26 07:56:14', '2026-05-26 07:56:14'),
(31, 5, NULL, NULL, 'OJC', '2026-05-26', '14:56:00', '15:56:00', 'Pembuatan video bahan/sumber pembelajaran & video praktik mengajar', NULL, NULL, '2026-05-26 07:56:14', '2026-05-26 07:56:14'),
(32, 5, NULL, NULL, 'OJC', '2026-05-26', '14:56:00', '15:56:00', 'Pembuatan video bahan/sumber pembelajaran & video praktik mengajar', NULL, NULL, '2026-05-26 07:56:15', '2026-05-26 07:56:15'),
(33, 5, NULL, NULL, 'OJC', '2026-05-26', '14:56:00', '15:56:00', 'Pembuatan video bahan/sumber pembelajaran & video praktik mengajar', NULL, NULL, '2026-05-26 07:56:15', '2026-05-26 07:56:15'),
(34, 5, NULL, NULL, 'OJC', '2026-05-26', '14:56:00', '15:56:00', 'Pembuatan video bahan/sumber pembelajaran & video praktik mengajar', NULL, NULL, '2026-05-26 07:56:15', '2026-05-26 07:56:15'),
(35, 5, NULL, NULL, 'OJC', '2026-05-26', '14:56:00', '15:56:00', 'Pembuatan video bahan/sumber pembelajaran & video praktik mengajar', NULL, NULL, '2026-05-26 07:56:15', '2026-05-26 07:56:15'),
(36, 5, NULL, NULL, 'OJC', '2026-05-26', '14:56:00', '15:56:00', 'Pembuatan video bahan/sumber pembelajaran & video praktik mengajar', NULL, NULL, '2026-05-26 07:56:15', '2026-05-26 07:56:15'),
(37, 5, NULL, NULL, 'OJC', '2026-05-26', '14:56:00', '15:56:00', 'Pembuatan video bahan/sumber pembelajaran & video praktik mengajar', NULL, NULL, '2026-05-26 07:56:15', '2026-05-26 07:56:15'),
(38, 5, NULL, NULL, 'OJC', '2026-05-26', '16:56:00', '17:56:00', 'Penulisan Artikel Ilmiah', NULL, NULL, '2026-05-26 07:56:34', '2026-05-26 07:56:34'),
(39, 5, NULL, NULL, 'OJC', '2026-05-26', '16:56:00', '17:56:00', 'Penulisan Artikel Ilmiah', NULL, NULL, '2026-05-26 07:56:34', '2026-05-26 07:56:34'),
(40, 5, NULL, NULL, 'OJC', '2026-05-26', '16:56:00', '17:56:00', 'Penulisan Artikel Ilmiah', NULL, NULL, '2026-05-26 07:56:34', '2026-05-26 07:56:34'),
(41, 5, NULL, NULL, 'OJC', '2026-05-26', '16:56:00', '17:56:00', 'Penulisan Artikel Ilmiah', NULL, NULL, '2026-05-26 07:56:34', '2026-05-26 07:56:34'),
(42, 5, NULL, NULL, 'OJC', '2026-05-26', '16:56:00', '17:56:00', 'Penulisan Artikel Ilmiah', NULL, NULL, '2026-05-26 07:56:35', '2026-05-26 07:56:35'),
(43, 5, NULL, NULL, 'OJC', '2026-05-26', '16:56:00', '17:56:00', 'Penulisan Artikel Ilmiah', NULL, NULL, '2026-05-26 07:56:35', '2026-05-26 07:56:35'),
(44, 5, NULL, NULL, 'OJC', '2026-05-26', '16:56:00', '17:56:00', 'Penulisan Artikel Ilmiah', NULL, NULL, '2026-05-26 07:56:35', '2026-05-26 07:56:35'),
(45, 5, NULL, NULL, 'OJC', '2026-05-26', '16:56:00', '17:56:00', 'Penulisan Artikel Ilmiah', NULL, NULL, '2026-05-26 07:56:35', '2026-05-26 07:56:35'),
(46, 5, NULL, NULL, 'OJC', '2026-05-26', '15:00:00', '16:00:00', 'Penyusunan RPS dan Instrumen Penilaian', NULL, NULL, '2026-05-26 08:00:54', '2026-05-26 08:00:54'),
(47, 5, NULL, NULL, 'OJC', '2026-05-26', '15:00:00', '16:00:00', 'Penyusunan RPS dan Instrumen Penilaian', NULL, NULL, '2026-05-26 08:00:54', '2026-05-26 08:00:54'),
(48, 5, NULL, NULL, 'OJC', '2026-05-26', '15:00:00', '16:00:00', 'Penyusunan RPS dan Instrumen Penilaian', NULL, NULL, '2026-05-26 08:00:54', '2026-05-26 08:00:54'),
(49, 5, NULL, NULL, 'OJC', '2026-05-26', '15:00:00', '16:00:00', 'Penyusunan RPS dan Instrumen Penilaian', NULL, NULL, '2026-05-26 08:00:54', '2026-05-26 08:00:54'),
(50, 5, NULL, NULL, 'OJC', '2026-05-26', '15:00:00', '16:00:00', 'Penyusunan RPS dan Instrumen Penilaian', NULL, NULL, '2026-05-26 08:00:54', '2026-05-26 08:00:54'),
(51, 5, NULL, NULL, 'OJC', '2026-05-26', '15:00:00', '16:00:00', 'Penyusunan RPS dan Instrumen Penilaian', NULL, NULL, '2026-05-26 08:00:54', '2026-05-26 08:00:54'),
(52, 5, NULL, NULL, 'OJC', '2026-05-26', '15:00:00', '16:00:00', 'Penyusunan RPS dan Instrumen Penilaian', NULL, NULL, '2026-05-26 08:00:54', '2026-05-26 08:00:54'),
(53, 5, NULL, NULL, 'OJC', '2026-05-26', '15:00:00', '16:00:00', 'Penyusunan RPS dan Instrumen Penilaian', NULL, NULL, '2026-05-26 08:00:54', '2026-05-26 08:00:54'),
(54, 5, NULL, NULL, 'OJC', '2026-05-26', '15:00:00', '16:00:00', 'Penyusunan RPS dan Instrumen Penilaian', NULL, NULL, '2026-05-26 08:00:54', '2026-05-26 08:00:54'),
(55, 5, NULL, NULL, 'OJC', '2026-05-26', '15:00:00', '16:00:00', 'Penyusunan RPS dan Instrumen Penilaian', NULL, NULL, '2026-05-26 08:00:54', '2026-05-26 08:00:54'),
(56, 5, NULL, NULL, 'OJC', '2026-05-26', '15:00:00', '16:00:00', 'Penyusunan RPS dan Instrumen Penilaian', NULL, NULL, '2026-05-26 08:00:54', '2026-05-26 08:00:54'),
(57, 5, NULL, NULL, 'OJC', '2026-05-26', '15:00:00', '16:00:00', 'Penyusunan RPS dan Instrumen Penilaian', NULL, NULL, '2026-05-26 08:00:55', '2026-05-26 08:00:55'),
(58, 5, NULL, NULL, 'OJC', '2026-05-26', '15:00:00', '16:00:00', 'Penyusunan RPS dan Instrumen Penilaian', NULL, NULL, '2026-05-26 08:00:55', '2026-05-26 08:00:55'),
(59, 5, NULL, NULL, 'OJC', '2026-05-26', '15:00:00', '16:00:00', 'Penyusunan RPS dan Instrumen Penilaian', NULL, NULL, '2026-05-26 08:00:55', '2026-05-26 08:00:55'),
(60, 5, NULL, NULL, 'OJC', '2026-05-26', '15:00:00', '16:00:00', 'Penyusunan RPS dan Instrumen Penilaian', NULL, NULL, '2026-05-26 08:00:55', '2026-05-26 08:00:55'),
(61, 5, NULL, NULL, 'OJC', '2026-05-26', '15:00:00', '16:00:00', 'Penyusunan RPS dan Instrumen Penilaian', NULL, NULL, '2026-05-26 08:00:55', '2026-05-26 08:00:55'),
(62, 5, NULL, NULL, 'OJC', '2026-05-26', '21:03:00', '22:03:00', 'Penyusunan konten moderasi beragama pada media sosial', NULL, NULL, '2026-05-26 08:03:34', '2026-05-26 08:03:34'),
(63, 5, NULL, NULL, 'OJC', '2026-05-26', '21:03:00', '22:03:00', 'Penyusunan konten moderasi beragama pada media sosial', NULL, NULL, '2026-05-26 08:03:34', '2026-05-26 08:03:34'),
(64, 5, NULL, NULL, 'OJC', '2026-05-26', '21:03:00', '22:03:00', 'Penyusunan konten moderasi beragama pada media sosial', NULL, NULL, '2026-05-26 08:03:34', '2026-05-26 08:03:34'),
(65, 5, NULL, NULL, 'OJC', '2026-05-26', '21:03:00', '22:03:00', 'Penyusunan konten moderasi beragama pada media sosial', NULL, NULL, '2026-05-26 08:03:34', '2026-05-26 08:03:34'),
(66, 5, NULL, NULL, 'OJC', '2026-05-26', '21:03:00', '22:03:00', 'Penyusunan konten moderasi beragama pada media sosial', NULL, NULL, '2026-05-26 08:03:34', '2026-05-26 08:03:34'),
(67, 5, NULL, NULL, 'OJC', '2026-05-26', '21:03:00', '22:03:00', 'Penyusunan konten moderasi beragama pada media sosial', NULL, NULL, '2026-05-26 08:03:34', '2026-05-26 08:03:34'),
(68, 5, NULL, NULL, 'OJC', '2026-05-26', '21:03:00', '22:03:00', 'Penyusunan konten moderasi beragama pada media sosial', NULL, NULL, '2026-05-26 08:03:34', '2026-05-26 08:03:34'),
(69, 5, NULL, NULL, 'OJC', '2026-05-26', '21:03:00', '22:03:00', 'Penyusunan konten moderasi beragama pada media sosial', NULL, NULL, '2026-05-26 08:03:34', '2026-05-26 08:03:34'),
(70, 5, NULL, NULL, 'OJC', '2026-05-26', '21:03:00', '22:03:00', 'Penyusunan konten moderasi beragama pada media sosial', NULL, NULL, '2026-05-26 08:03:34', '2026-05-26 08:03:34'),
(71, 5, NULL, NULL, 'OJC', '2026-05-26', '21:03:00', '22:03:00', 'Penyusunan konten moderasi beragama pada media sosial', NULL, NULL, '2026-05-26 08:03:34', '2026-05-26 08:03:34'),
(72, 5, NULL, NULL, 'OJC', '2026-05-26', '21:03:00', '22:03:00', 'Penyusunan konten moderasi beragama pada media sosial', NULL, NULL, '2026-05-26 08:03:34', '2026-05-26 08:03:34'),
(73, 5, NULL, NULL, 'OJC', '2026-05-26', '21:03:00', '22:03:00', 'Penyusunan konten moderasi beragama pada media sosial', NULL, NULL, '2026-05-26 08:03:34', '2026-05-26 08:03:34'),
(74, 5, NULL, NULL, 'OJC', '2026-05-26', '21:03:00', '22:03:00', 'Penyusunan konten moderasi beragama pada media sosial', NULL, NULL, '2026-05-26 08:03:34', '2026-05-26 08:03:34'),
(75, 5, NULL, NULL, 'OJC', '2026-05-26', '21:03:00', '22:03:00', 'Penyusunan konten moderasi beragama pada media sosial', NULL, NULL, '2026-05-26 08:03:34', '2026-05-26 08:03:34'),
(76, 5, NULL, NULL, 'OJC', '2026-05-26', '21:03:00', '22:03:00', 'Penyusunan konten moderasi beragama pada media sosial', NULL, NULL, '2026-05-26 08:03:34', '2026-05-26 08:03:34'),
(77, 5, NULL, NULL, 'OJC', '2026-05-26', '21:03:00', '22:03:00', 'Penyusunan konten moderasi beragama pada media sosial', NULL, NULL, '2026-05-26 08:03:34', '2026-05-26 08:03:34'),
(78, 5, NULL, NULL, 'OJC', '2026-05-27', '16:13:00', '17:13:00', 'Penulisan Artikel Ilmiah', NULL, NULL, '2026-05-26 09:14:00', '2026-05-26 09:14:00'),
(79, 5, NULL, NULL, 'OJC', '2026-05-27', '16:13:00', '17:13:00', 'Penulisan Artikel Ilmiah', NULL, NULL, '2026-05-26 09:14:00', '2026-05-26 09:14:00'),
(80, 5, NULL, NULL, 'OJC', '2026-05-27', '16:13:00', '17:13:00', 'Penulisan Artikel Ilmiah', NULL, NULL, '2026-05-26 09:14:00', '2026-05-26 09:14:00'),
(81, 5, NULL, NULL, 'OJC', '2026-05-27', '16:13:00', '17:13:00', 'Penulisan Artikel Ilmiah', NULL, NULL, '2026-05-26 09:14:00', '2026-05-26 09:14:00'),
(82, 5, NULL, NULL, 'OJC', '2026-05-27', '16:13:00', '17:13:00', 'Penulisan Artikel Ilmiah', NULL, NULL, '2026-05-26 09:14:00', '2026-05-26 09:14:00'),
(83, 5, NULL, NULL, 'OJC', '2026-05-27', '16:13:00', '17:13:00', 'Penulisan Artikel Ilmiah', NULL, NULL, '2026-05-26 09:14:00', '2026-05-26 09:14:00'),
(84, 5, NULL, NULL, 'OJC', '2026-05-27', '16:13:00', '17:13:00', 'Penulisan Artikel Ilmiah', NULL, NULL, '2026-05-26 09:14:00', '2026-05-26 09:14:00'),
(85, 5, NULL, NULL, 'OJC', '2026-05-27', '16:13:00', '17:13:00', 'Penulisan Artikel Ilmiah', NULL, NULL, '2026-05-26 09:14:00', '2026-05-26 09:14:00'),
(86, 5, NULL, NULL, 'OJC', '2026-05-27', '16:13:00', '17:13:00', 'Penulisan Artikel Ilmiah', NULL, NULL, '2026-05-26 09:14:00', '2026-05-26 09:14:00'),
(87, 5, NULL, NULL, 'OJC', '2026-05-27', '16:13:00', '17:13:00', 'Penulisan Artikel Ilmiah', NULL, NULL, '2026-05-26 09:14:00', '2026-05-26 09:14:00'),
(88, 5, NULL, NULL, 'OJC', '2026-05-27', '16:13:00', '17:13:00', 'Penulisan Artikel Ilmiah', NULL, NULL, '2026-05-26 09:14:00', '2026-05-26 09:14:00'),
(89, 5, NULL, NULL, 'OJC', '2026-05-27', '16:13:00', '17:13:00', 'Penulisan Artikel Ilmiah', NULL, NULL, '2026-05-26 09:14:00', '2026-05-26 09:14:00'),
(90, 5, NULL, NULL, 'OJC', '2026-05-27', '16:13:00', '17:13:00', 'Penulisan Artikel Ilmiah', NULL, NULL, '2026-05-26 09:14:00', '2026-05-26 09:14:00'),
(91, 5, NULL, NULL, 'OJC', '2026-05-27', '16:13:00', '17:13:00', 'Penulisan Artikel Ilmiah', NULL, NULL, '2026-05-26 09:14:00', '2026-05-26 09:14:00'),
(92, 5, NULL, NULL, 'OJC', '2026-05-27', '16:13:00', '17:13:00', 'Penulisan Artikel Ilmiah', NULL, NULL, '2026-05-26 09:14:00', '2026-05-26 09:14:00'),
(93, 5, NULL, NULL, 'OJC', '2026-05-27', '16:13:00', '17:13:00', 'Penulisan Artikel Ilmiah', NULL, NULL, '2026-05-26 09:14:00', '2026-05-26 09:14:00'),
(94, 5, NULL, NULL, 'OJC', '2026-05-28', '19:01:00', '20:01:00', 'Penyusunan RPS dan Instrumen Penilaian', NULL, NULL, '2026-05-28 12:01:35', '2026-05-28 12:01:35'),
(95, 5, NULL, NULL, 'OJC', '2026-05-28', '19:01:00', '20:01:00', 'Penyusunan RPS dan Instrumen Penilaian', NULL, NULL, '2026-05-28 12:01:35', '2026-05-28 12:01:35');

-- --------------------------------------------------------

--
-- Table structure for table `schedule_slot_classes`
--

CREATE TABLE `schedule_slot_classes` (
  `id` int(11) NOT NULL,
  `schedule_slot_id` int(11) NOT NULL,
  `class_id` int(11) NOT NULL,
  `narasumber_id` int(11) DEFAULT NULL,
  `room_or_link` varchar(500) DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `schedule_visibility`
--

CREATE TABLE `schedule_visibility` (
  `id` int(11) NOT NULL,
  `period_id` int(11) NOT NULL,
  `phase` enum('OJC','ISC2') NOT NULL,
  `is_visible` tinyint(1) NOT NULL DEFAULT 0,
  `updated_by` int(11) DEFAULT NULL,
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `schedule_visibility`
--

INSERT INTO `schedule_visibility` (`id`, `period_id`, `phase`, `is_visible`, `updated_by`, `updated_at`) VALUES
(1, 5, 'OJC', 1, 1, '2026-05-26 07:32:21'),
(2, 5, 'ISC2', 1, 1, '2026-05-26 07:32:23');

-- --------------------------------------------------------

--
-- Table structure for table `schema_migrations`
--

CREATE TABLE `schema_migrations` (
  `id` int(11) NOT NULL,
  `filename` varchar(255) NOT NULL,
  `executed_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `schema_migrations`
--

INSERT INTO `schema_migrations` (`id`, `filename`, `executed_at`) VALUES
(1, '001_schema_migrations.sql', '2026-05-20 08:15:07'),
(2, '002_profiles_class_selection.sql', '2026-05-20 08:15:07'),
(3, '003_tasks_timing.sql', '2026-05-20 08:15:07'),
(4, '004_additional_indexes_and_constraints.sql', '2026-05-20 08:15:07'),
(5, '005_certificate_settings_backfill.sql', '2026-05-20 08:15:07'),
(6, '006_dosen_verification_submissions.sql', '2026-05-25 06:40:10'),
(7, '006_user_period_roles.sql', '2026-05-25 06:40:10'),
(8, '007_user_period_profile_snapshots.sql', '2026-05-25 08:02:38'),
(9, '008_password_reset_tokens.sql', '2026-05-26 02:14:20'),
(10, '009_schedule_visibility.sql', '2026-05-26 02:14:20'),
(11, '010_survey_foundation.sql', '2026-05-28 11:02:35'),
(12, '011_survey_activation_responses.sql', '2026-05-28 12:15:55'),
(13, '012_survey_mapping_bank.sql', '2026-05-28 12:39:35'),
(14, '013_isc1_survey_matrix.sql', '2026-05-28 13:14:08'),
(15, '014_isc1_cohort_survey_model.sql', '2026-05-29 00:39:54'),
(16, '015_activation_mapping_nullable.sql', '2026-05-29 00:58:48'),
(17, '016_cleanup_isc1_matrix_legacy.sql', '2026-05-29 01:54:14'),
(18, '017_fix_isc1_answer_uniqueness.sql', '2026-05-29 01:57:45');

-- --------------------------------------------------------

--
-- Table structure for table `submissions`
--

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

-- --------------------------------------------------------

--
-- Table structure for table `submission_mcq_attempts`
--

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

-- --------------------------------------------------------

--
-- Table structure for table `submission_upload_history`
--

CREATE TABLE `submission_upload_history` (
  `id` int(11) NOT NULL,
  `submission_id` int(11) NOT NULL,
  `file_path` varchar(500) DEFAULT NULL,
  `link_url` varchar(1000) DEFAULT NULL,
  `status` varchar(30) DEFAULT NULL,
  `uploaded_at` timestamp NULL DEFAULT NULL,
  `archived_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `survey_activations`
--

CREATE TABLE `survey_activations` (
  `id` int(11) NOT NULL,
  `period_id` int(11) NOT NULL,
  `phase` enum('ISC1','OJC','ISC2') NOT NULL,
  `bank_id` int(11) NOT NULL,
  `title` varchar(200) NOT NULL,
  `description` text DEFAULT NULL,
  `target_role` enum('DOSEN','NARASUMBER') NOT NULL DEFAULT 'DOSEN',
  `ojc_category_id` int(11) DEFAULT NULL,
  `opens_at` datetime DEFAULT NULL,
  `closes_at` datetime DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 0,
  `lock_required` tinyint(1) NOT NULL DEFAULT 1,
  `created_by` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `survey_activation_mappings`
--

CREATE TABLE `survey_activation_mappings` (
  `id` int(11) NOT NULL,
  `activation_id` int(11) NOT NULL,
  `mapping_id` int(11) DEFAULT NULL,
  `isc1_assignment_id` int(11) DEFAULT NULL,
  `bank_id` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `survey_activation_responses`
--

CREATE TABLE `survey_activation_responses` (
  `id` int(11) NOT NULL,
  `activation_id` int(11) NOT NULL,
  `mapping_id` int(11) DEFAULT NULL,
  `ojc_category_id` int(11) DEFAULT NULL,
  `user_id` int(11) NOT NULL,
  `submitted_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `survey_activation_response_answers`
--

CREATE TABLE `survey_activation_response_answers` (
  `id` int(11) NOT NULL,
  `response_id` int(11) NOT NULL,
  `isc1_assignment_id` int(11) DEFAULT NULL,
  `question_id` int(11) NOT NULL,
  `answer_text` text DEFAULT NULL,
  `answer_choice` varchar(10) DEFAULT NULL,
  `answer_scale` int(11) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `survey_banks`
--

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

--
-- Dumping data for table `survey_banks`
--

INSERT INTO `survey_banks` (`id`, `period_id`, `target_role`, `title`, `description`, `status`, `created_by`, `created_at`, `updated_at`) VALUES
(15, NULL, 'DOSEN', 'Evaluasi Survey Peserta Ke Narasumber', NULL, 'draft', 1, '2026-05-23 10:41:43', '2026-05-28 11:21:08'),
(16, NULL, 'DOSEN', 'Survey Pelaksanaan Offline', NULL, 'draft', 1, '2026-05-28 11:21:03', '2026-05-28 11:21:03'),
(17, NULL, 'DOSEN', 'Survey Artikel Ilmiah', NULL, 'draft', 1, '2026-05-28 11:29:09', '2026-05-29 01:06:39');

-- --------------------------------------------------------

--
-- Table structure for table `survey_bank_questions`
--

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

--
-- Dumping data for table `survey_bank_questions`
--

INSERT INTO `survey_bank_questions` (`id`, `bank_id`, `order_no`, `question_text`, `question_type`, `option_a`, `option_b`, `option_c`, `option_d`, `required`, `created_at`) VALUES
(51, 15, 1, 'Penguasaan Materi\n', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:17:04'),
(52, 15, 2, 'Pengetahuan dan Keterampilan Mengajar\n', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:17:10'),
(53, 15, 3, 'Sistematika Penyajian\n', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:17:18'),
(54, 15, 4, 'Kemampuan Menyajikan\n', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:17:23'),
(55, 15, 5, 'Penggunaan Metoda dan Alat Bantu Pembelajaran\n', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:17:29'),
(56, 15, 6, 'Ketercapaian Tujuan', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:17:35'),
(57, 15, 7, 'Etika\n', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:17:40'),
(58, 15, 8, 'Sikap Terhadap Peserta\n', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:17:46'),
(59, 15, 9, 'Cara Menjawab Pertanyaan Peserta', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:17:53'),
(60, 15, 10, 'Penggunaan Bahasa', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:17:59'),
(61, 15, 11, 'Pemberian Motivasi\n', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:18:05'),
(62, 15, 12, 'Disiplin Waktu', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:18:10'),
(63, 15, 13, 'Kerapihan Berpakaian', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:18:16'),
(64, 15, 14, 'Kerjasama (Apabila Tim)\n', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:18:47'),
(65, 16, 1, 'Bagaimana materi Narasumber yang diberikan mudah untuk dipahami oleh peserta ?', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:21:23'),
(66, 16, 2, 'Bagaimana pendapat Saudara tentang manajemen waktu yang diterima yang diterapkan oleh narasumber/pemateri selama proses kegiatan?', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:21:28'),
(67, 16, 3, 'Bagaimana pendapat Saudara tentang penguasaan materi narasumber/pemateri dalam menyampaikan materi ?', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:21:36'),
(68, 16, 4, 'Bagaimana pendapat Saudara tentang keterampilan pemateri/narasumber dalam presentasi ?', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:21:41'),
(69, 16, 5, 'Bagaimana pendapat Saudara tentang kemampuan interaksi pemateri/narasumber selama proses kegiatan berlangsung ?', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:21:48'),
(70, 16, 6, 'Bagaimana pendapat Saudara tentang kemampuan pemateri dalam membererikan jawaban atas pertanyaan yang diajukan ?', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:21:53'),
(71, 16, 7, 'Bagaimana pendapat Saudara tentang manfaat pelatihan ini terhadap peningkatan kompetensi Saudara ?', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:21:59'),
(72, 16, 8, 'Bagaimana pendapat Saudara tentang narasumber mampu memberikan informasi yang jelas untuk mencapai hasil yang terbaik', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:22:04'),
(73, 16, 9, 'Bagaimana menurut Saudara tentang kemudahan prosedur pelayanan?', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:22:30'),
(74, 16, 10, 'Apakah waktu pelaksanaan Kegiatan sesuai dengan jadwal yang telah ditetapkan/dijanjikan ?', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:22:36'),
(75, 16, 11, 'Bagaimana pendapat Saudara mengenai keberadaan Panitia kegiatan di lokasi ?', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:22:42'),
(76, 16, 12, 'Bagaimana pendapat Saudara tentang kedisiplinan Panitia dalam memberikan pelayanan ?', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:22:48'),
(77, 16, 13, 'Apakah panitia berlaku adil(tidak jawaban kasih) dalam memberikan pelayanan ?\n', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:22:54'),
(78, 16, 14, 'Bagaimana pendapat Saudara tentang kesopanan panitia dalam memberikan pelayanan ?', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:23:03'),
(79, 16, 15, 'Bagaimana pendapat Saudara tentang keramahan panitia dalam memberikan pelayanan ?', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:23:09'),
(80, 16, 16, 'Layanan Administrasi Pelatihan', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:23:30'),
(81, 16, 17, 'Keramahan Panitia Pelaksana Pelatihan\n', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:23:36'),
(82, 16, 18, 'Kesigapan Panitia Pelaksana Pelatihan\n', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:23:41'),
(83, 16, 19, 'kelengkapan fasilitas dan media pembelajaran dalam pelatihan\n', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:23:50'),
(84, 16, 20, 'peningkatan kompetensi saya setelah mengikuti pelatihan\n', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:23:55'),
(85, 16, 21, 'kebersihan dan kenyamanan tempat pelatihan\n', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:24:02'),
(86, 16, 22, 'kebersihan dan kenyamanan tempat penginapan\n', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:24:15'),
(87, 16, 23, 'keamanan tempat pelatihan dan penginapan\n', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:24:23'),
(88, 16, 24, 'kualitas konsumsi selama pelatihan\n', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:24:30'),
(89, 16, 25, 'variasi menu konsumsi selama pelatihan\n', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:24:37'),
(90, 16, 26, 'Kebersihan konsumsi dan peralatannya\n', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:24:43'),
(91, 16, 27, 'Jumlah waktu istirahat\n', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:24:50'),
(92, 16, 28, 'Ketersediaan layanan sarana olahraga\n', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:24:57'),
(93, 16, 29, 'Ketersediaan sarana ibadah', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:25:04'),
(96, 17, 1, 'Kemampuan dalam menulis akademik (academic writing)', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:30:40'),
(97, 17, 2, 'Pengetahuan dan Keterampilan Menyusun Artikel\n', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:30:42'),
(98, 17, 3, 'Penguasaan metodologi penelitian\n', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:30:47'),
(99, 17, 4, 'Publikasi ilmiah', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:30:53'),
(100, 17, 5, 'Sikap Terhadap Peserta', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:30:57'),
(101, 17, 6, 'Cara Menjawab Pertanyaan Peserta\n', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:31:03'),
(102, 17, 7, 'Penggunaan Bahasa', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:31:07'),
(103, 17, 8, 'Pemberian Motivasi\n', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:31:13'),
(104, 17, 9, 'Kerapihan Berpakaian', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:31:17'),
(105, 17, 10, 'Kerjasama (Apabila Tim)', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:31:23'),
(106, 17, 11, 'Menyediakan waktu\n', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:31:27'),
(107, 17, 12, 'Etika\n', 'single_choice', 'Sangat Baik', 'Baik', 'Cukup', 'Kurang', 1, '2026-05-28 11:31:31');

-- --------------------------------------------------------

--
-- Table structure for table `survey_eval_answer_items`
--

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

-- --------------------------------------------------------

--
-- Table structure for table `survey_eval_responses`
--

CREATE TABLE `survey_eval_responses` (
  `id` int(11) NOT NULL,
  `session_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `submitted_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `survey_eval_sessions`
--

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

-- --------------------------------------------------------

--
-- Table structure for table `survey_eval_session_narasumbers`
--

CREATE TABLE `survey_eval_session_narasumbers` (
  `id` int(11) NOT NULL,
  `session_id` int(11) NOT NULL,
  `narasumber_id` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `survey_eval_session_tasks`
--

CREATE TABLE `survey_eval_session_tasks` (
  `id` int(11) NOT NULL,
  `session_id` int(11) NOT NULL,
  `task_id` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `survey_instances`
--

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

-- --------------------------------------------------------

--
-- Table structure for table `survey_instance_questions`
--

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

-- --------------------------------------------------------

--
-- Table structure for table `survey_isc1_assignments`
--

CREATE TABLE `survey_isc1_assignments` (
  `id` int(11) NOT NULL,
  `period_id` int(11) NOT NULL,
  `cohort_id` int(11) NOT NULL,
  `material_id` int(11) NOT NULL,
  `narasumber_id` int(11) NOT NULL,
  `bank_id` int(11) NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_by` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `survey_isc1_materials`
--

CREATE TABLE `survey_isc1_materials` (
  `id` int(11) NOT NULL,
  `period_id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_by` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `survey_isc1_materials`
--

INSERT INTO `survey_isc1_materials` (`id`, `period_id`, `name`, `is_active`, `created_by`, `created_at`, `updated_at`) VALUES
(1, 5, 'Kebijakan peningkatan kompetensi dosen pemula', 1, 1, '2026-05-29 00:48:27', '2026-05-29 00:48:27'),
(2, 5, 'Perencanaan Pembelajaran', 1, 1, '2026-05-29 00:48:41', '2026-05-29 00:48:41'),
(3, 5, 'Model, Pendekatan, Strategi, Metode Pembelajaran', 1, 1, '2026-05-29 00:49:17', '2026-05-29 00:49:17'),
(4, 5, 'Evaluasi Pembelajaran', 1, 1, '2026-05-29 00:49:27', '2026-05-29 00:49:27'),
(5, 5, 'Moderasi Beragama', 1, 1, '2026-05-29 00:49:42', '2026-05-29 00:49:42'),
(6, 5, 'Penulisan Karya Ilmiah', 1, 1, '2026-05-29 00:49:52', '2026-05-29 00:49:52'),
(7, 5, 'Karir dan Jabatan Dosen', 1, 1, '2026-05-29 00:50:02', '2026-05-29 00:50:02'),
(8, 5, 'Paradigma Integrasi Keilmuan PTKI', 1, 1, '2026-05-29 00:50:18', '2026-05-29 00:50:18');

-- --------------------------------------------------------

--
-- Table structure for table `survey_isc1_narasumbers`
--

CREATE TABLE `survey_isc1_narasumbers` (
  `id` int(11) NOT NULL,
  `period_id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_by` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `survey_ojc_categories`
--

CREATE TABLE `survey_ojc_categories` (
  `id` int(11) NOT NULL,
  `period_id` int(11) NOT NULL,
  `category_key` enum('narasumber','panitia','sarpras','lainnya') NOT NULL,
  `title` varchar(200) NOT NULL,
  `description` text DEFAULT NULL,
  `bank_id` int(11) NOT NULL,
  `target_role` enum('DOSEN','NARASUMBER') NOT NULL DEFAULT 'DOSEN',
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_by` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `survey_ojc_categories`
--

INSERT INTO `survey_ojc_categories` (`id`, `period_id`, `category_key`, `title`, `description`, `bank_id`, `target_role`, `is_active`, `created_by`, `created_at`, `updated_at`) VALUES
(3, 5, 'lainnya', 'Pelaksanaan ISC1', NULL, 16, 'DOSEN', 1, 1, '2026-05-28 13:11:16', '2026-05-28 13:12:14');

-- --------------------------------------------------------

--
-- Table structure for table `survey_phase_mappings`
--

CREATE TABLE `survey_phase_mappings` (
  `id` int(11) NOT NULL,
  `phase` enum('ISC1','ISC2') NOT NULL,
  `period_id` int(11) NOT NULL,
  `class_id` int(11) NOT NULL,
  `material_title` varchar(255) NOT NULL,
  `task_id` int(11) DEFAULT NULL,
  `narasumber_id` int(11) NOT NULL,
  `bank_id` int(11) DEFAULT NULL,
  `session_date` date DEFAULT NULL,
  `start_time` time DEFAULT NULL,
  `end_time` time DEFAULT NULL,
  `room_or_location` varchar(255) DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_by` int(11) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `survey_responses`
--

CREATE TABLE `survey_responses` (
  `id` int(11) NOT NULL,
  `instance_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `submitted_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `survey_response_answers`
--

CREATE TABLE `survey_response_answers` (
  `id` int(11) NOT NULL,
  `response_id` int(11) NOT NULL,
  `question_id` int(11) NOT NULL,
  `answer_text` text DEFAULT NULL,
  `answer_choice` enum('a','b','c','d') DEFAULT NULL,
  `answer_scale` tinyint(4) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `tasks`
--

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

-- --------------------------------------------------------

--
-- Table structure for table `task_attendance_records`
--

CREATE TABLE `task_attendance_records` (
  `id` int(11) NOT NULL,
  `task_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `attendance_role` enum('DOSEN','NARASUMBER') NOT NULL,
  `attended_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `task_attendance_settings`
--

CREATE TABLE `task_attendance_settings` (
  `task_id` int(11) NOT NULL,
  `is_open_override` tinyint(1) NOT NULL DEFAULT 0,
  `updated_by` int(11) DEFAULT NULL,
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `task_instruments`
--

CREATE TABLE `task_instruments` (
  `id` int(11) NOT NULL,
  `task_id` int(11) NOT NULL,
  `instrument_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `task_instrument_snapshots`
--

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

-- --------------------------------------------------------

--
-- Table structure for table `task_instrument_snapshot_aspects`
--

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

-- --------------------------------------------------------

--
-- Table structure for table `task_question_snapshots`
--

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

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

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

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `password`, `role`, `period_id`, `status`, `payment_status`, `payment_verified_at`, `payment_verified_by`, `payment_reject_reason`, `dosen_verification_status`, `dosen_verification_verified_at`, `dosen_verification_verified_by`, `dosen_verification_reject_reason`, `narasumber_status`, `narasumber_verified_at`, `narasumber_verified_by`, `narasumber_reject_reason`, `created_at`, `updated_at`, `profile_complete`) VALUES
(1, 'Administrator', 'admin@pkdp.id', '$2b$12$68A8wghpeMDm/7x3LqBTGO4G2O8/OuP9UHecJCdayXifyFML/ulXS', 'ADMIN', NULL, 'active', 'unpaid', NULL, NULL, NULL, 'unverified', NULL, NULL, NULL, 'pending', NULL, NULL, NULL, '2026-05-11 02:03:36', '2026-05-11 13:53:07', 0),
(6, 'Radio Rebel', 'radio109@pkdp.id', '$2b$12$V/ihKyDJV/d2sFKAgl7LEu5Qve5FRPvwp9LwQTgbS2SQb53qdR52K', 'ADMIN', NULL, 'active', 'unpaid', NULL, NULL, NULL, 'unverified', NULL, NULL, NULL, 'pending', NULL, NULL, NULL, '2026-05-11 14:07:33', '2026-05-11 14:07:33', 0);

-- --------------------------------------------------------

--
-- Table structure for table `user_period_profile_snapshots`
--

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

-- --------------------------------------------------------

--
-- Table structure for table `user_period_roles`
--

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

--
-- Indexes for dumped tables
--

--
-- Indexes for table `app_settings`
--
ALTER TABLE `app_settings`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `setting_key` (`setting_key`);

--
-- Indexes for table `certificates`
--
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

--
-- Indexes for table `certificate_distribution_logs`
--
ALTER TABLE `certificate_distribution_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `requested_by` (`requested_by`);

--
-- Indexes for table `certificate_settings`
--
ALTER TABLE `certificate_settings`
  ADD PRIMARY KEY (`id`),
  ADD KEY `updated_by` (`updated_by`);

--
-- Indexes for table `certificate_templates`
--
ALTER TABLE `certificate_templates`
  ADD PRIMARY KEY (`id`),
  ADD KEY `created_by` (`created_by`),
  ADD KEY `idx_certificate_templates_type_active` (`type`,`is_active`);

--
-- Indexes for table `classes`
--
ALTER TABLE `classes`
  ADD PRIMARY KEY (`id`),
  ADD KEY `period_id` (`period_id`),
  ADD KEY `idx_classes_cohort` (`cohort_id`);

--
-- Indexes for table `class_members`
--
ALTER TABLE `class_members`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_cm` (`class_id`,`user_id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `class_narasumber`
--
ALTER TABLE `class_narasumber`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_cn_class_ns_material` (`class_id`,`narasumber_id`,`material_id`),
  ADD KEY `narasumber_id` (`narasumber_id`),
  ADD KEY `idx_cn_class_ns` (`class_id`,`narasumber_id`);

--
-- Indexes for table `cohorts`
--
ALTER TABLE `cohorts`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_cohort_period_no` (`period_id`,`cohort_no`),
  ADD KEY `created_by` (`created_by`);

--
-- Indexes for table `dosen_verification_submissions`
--
ALTER TABLE `dosen_verification_submissions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_dvs_period` (`period_id`),
  ADD KEY `fk_dvs_reviewer` (`reviewed_by`),
  ADD KEY `idx_dvs_status_created` (`status`,`created_at`),
  ADD KEY `idx_dvs_user_created` (`user_id`,`created_at`);

--
-- Indexes for table `grades`
--
ALTER TABLE `grades`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_grade` (`submission_id`),
  ADD KEY `narasumber_id` (`narasumber_id`),
  ADD KEY `instrument_id` (`instrument_id`),
  ADD KEY `idx_grades_locked` (`is_locked`);

--
-- Indexes for table `grade_aspects`
--
ALTER TABLE `grade_aspects`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_ga` (`grade_id`,`aspect_id`),
  ADD KEY `aspect_id` (`aspect_id`);

--
-- Indexes for table `instruments`
--
ALTER TABLE `instruments`
  ADD PRIMARY KEY (`id`),
  ADD KEY `period_id` (`period_id`),
  ADD KEY `created_by` (`created_by`);

--
-- Indexes for table `instrument_aspects`
--
ALTER TABLE `instrument_aspects`
  ADD PRIMARY KEY (`id`),
  ADD KEY `instrument_id` (`instrument_id`);

--
-- Indexes for table `instrument_banks`
--
ALTER TABLE `instrument_banks`
  ADD PRIMARY KEY (`id`),
  ADD KEY `period_id` (`period_id`),
  ADD KEY `created_by` (`created_by`);

--
-- Indexes for table `instrument_bank_aspects`
--
ALTER TABLE `instrument_bank_aspects`
  ADD PRIMARY KEY (`id`),
  ADD KEY `bank_id` (`bank_id`);

--
-- Indexes for table `materials`
--
ALTER TABLE `materials`
  ADD PRIMARY KEY (`id`),
  ADD KEY `period_id` (`period_id`),
  ADD KEY `created_by` (`created_by`);

--
-- Indexes for table `mcq_answers`
--
ALTER TABLE `mcq_answers`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_ans` (`user_id`,`question_id`),
  ADD KEY `task_id` (`task_id`),
  ADD KEY `question_id` (`question_id`);

--
-- Indexes for table `narasumber_submissions`
--
ALTER TABLE `narasumber_submissions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `period_id` (`period_id`),
  ADD KEY `reviewed_by` (`reviewed_by`);

--
-- Indexes for table `password_reset_tokens`
--
ALTER TABLE `password_reset_tokens`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_password_reset_token_hash` (`token_hash`),
  ADD KEY `idx_password_reset_user_active` (`user_id`,`used_at`,`expires_at`);

--
-- Indexes for table `payment_submissions`
--
ALTER TABLE `payment_submissions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `period_id` (`period_id`),
  ADD KEY `reviewed_by` (`reviewed_by`);

--
-- Indexes for table `periods`
--
ALTER TABLE `periods`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `year` (`year`);

--
-- Indexes for table `profiles`
--
ALTER TABLE `profiles`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `user_id` (`user_id`),
  ADD KEY `idx_profiles_class_selection` (`selected_class_id`,`class_selection_locked`);

--
-- Indexes for table `public_documents`
--
ALTER TABLE `public_documents`
  ADD PRIMARY KEY (`id`),
  ADD KEY `created_by` (`created_by`);

--
-- Indexes for table `questions`
--
ALTER TABLE `questions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `task_id` (`task_id`);

--
-- Indexes for table `question_banks`
--
ALTER TABLE `question_banks`
  ADD PRIMARY KEY (`id`),
  ADD KEY `period_id` (`period_id`),
  ADD KEY `created_by` (`created_by`);

--
-- Indexes for table `question_bank_items`
--
ALTER TABLE `question_bank_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `bank_id` (`bank_id`);

--
-- Indexes for table `revisions`
--
ALTER TABLE `revisions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `submission_id` (`submission_id`),
  ADD KEY `created_by` (`created_by`);

--
-- Indexes for table `revision_threads`
--
ALTER TABLE `revision_threads`
  ADD PRIMARY KEY (`id`),
  ADD KEY `submission_id` (`submission_id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `schedule_slots`
--
ALTER TABLE `schedule_slots`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_schedule_slots_period_phase_date` (`period_id`,`phase`,`slot_date`),
  ADD KEY `idx_schedule_slots_material` (`material_id`),
  ADD KEY `idx_schedule_slots_task` (`task_id`);

--
-- Indexes for table `schedule_slot_classes`
--
ALTER TABLE `schedule_slot_classes`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_slot_class` (`schedule_slot_id`,`class_id`),
  ADD KEY `idx_slot_classes_class` (`class_id`),
  ADD KEY `idx_slot_classes_narasumber` (`narasumber_id`);

--
-- Indexes for table `schedule_visibility`
--
ALTER TABLE `schedule_visibility`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_schedule_visibility_period_phase` (`period_id`,`phase`),
  ADD KEY `idx_schedule_visibility_visible` (`period_id`,`phase`,`is_visible`),
  ADD KEY `updated_by` (`updated_by`);

--
-- Indexes for table `schema_migrations`
--
ALTER TABLE `schema_migrations`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `filename` (`filename`);

--
-- Indexes for table `submissions`
--
ALTER TABLE `submissions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `task_id` (`task_id`),
  ADD KEY `period_id` (`period_id`);

--
-- Indexes for table `submission_mcq_attempts`
--
ALTER TABLE `submission_mcq_attempts`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_submission_mcq_attempt` (`submission_id`,`attempt_no`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `task_id` (`task_id`);

--
-- Indexes for table `submission_upload_history`
--
ALTER TABLE `submission_upload_history`
  ADD PRIMARY KEY (`id`),
  ADD KEY `submission_id` (`submission_id`);

--
-- Indexes for table `survey_activations`
--
ALTER TABLE `survey_activations`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_survey_activations_period_phase` (`period_id`,`phase`,`is_active`),
  ADD KEY `idx_survey_activations_bank` (`bank_id`),
  ADD KEY `ojc_category_id` (`ojc_category_id`),
  ADD KEY `created_by` (`created_by`);

--
-- Indexes for table `survey_activation_mappings`
--
ALTER TABLE `survey_activation_mappings`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_activation_mapping` (`activation_id`,`mapping_id`),
  ADD KEY `idx_sam_mapping` (`mapping_id`),
  ADD KEY `bank_id` (`bank_id`),
  ADD KEY `idx_sam_isc1_assignment` (`isc1_assignment_id`);

--
-- Indexes for table `survey_activation_responses`
--
ALTER TABLE `survey_activation_responses`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_sar_activation_mapping_user` (`activation_id`,`mapping_id`,`user_id`),
  ADD UNIQUE KEY `uq_sar_activation_ojc_user` (`activation_id`,`ojc_category_id`,`user_id`),
  ADD KEY `idx_sar_user` (`user_id`),
  ADD KEY `idx_sar_mapping` (`mapping_id`),
  ADD KEY `ojc_category_id` (`ojc_category_id`);

--
-- Indexes for table `survey_activation_response_answers`
--
ALTER TABLE `survey_activation_response_answers`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_sara_response_assignment_question` (`response_id`,`isc1_assignment_id`,`question_id`),
  ADD KEY `idx_sara_question` (`question_id`),
  ADD KEY `idx_sara_isc1_assignment` (`isc1_assignment_id`);

--
-- Indexes for table `survey_banks`
--
ALTER TABLE `survey_banks`
  ADD PRIMARY KEY (`id`),
  ADD KEY `period_id` (`period_id`),
  ADD KEY `created_by` (`created_by`);

--
-- Indexes for table `survey_bank_questions`
--
ALTER TABLE `survey_bank_questions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `bank_id` (`bank_id`);

--
-- Indexes for table `survey_eval_answer_items`
--
ALTER TABLE `survey_eval_answer_items`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_eval_answer` (`response_id`,`narasumber_id`,`question_id`),
  ADD KEY `narasumber_id` (`narasumber_id`),
  ADD KEY `question_id` (`question_id`);

--
-- Indexes for table `survey_eval_responses`
--
ALTER TABLE `survey_eval_responses`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_eval_response` (`session_id`,`user_id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `survey_eval_sessions`
--
ALTER TABLE `survey_eval_sessions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `survey_instance_id` (`survey_instance_id`),
  ADD KEY `period_id` (`period_id`),
  ADD KEY `class_id` (`class_id`),
  ADD KEY `created_by` (`created_by`);

--
-- Indexes for table `survey_eval_session_narasumbers`
--
ALTER TABLE `survey_eval_session_narasumbers`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_eval_session_ns` (`session_id`,`narasumber_id`),
  ADD KEY `narasumber_id` (`narasumber_id`);

--
-- Indexes for table `survey_eval_session_tasks`
--
ALTER TABLE `survey_eval_session_tasks`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_eval_session_task` (`session_id`,`task_id`),
  ADD KEY `task_id` (`task_id`);

--
-- Indexes for table `survey_instances`
--
ALTER TABLE `survey_instances`
  ADD PRIMARY KEY (`id`),
  ADD KEY `bank_id` (`bank_id`),
  ADD KEY `period_id` (`period_id`),
  ADD KEY `created_by` (`created_by`);

--
-- Indexes for table `survey_instance_questions`
--
ALTER TABLE `survey_instance_questions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `instance_id` (`instance_id`);

--
-- Indexes for table `survey_isc1_assignments`
--
ALTER TABLE `survey_isc1_assignments`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_survey_isc1_assignments` (`period_id`,`cohort_id`,`material_id`,`narasumber_id`),
  ADD KEY `idx_survey_isc1_assignments_period` (`period_id`,`cohort_id`,`is_active`),
  ADD KEY `idx_survey_isc1_assignments_bank` (`bank_id`),
  ADD KEY `fk_survey_isc1_assignments_cohort` (`cohort_id`),
  ADD KEY `fk_survey_isc1_assignments_material` (`material_id`),
  ADD KEY `fk_survey_isc1_assignments_narasumber` (`narasumber_id`),
  ADD KEY `fk_survey_isc1_assignments_created_by` (`created_by`);

--
-- Indexes for table `survey_isc1_materials`
--
ALTER TABLE `survey_isc1_materials`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_survey_isc1_materials_period_name` (`period_id`,`name`),
  ADD KEY `idx_survey_isc1_materials_period` (`period_id`,`is_active`),
  ADD KEY `fk_survey_isc1_materials_created_by` (`created_by`);

--
-- Indexes for table `survey_isc1_narasumbers`
--
ALTER TABLE `survey_isc1_narasumbers`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_survey_isc1_narasumbers_period_name` (`period_id`,`name`),
  ADD KEY `idx_survey_isc1_narasumbers_period` (`period_id`,`is_active`),
  ADD KEY `fk_survey_isc1_narasumbers_created_by` (`created_by`);

--
-- Indexes for table `survey_ojc_categories`
--
ALTER TABLE `survey_ojc_categories`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_ojc_period_category_role` (`period_id`,`category_key`,`target_role`),
  ADD KEY `idx_ojc_period_active` (`period_id`,`is_active`),
  ADD KEY `bank_id` (`bank_id`),
  ADD KEY `created_by` (`created_by`);

--
-- Indexes for table `survey_phase_mappings`
--
ALTER TABLE `survey_phase_mappings`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_spm_phase_period_class` (`phase`,`period_id`,`class_id`),
  ADD KEY `idx_spm_narasumber` (`narasumber_id`),
  ADD KEY `idx_spm_task` (`task_id`),
  ADD KEY `period_id` (`period_id`),
  ADD KEY `class_id` (`class_id`),
  ADD KEY `created_by` (`created_by`),
  ADD KEY `idx_spm_bank` (`bank_id`);

--
-- Indexes for table `survey_responses`
--
ALTER TABLE `survey_responses`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_survey_response` (`instance_id`,`user_id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `survey_response_answers`
--
ALTER TABLE `survey_response_answers`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_response_question` (`response_id`,`question_id`),
  ADD KEY `question_id` (`question_id`);

--
-- Indexes for table `tasks`
--
ALTER TABLE `tasks`
  ADD PRIMARY KEY (`id`),
  ADD KEY `period_id` (`period_id`),
  ADD KEY `class_id` (`class_id`),
  ADD KEY `idx_tasks_phase_component` (`phase`,`assessment_component`),
  ADD KEY `idx_tasks_isc1_timing` (`phase`,`pretest_open`,`pretest_close`,`posttest_open`,`posttest_close`),
  ADD KEY `idx_tasks_upload_timing` (`phase`,`task_type`,`upload_open`,`upload_close`);

--
-- Indexes for table `task_attendance_records`
--
ALTER TABLE `task_attendance_records`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uniq_task_attendance_user_role` (`task_id`,`user_id`,`attendance_role`),
  ADD KEY `fk_task_attendance_records_user` (`user_id`);

--
-- Indexes for table `task_attendance_settings`
--
ALTER TABLE `task_attendance_settings`
  ADD PRIMARY KEY (`task_id`),
  ADD KEY `fk_task_attendance_settings_user` (`updated_by`);

--
-- Indexes for table `task_instruments`
--
ALTER TABLE `task_instruments`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_ti` (`task_id`,`instrument_id`),
  ADD KEY `instrument_id` (`instrument_id`);

--
-- Indexes for table `task_instrument_snapshots`
--
ALTER TABLE `task_instrument_snapshots`
  ADD PRIMARY KEY (`id`),
  ADD KEY `task_id` (`task_id`),
  ADD KEY `source_bank_id` (`source_bank_id`);

--
-- Indexes for table `task_instrument_snapshot_aspects`
--
ALTER TABLE `task_instrument_snapshot_aspects`
  ADD PRIMARY KEY (`id`),
  ADD KEY `snapshot_id` (`snapshot_id`);

--
-- Indexes for table `task_question_snapshots`
--
ALTER TABLE `task_question_snapshots`
  ADD PRIMARY KEY (`id`),
  ADD KEY `task_id` (`task_id`),
  ADD KEY `source_bank_id` (`source_bank_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD KEY `period_id` (`period_id`),
  ADD KEY `fk_users_payment_verified_by` (`payment_verified_by`),
  ADD KEY `fk_users_narasumber_verified_by` (`narasumber_verified_by`),
  ADD KEY `fk_users_dosen_verification_verified_by` (`dosen_verification_verified_by`);

--
-- Indexes for table `user_period_profile_snapshots`
--
ALTER TABLE `user_period_profile_snapshots`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_user_period_profile_role` (`user_id`,`period_id`,`role`),
  ADD KEY `idx_upps_period_role` (`period_id`,`role`),
  ADD KEY `idx_upps_source_submission` (`source_submission_id`);

--
-- Indexes for table `user_period_roles`
--
ALTER TABLE `user_period_roles`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_user_period_role` (`user_id`,`period_id`,`role`),
  ADD KEY `idx_upr_period_role` (`period_id`,`role`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `app_settings`
--
ALTER TABLE `app_settings`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `certificates`
--
ALTER TABLE `certificates`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=18;

--
-- AUTO_INCREMENT for table `certificate_distribution_logs`
--
ALTER TABLE `certificate_distribution_logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=25;

--
-- AUTO_INCREMENT for table `certificate_settings`
--
ALTER TABLE `certificate_settings`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `certificate_templates`
--
ALTER TABLE `certificate_templates`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `classes`
--
ALTER TABLE `classes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=182;

--
-- AUTO_INCREMENT for table `class_members`
--
ALTER TABLE `class_members`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=86;

--
-- AUTO_INCREMENT for table `class_narasumber`
--
ALTER TABLE `class_narasumber`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=69;

--
-- AUTO_INCREMENT for table `cohorts`
--
ALTER TABLE `cohorts`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=44;

--
-- AUTO_INCREMENT for table `dosen_verification_submissions`
--
ALTER TABLE `dosen_verification_submissions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `grades`
--
ALTER TABLE `grades`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=19;

--
-- AUTO_INCREMENT for table `grade_aspects`
--
ALTER TABLE `grade_aspects`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=784;

--
-- AUTO_INCREMENT for table `instruments`
--
ALTER TABLE `instruments`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT for table `instrument_aspects`
--
ALTER TABLE `instrument_aspects`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=229;

--
-- AUTO_INCREMENT for table `instrument_banks`
--
ALTER TABLE `instrument_banks`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `instrument_bank_aspects`
--
ALTER TABLE `instrument_bank_aspects`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=184;

--
-- AUTO_INCREMENT for table `materials`
--
ALTER TABLE `materials`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=16;

--
-- AUTO_INCREMENT for table `mcq_answers`
--
ALTER TABLE `mcq_answers`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=331;

--
-- AUTO_INCREMENT for table `narasumber_submissions`
--
ALTER TABLE `narasumber_submissions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;

--
-- AUTO_INCREMENT for table `password_reset_tokens`
--
ALTER TABLE `password_reset_tokens`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `payment_submissions`
--
ALTER TABLE `payment_submissions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `periods`
--
ALTER TABLE `periods`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `profiles`
--
ALTER TABLE `profiles`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=118;

--
-- AUTO_INCREMENT for table `public_documents`
--
ALTER TABLE `public_documents`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- AUTO_INCREMENT for table `questions`
--
ALTER TABLE `questions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=434;

--
-- AUTO_INCREMENT for table `question_banks`
--
ALTER TABLE `question_banks`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `question_bank_items`
--
ALTER TABLE `question_bank_items`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=52;

--
-- AUTO_INCREMENT for table `revisions`
--
ALTER TABLE `revisions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `revision_threads`
--
ALTER TABLE `revision_threads`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=29;

--
-- AUTO_INCREMENT for table `schedule_slots`
--
ALTER TABLE `schedule_slots`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=96;

--
-- AUTO_INCREMENT for table `schedule_slot_classes`
--
ALTER TABLE `schedule_slot_classes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=100;

--
-- AUTO_INCREMENT for table `schedule_visibility`
--
ALTER TABLE `schedule_visibility`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `schema_migrations`
--
ALTER TABLE `schema_migrations`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=19;

--
-- AUTO_INCREMENT for table `submissions`
--
ALTER TABLE `submissions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=44;

--
-- AUTO_INCREMENT for table `submission_mcq_attempts`
--
ALTER TABLE `submission_mcq_attempts`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT for table `submission_upload_history`
--
ALTER TABLE `submission_upload_history`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- AUTO_INCREMENT for table `survey_activations`
--
ALTER TABLE `survey_activations`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=15;

--
-- AUTO_INCREMENT for table `survey_activation_mappings`
--
ALTER TABLE `survey_activation_mappings`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=18;

--
-- AUTO_INCREMENT for table `survey_activation_responses`
--
ALTER TABLE `survey_activation_responses`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `survey_activation_response_answers`
--
ALTER TABLE `survey_activation_response_answers`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=202;

--
-- AUTO_INCREMENT for table `survey_banks`
--
ALTER TABLE `survey_banks`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=18;

--
-- AUTO_INCREMENT for table `survey_bank_questions`
--
ALTER TABLE `survey_bank_questions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=108;

--
-- AUTO_INCREMENT for table `survey_eval_answer_items`
--
ALTER TABLE `survey_eval_answer_items`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;

--
-- AUTO_INCREMENT for table `survey_eval_responses`
--
ALTER TABLE `survey_eval_responses`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `survey_eval_sessions`
--
ALTER TABLE `survey_eval_sessions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `survey_eval_session_narasumbers`
--
ALTER TABLE `survey_eval_session_narasumbers`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT for table `survey_eval_session_tasks`
--
ALTER TABLE `survey_eval_session_tasks`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `survey_instances`
--
ALTER TABLE `survey_instances`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT for table `survey_instance_questions`
--
ALTER TABLE `survey_instance_questions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=44;

--
-- AUTO_INCREMENT for table `survey_isc1_assignments`
--
ALTER TABLE `survey_isc1_assignments`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `survey_isc1_materials`
--
ALTER TABLE `survey_isc1_materials`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `survey_isc1_narasumbers`
--
ALTER TABLE `survey_isc1_narasumbers`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `survey_ojc_categories`
--
ALTER TABLE `survey_ojc_categories`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `survey_phase_mappings`
--
ALTER TABLE `survey_phase_mappings`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `survey_responses`
--
ALTER TABLE `survey_responses`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `survey_response_answers`
--
ALTER TABLE `survey_response_answers`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `tasks`
--
ALTER TABLE `tasks`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=199;

--
-- AUTO_INCREMENT for table `task_attendance_records`
--
ALTER TABLE `task_attendance_records`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=24;

--
-- AUTO_INCREMENT for table `task_instruments`
--
ALTER TABLE `task_instruments`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=13;

--
-- AUTO_INCREMENT for table `task_instrument_snapshots`
--
ALTER TABLE `task_instrument_snapshots`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=163;

--
-- AUTO_INCREMENT for table `task_instrument_snapshot_aspects`
--
ALTER TABLE `task_instrument_snapshot_aspects`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3351;

--
-- AUTO_INCREMENT for table `task_question_snapshots`
--
ALTER TABLE `task_question_snapshots`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=430;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=55;

--
-- AUTO_INCREMENT for table `user_period_profile_snapshots`
--
ALTER TABLE `user_period_profile_snapshots`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=32;

--
-- AUTO_INCREMENT for table `user_period_roles`
--
ALTER TABLE `user_period_roles`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=34;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `certificates`
--
ALTER TABLE `certificates`
  ADD CONSTRAINT `certificates_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `certificates_ibfk_2` FOREIGN KEY (`period_id`) REFERENCES `periods` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `certificates_ibfk_3` FOREIGN KEY (`class_id`) REFERENCES `classes` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `certificates_ibfk_4` FOREIGN KEY (`template_id`) REFERENCES `certificate_templates` (`id`),
  ADD CONSTRAINT `certificates_ibfk_5` FOREIGN KEY (`published_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `certificate_distribution_logs`
--
ALTER TABLE `certificate_distribution_logs`
  ADD CONSTRAINT `certificate_distribution_logs_ibfk_1` FOREIGN KEY (`requested_by`) REFERENCES `users` (`id`);

--
-- Constraints for table `certificate_settings`
--
ALTER TABLE `certificate_settings`
  ADD CONSTRAINT `certificate_settings_ibfk_1` FOREIGN KEY (`updated_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `certificate_templates`
--
ALTER TABLE `certificate_templates`
  ADD CONSTRAINT `certificate_templates_ibfk_1` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`);

--
-- Constraints for table `classes`
--
ALTER TABLE `classes`
  ADD CONSTRAINT `classes_ibfk_1` FOREIGN KEY (`period_id`) REFERENCES `periods` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_classes_cohort` FOREIGN KEY (`cohort_id`) REFERENCES `cohorts` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `class_members`
--
ALTER TABLE `class_members`
  ADD CONSTRAINT `class_members_ibfk_1` FOREIGN KEY (`class_id`) REFERENCES `classes` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `class_members_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `class_narasumber`
--
ALTER TABLE `class_narasumber`
  ADD CONSTRAINT `class_narasumber_ibfk_1` FOREIGN KEY (`class_id`) REFERENCES `classes` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `class_narasumber_ibfk_2` FOREIGN KEY (`narasumber_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `cohorts`
--
ALTER TABLE `cohorts`
  ADD CONSTRAINT `cohorts_ibfk_1` FOREIGN KEY (`period_id`) REFERENCES `periods` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `cohorts_ibfk_2` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `dosen_verification_submissions`
--
ALTER TABLE `dosen_verification_submissions`
  ADD CONSTRAINT `fk_dvs_period` FOREIGN KEY (`period_id`) REFERENCES `periods` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_dvs_reviewer` FOREIGN KEY (`reviewed_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_dvs_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `grades`
--
ALTER TABLE `grades`
  ADD CONSTRAINT `grades_ibfk_1` FOREIGN KEY (`submission_id`) REFERENCES `submissions` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `grades_ibfk_2` FOREIGN KEY (`narasumber_id`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `grades_ibfk_3` FOREIGN KEY (`instrument_id`) REFERENCES `instruments` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `grade_aspects`
--
ALTER TABLE `grade_aspects`
  ADD CONSTRAINT `grade_aspects_ibfk_1` FOREIGN KEY (`grade_id`) REFERENCES `grades` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `grade_aspects_ibfk_2` FOREIGN KEY (`aspect_id`) REFERENCES `instrument_aspects` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `instruments`
--
ALTER TABLE `instruments`
  ADD CONSTRAINT `instruments_ibfk_1` FOREIGN KEY (`period_id`) REFERENCES `periods` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `instruments_ibfk_2` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`);

--
-- Constraints for table `instrument_aspects`
--
ALTER TABLE `instrument_aspects`
  ADD CONSTRAINT `instrument_aspects_ibfk_1` FOREIGN KEY (`instrument_id`) REFERENCES `instruments` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `instrument_banks`
--
ALTER TABLE `instrument_banks`
  ADD CONSTRAINT `instrument_banks_ibfk_1` FOREIGN KEY (`period_id`) REFERENCES `periods` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `instrument_banks_ibfk_2` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `instrument_bank_aspects`
--
ALTER TABLE `instrument_bank_aspects`
  ADD CONSTRAINT `instrument_bank_aspects_ibfk_1` FOREIGN KEY (`bank_id`) REFERENCES `instrument_banks` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `materials`
--
ALTER TABLE `materials`
  ADD CONSTRAINT `materials_ibfk_1` FOREIGN KEY (`period_id`) REFERENCES `periods` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `materials_ibfk_2` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`);

--
-- Constraints for table `mcq_answers`
--
ALTER TABLE `mcq_answers`
  ADD CONSTRAINT `mcq_answers_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `mcq_answers_ibfk_2` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `mcq_answers_ibfk_3` FOREIGN KEY (`question_id`) REFERENCES `questions` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `narasumber_submissions`
--
ALTER TABLE `narasumber_submissions`
  ADD CONSTRAINT `narasumber_submissions_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `narasumber_submissions_ibfk_2` FOREIGN KEY (`period_id`) REFERENCES `periods` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `narasumber_submissions_ibfk_3` FOREIGN KEY (`reviewed_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `password_reset_tokens`
--
ALTER TABLE `password_reset_tokens`
  ADD CONSTRAINT `fk_password_reset_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `payment_submissions`
--
ALTER TABLE `payment_submissions`
  ADD CONSTRAINT `payment_submissions_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `payment_submissions_ibfk_2` FOREIGN KEY (`period_id`) REFERENCES `periods` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `payment_submissions_ibfk_3` FOREIGN KEY (`reviewed_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `profiles`
--
ALTER TABLE `profiles`
  ADD CONSTRAINT `fk_profiles_selected_class` FOREIGN KEY (`selected_class_id`) REFERENCES `classes` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `profiles_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `public_documents`
--
ALTER TABLE `public_documents`
  ADD CONSTRAINT `public_documents_ibfk_1` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `questions`
--
ALTER TABLE `questions`
  ADD CONSTRAINT `questions_ibfk_1` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `question_banks`
--
ALTER TABLE `question_banks`
  ADD CONSTRAINT `question_banks_ibfk_1` FOREIGN KEY (`period_id`) REFERENCES `periods` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `question_banks_ibfk_2` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `question_bank_items`
--
ALTER TABLE `question_bank_items`
  ADD CONSTRAINT `question_bank_items_ibfk_1` FOREIGN KEY (`bank_id`) REFERENCES `question_banks` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `revisions`
--
ALTER TABLE `revisions`
  ADD CONSTRAINT `revisions_ibfk_1` FOREIGN KEY (`submission_id`) REFERENCES `submissions` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `revisions_ibfk_2` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`);

--
-- Constraints for table `revision_threads`
--
ALTER TABLE `revision_threads`
  ADD CONSTRAINT `revision_threads_ibfk_1` FOREIGN KEY (`submission_id`) REFERENCES `submissions` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `revision_threads_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `schedule_slots`
--
ALTER TABLE `schedule_slots`
  ADD CONSTRAINT `fk_schedule_slots_material` FOREIGN KEY (`material_id`) REFERENCES `materials` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_schedule_slots_task` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `schedule_slots_ibfk_1` FOREIGN KEY (`period_id`) REFERENCES `periods` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `schedule_slot_classes`
--
ALTER TABLE `schedule_slot_classes`
  ADD CONSTRAINT `schedule_slot_classes_ibfk_1` FOREIGN KEY (`schedule_slot_id`) REFERENCES `schedule_slots` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `schedule_slot_classes_ibfk_2` FOREIGN KEY (`class_id`) REFERENCES `classes` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `schedule_slot_classes_ibfk_3` FOREIGN KEY (`narasumber_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `schedule_visibility`
--
ALTER TABLE `schedule_visibility`
  ADD CONSTRAINT `schedule_visibility_ibfk_1` FOREIGN KEY (`period_id`) REFERENCES `periods` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `schedule_visibility_ibfk_2` FOREIGN KEY (`updated_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `submissions`
--
ALTER TABLE `submissions`
  ADD CONSTRAINT `submissions_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `submissions_ibfk_2` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `submissions_ibfk_3` FOREIGN KEY (`period_id`) REFERENCES `periods` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `submission_mcq_attempts`
--
ALTER TABLE `submission_mcq_attempts`
  ADD CONSTRAINT `submission_mcq_attempts_ibfk_1` FOREIGN KEY (`submission_id`) REFERENCES `submissions` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `submission_mcq_attempts_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `submission_mcq_attempts_ibfk_3` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `submission_upload_history`
--
ALTER TABLE `submission_upload_history`
  ADD CONSTRAINT `submission_upload_history_ibfk_1` FOREIGN KEY (`submission_id`) REFERENCES `submissions` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `survey_activations`
--
ALTER TABLE `survey_activations`
  ADD CONSTRAINT `survey_activations_ibfk_1` FOREIGN KEY (`period_id`) REFERENCES `periods` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `survey_activations_ibfk_2` FOREIGN KEY (`bank_id`) REFERENCES `survey_banks` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `survey_activations_ibfk_3` FOREIGN KEY (`ojc_category_id`) REFERENCES `survey_ojc_categories` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `survey_activations_ibfk_4` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `survey_activation_mappings`
--
ALTER TABLE `survey_activation_mappings`
  ADD CONSTRAINT `fk_sam_isc1_assignment` FOREIGN KEY (`isc1_assignment_id`) REFERENCES `survey_isc1_assignments` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `survey_activation_mappings_ibfk_1` FOREIGN KEY (`activation_id`) REFERENCES `survey_activations` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `survey_activation_mappings_ibfk_2` FOREIGN KEY (`mapping_id`) REFERENCES `survey_phase_mappings` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `survey_activation_mappings_ibfk_3` FOREIGN KEY (`bank_id`) REFERENCES `survey_banks` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `survey_activation_responses`
--
ALTER TABLE `survey_activation_responses`
  ADD CONSTRAINT `survey_activation_responses_ibfk_1` FOREIGN KEY (`activation_id`) REFERENCES `survey_activations` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `survey_activation_responses_ibfk_2` FOREIGN KEY (`mapping_id`) REFERENCES `survey_phase_mappings` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `survey_activation_responses_ibfk_3` FOREIGN KEY (`ojc_category_id`) REFERENCES `survey_ojc_categories` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `survey_activation_responses_ibfk_4` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `survey_activation_response_answers`
--
ALTER TABLE `survey_activation_response_answers`
  ADD CONSTRAINT `fk_sara_isc1_assignment` FOREIGN KEY (`isc1_assignment_id`) REFERENCES `survey_isc1_assignments` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `survey_activation_response_answers_ibfk_1` FOREIGN KEY (`response_id`) REFERENCES `survey_activation_responses` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `survey_activation_response_answers_ibfk_2` FOREIGN KEY (`question_id`) REFERENCES `survey_bank_questions` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `survey_banks`
--
ALTER TABLE `survey_banks`
  ADD CONSTRAINT `survey_banks_ibfk_1` FOREIGN KEY (`period_id`) REFERENCES `periods` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `survey_banks_ibfk_2` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `survey_bank_questions`
--
ALTER TABLE `survey_bank_questions`
  ADD CONSTRAINT `survey_bank_questions_ibfk_1` FOREIGN KEY (`bank_id`) REFERENCES `survey_banks` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `survey_eval_answer_items`
--
ALTER TABLE `survey_eval_answer_items`
  ADD CONSTRAINT `survey_eval_answer_items_ibfk_1` FOREIGN KEY (`response_id`) REFERENCES `survey_eval_responses` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `survey_eval_answer_items_ibfk_2` FOREIGN KEY (`narasumber_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `survey_eval_answer_items_ibfk_3` FOREIGN KEY (`question_id`) REFERENCES `survey_instance_questions` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `survey_eval_responses`
--
ALTER TABLE `survey_eval_responses`
  ADD CONSTRAINT `survey_eval_responses_ibfk_1` FOREIGN KEY (`session_id`) REFERENCES `survey_eval_sessions` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `survey_eval_responses_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `survey_eval_sessions`
--
ALTER TABLE `survey_eval_sessions`
  ADD CONSTRAINT `survey_eval_sessions_ibfk_1` FOREIGN KEY (`survey_instance_id`) REFERENCES `survey_instances` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `survey_eval_sessions_ibfk_2` FOREIGN KEY (`period_id`) REFERENCES `periods` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `survey_eval_sessions_ibfk_3` FOREIGN KEY (`class_id`) REFERENCES `classes` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `survey_eval_sessions_ibfk_5` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `survey_eval_session_narasumbers`
--
ALTER TABLE `survey_eval_session_narasumbers`
  ADD CONSTRAINT `survey_eval_session_narasumbers_ibfk_1` FOREIGN KEY (`session_id`) REFERENCES `survey_eval_sessions` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `survey_eval_session_narasumbers_ibfk_2` FOREIGN KEY (`narasumber_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `survey_eval_session_tasks`
--
ALTER TABLE `survey_eval_session_tasks`
  ADD CONSTRAINT `survey_eval_session_tasks_ibfk_1` FOREIGN KEY (`session_id`) REFERENCES `survey_eval_sessions` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `survey_eval_session_tasks_ibfk_2` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `survey_instances`
--
ALTER TABLE `survey_instances`
  ADD CONSTRAINT `survey_instances_ibfk_1` FOREIGN KEY (`bank_id`) REFERENCES `survey_banks` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `survey_instances_ibfk_2` FOREIGN KEY (`period_id`) REFERENCES `periods` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `survey_instances_ibfk_3` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `survey_instance_questions`
--
ALTER TABLE `survey_instance_questions`
  ADD CONSTRAINT `survey_instance_questions_ibfk_1` FOREIGN KEY (`instance_id`) REFERENCES `survey_instances` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `survey_isc1_assignments`
--
ALTER TABLE `survey_isc1_assignments`
  ADD CONSTRAINT `fk_survey_isc1_assignments_bank` FOREIGN KEY (`bank_id`) REFERENCES `survey_banks` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_survey_isc1_assignments_cohort` FOREIGN KEY (`cohort_id`) REFERENCES `cohorts` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_survey_isc1_assignments_created_by` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_survey_isc1_assignments_material` FOREIGN KEY (`material_id`) REFERENCES `survey_isc1_materials` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_survey_isc1_assignments_narasumber` FOREIGN KEY (`narasumber_id`) REFERENCES `survey_isc1_narasumbers` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_survey_isc1_assignments_period` FOREIGN KEY (`period_id`) REFERENCES `periods` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `survey_isc1_materials`
--
ALTER TABLE `survey_isc1_materials`
  ADD CONSTRAINT `fk_survey_isc1_materials_created_by` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_survey_isc1_materials_period` FOREIGN KEY (`period_id`) REFERENCES `periods` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `survey_isc1_narasumbers`
--
ALTER TABLE `survey_isc1_narasumbers`
  ADD CONSTRAINT `fk_survey_isc1_narasumbers_created_by` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_survey_isc1_narasumbers_period` FOREIGN KEY (`period_id`) REFERENCES `periods` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `survey_ojc_categories`
--
ALTER TABLE `survey_ojc_categories`
  ADD CONSTRAINT `survey_ojc_categories_ibfk_1` FOREIGN KEY (`period_id`) REFERENCES `periods` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `survey_ojc_categories_ibfk_2` FOREIGN KEY (`bank_id`) REFERENCES `survey_banks` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `survey_ojc_categories_ibfk_3` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `survey_phase_mappings`
--
ALTER TABLE `survey_phase_mappings`
  ADD CONSTRAINT `fk_spm_bank` FOREIGN KEY (`bank_id`) REFERENCES `survey_banks` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `survey_phase_mappings_ibfk_1` FOREIGN KEY (`period_id`) REFERENCES `periods` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `survey_phase_mappings_ibfk_2` FOREIGN KEY (`class_id`) REFERENCES `classes` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `survey_phase_mappings_ibfk_3` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `survey_phase_mappings_ibfk_4` FOREIGN KEY (`narasumber_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `survey_phase_mappings_ibfk_5` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `survey_responses`
--
ALTER TABLE `survey_responses`
  ADD CONSTRAINT `survey_responses_ibfk_1` FOREIGN KEY (`instance_id`) REFERENCES `survey_instances` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `survey_responses_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `survey_response_answers`
--
ALTER TABLE `survey_response_answers`
  ADD CONSTRAINT `survey_response_answers_ibfk_1` FOREIGN KEY (`response_id`) REFERENCES `survey_responses` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `survey_response_answers_ibfk_2` FOREIGN KEY (`question_id`) REFERENCES `survey_instance_questions` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `tasks`
--
ALTER TABLE `tasks`
  ADD CONSTRAINT `tasks_ibfk_1` FOREIGN KEY (`period_id`) REFERENCES `periods` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `tasks_ibfk_2` FOREIGN KEY (`class_id`) REFERENCES `classes` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `task_attendance_records`
--
ALTER TABLE `task_attendance_records`
  ADD CONSTRAINT `fk_task_attendance_records_task` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_task_attendance_records_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `task_attendance_settings`
--
ALTER TABLE `task_attendance_settings`
  ADD CONSTRAINT `fk_task_attendance_settings_task` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_task_attendance_settings_user` FOREIGN KEY (`updated_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `task_instruments`
--
ALTER TABLE `task_instruments`
  ADD CONSTRAINT `task_instruments_ibfk_1` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `task_instruments_ibfk_2` FOREIGN KEY (`instrument_id`) REFERENCES `instruments` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `task_instrument_snapshots`
--
ALTER TABLE `task_instrument_snapshots`
  ADD CONSTRAINT `task_instrument_snapshots_ibfk_1` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `task_instrument_snapshots_ibfk_2` FOREIGN KEY (`source_bank_id`) REFERENCES `instrument_banks` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `task_instrument_snapshot_aspects`
--
ALTER TABLE `task_instrument_snapshot_aspects`
  ADD CONSTRAINT `task_instrument_snapshot_aspects_ibfk_1` FOREIGN KEY (`snapshot_id`) REFERENCES `task_instrument_snapshots` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `task_question_snapshots`
--
ALTER TABLE `task_question_snapshots`
  ADD CONSTRAINT `task_question_snapshots_ibfk_1` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `task_question_snapshots_ibfk_2` FOREIGN KEY (`source_bank_id`) REFERENCES `question_banks` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `users`
--
ALTER TABLE `users`
  ADD CONSTRAINT `fk_users_dosen_verification_verified_by` FOREIGN KEY (`dosen_verification_verified_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_users_narasumber_verified_by` FOREIGN KEY (`narasumber_verified_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_users_payment_verified_by` FOREIGN KEY (`payment_verified_by`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `users_ibfk_1` FOREIGN KEY (`period_id`) REFERENCES `periods` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `user_period_profile_snapshots`
--
ALTER TABLE `user_period_profile_snapshots`
  ADD CONSTRAINT `fk_upps_narasumber_submission` FOREIGN KEY (`source_submission_id`) REFERENCES `narasumber_submissions` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_upps_period` FOREIGN KEY (`period_id`) REFERENCES `periods` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_upps_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `user_period_roles`
--
ALTER TABLE `user_period_roles`
  ADD CONSTRAINT `fk_upr_period` FOREIGN KEY (`period_id`) REFERENCES `periods` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_upr_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
