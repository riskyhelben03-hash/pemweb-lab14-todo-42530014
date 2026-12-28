CREATE DATABASE IF NOT EXISTS db_todo_lab14 CHARACTER SET utf8mb4;
USE db_todo_lab14;

CREATE TABLE IF NOT EXISTS tasks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  category ENUM('Kuliah','Praktikum','Proyek UAS','Pribadi') NOT NULL DEFAULT 'Kuliah',
  priority ENUM('Tinggi','Sedang','Rendah') NOT NULL DEFAULT 'Sedang',
  due_date DATE NULL,
  is_done TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Isi contoh hanya jika tabel kosong.
INSERT INTO tasks (title,category,priority,due_date,is_done)
SELECT * FROM (
  SELECT 'Menyelesaikan Endpoint REST API Express' AS title,'Proyek UAS' AS category,'Tinggi' AS priority,'2026-12-23' AS due_date,0 AS is_done
  UNION ALL SELECT 'Membaca Ulang Materi Event Loop & Promise','Kuliah','Sedang','2026-12-21',1
  UNION ALL SELECT 'Merapikan Validasi Regex Formulir Frontend','Praktikum','Rendah','2026-12-25',0
) AS contoh WHERE NOT EXISTS (SELECT 1 FROM tasks);
