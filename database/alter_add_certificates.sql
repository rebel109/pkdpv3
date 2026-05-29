CREATE TABLE IF NOT EXISTS certificate_templates (
  id INT AUTO_INCREMENT PRIMARY KEY,
  type ENUM('PESERTA','NARASUMBER') NOT NULL,
  name VARCHAR(200) NOT NULL,
  page1_background_file VARCHAR(500) NOT NULL,
  page2_background_file VARCHAR(500) NOT NULL,
  layout_json JSON NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_by INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT,
  INDEX idx_certificate_templates_type_active (type,is_active)
);

CREATE TABLE IF NOT EXISTS certificate_settings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  signer1_name VARCHAR(200) NULL,
  signer1_title VARCHAR(200) NULL,
  signer1_signature_file VARCHAR(500) NULL,
  signer1_cap_file VARCHAR(500) NULL,
  signer2_name VARCHAR(200) NULL,
  signer2_title VARCHAR(200) NULL,
  signer2_signature_file VARCHAR(500) NULL,
  signer2_cap_file VARCHAR(500) NULL,
  verification_base_url VARCHAR(500) NULL,
  updated_by INT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS certificates (
  id INT AUTO_INCREMENT PRIMARY KEY,
  certificate_no VARCHAR(120) NOT NULL UNIQUE,
  certificate_type ENUM('PESERTA','NARASUMBER') NOT NULL,
  user_id INT NOT NULL,
  period_id INT NULL,
  class_id INT NULL,
  template_id INT NOT NULL,
  status ENUM('draft','published') NOT NULL DEFAULT 'draft',
  issued_at DATETIME NULL,
  published_at DATETIME NULL,
  published_by INT NULL,
  payload_json JSON NULL,
  pdf_file VARCHAR(500) NULL,
  verification_token VARCHAR(120) NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (period_id) REFERENCES periods(id) ON DELETE SET NULL,
  FOREIGN KEY (class_id) REFERENCES classes(id) ON DELETE SET NULL,
  FOREIGN KEY (template_id) REFERENCES certificate_templates(id) ON DELETE RESTRICT,
  FOREIGN KEY (published_by) REFERENCES users(id) ON DELETE SET NULL,
  INDEX idx_certificates_user_status (user_id,status),
  INDEX idx_certificates_type_period (certificate_type,period_id)
);

CREATE TABLE IF NOT EXISTS certificate_distribution_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  certificate_type ENUM('PESERTA','NARASUMBER') NOT NULL,
  mode ENUM('INDIVIDUAL','BATCH') NOT NULL,
  requested_by INT NOT NULL,
  filter_json JSON NULL,
  total_target INT NOT NULL DEFAULT 0,
  total_created INT NOT NULL DEFAULT 0,
  total_published INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (requested_by) REFERENCES users(id) ON DELETE RESTRICT
);

INSERT INTO certificate_settings (id)
SELECT 1
WHERE NOT EXISTS (SELECT 1 FROM certificate_settings WHERE id=1);