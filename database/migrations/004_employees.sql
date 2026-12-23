-- Employees and ID cards.
-- Each card carries a QR code linking to /verify/<verify_token>. The token is long and random,
-- so nobody can guess other employees' links. Re-issuing a card replaces the token, which makes
-- the old card's QR stop verifying. Run with `npm run db:migrate`, or import once in phpMyAdmin.
SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS employees (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  emp_code VARCHAR(30) NOT NULL,
  full_name VARCHAR(120) NOT NULL,
  designation VARCHAR(120) NOT NULL,
  department VARCHAR(120) NULL,
  photo VARCHAR(500) NULL,
  blood_group VARCHAR(5) NULL,
  phone VARCHAR(20) NULL,
  email VARCHAR(191) NULL,
  emergency_name VARCHAR(120) NULL,
  emergency_phone VARCHAR(20) NULL,
  joining_date DATE NULL,
  valid_till DATE NOT NULL,
  status ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
  verify_token VARCHAR(64) NOT NULL,
  card_issued_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  notes TEXT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_employees_code (emp_code),
  UNIQUE KEY uq_employees_token (verify_token),
  KEY idx_employees_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO schema_migrations (version) VALUES ('004_employees');
