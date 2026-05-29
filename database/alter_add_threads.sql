-- Jalankan ini jika database sudah ada (tidak perlu import schema ulang)
USE pkdp_db;

CREATE TABLE IF NOT EXISTS revision_threads (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  submission_id INT NOT NULL,
  user_id       INT NOT NULL,
  role          ENUM('DOSEN','NARASUMBER','ADMIN') NOT NULL,
  message       TEXT NOT NULL,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (submission_id) REFERENCES submissions(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id)       REFERENCES users(id) ON DELETE CASCADE
);

SELECT 'revision_threads table created/verified' AS status;
