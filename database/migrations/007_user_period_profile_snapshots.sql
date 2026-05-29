CREATE TABLE IF NOT EXISTS user_period_profile_snapshots (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  period_id INT NOT NULL,
  role ENUM('DOSEN','NARASUMBER') NOT NULL,
  source_submission_id INT DEFAULT NULL,
  name VARCHAR(150) DEFAULT NULL,
  email VARCHAR(150) DEFAULT NULL,
  avatar_url VARCHAR(500) DEFAULT NULL,
  nip VARCHAR(30) DEFAULT NULL,
  nidn VARCHAR(20) DEFAULT NULL,
  unit_kerja VARCHAR(255) DEFAULT NULL,
  institution VARCHAR(200) DEFAULT NULL,
  department VARCHAR(200) DEFAULT NULL,
  golongan VARCHAR(20) DEFAULT NULL,
  npwp VARCHAR(20) DEFAULT NULL,
  phone VARCHAR(30) DEFAULT NULL,
  rekening_no VARCHAR(50) DEFAULT NULL,
  rekening_name VARCHAR(100) DEFAULT NULL,
  bank_name VARCHAR(100) DEFAULT NULL,
  cv_file VARCHAR(255) DEFAULT NULL,
  rekening_file VARCHAR(255) DEFAULT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_user_period_profile_role (user_id,period_id,role),
  KEY idx_upps_period_role (period_id,role),
  KEY idx_upps_source_submission (source_submission_id),
  CONSTRAINT fk_upps_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_upps_period FOREIGN KEY (period_id) REFERENCES periods(id) ON DELETE CASCADE,
  CONSTRAINT fk_upps_narasumber_submission FOREIGN KEY (source_submission_id) REFERENCES narasumber_submissions(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO user_period_profile_snapshots (
  user_id,period_id,role,name,email,avatar_url,nip,nidn,unit_kerja,institution,department,golongan,npwp,phone,rekening_no,rekening_name,bank_name,cv_file,rekening_file
)
SELECT u.id,u.period_id,u.role,u.name,u.email,pr.avatar_url,pr.nip,pr.nidn,pr.unit_kerja,pr.institution,pr.department,pr.golongan,pr.npwp,pr.phone,pr.rekening_no,pr.rekening_name,pr.bank_name,pr.cv_file,pr.rekening_file
FROM users u
LEFT JOIN profiles pr ON pr.user_id=u.id
WHERE u.role IN ('DOSEN','NARASUMBER') AND u.period_id IS NOT NULL
ON DUPLICATE KEY UPDATE
  name=VALUES(name),email=VALUES(email),avatar_url=VALUES(avatar_url),nip=VALUES(nip),nidn=VALUES(nidn),unit_kerja=VALUES(unit_kerja),institution=VALUES(institution),department=VALUES(department),golongan=VALUES(golongan),npwp=VALUES(npwp),phone=VALUES(phone),rekening_no=VALUES(rekening_no),rekening_name=VALUES(rekening_name),bank_name=VALUES(bank_name),cv_file=VALUES(cv_file),rekening_file=VALUES(rekening_file);
