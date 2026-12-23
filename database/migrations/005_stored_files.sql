-- Uploaded files (images and CVs) are stored in the database itself, so uploads work the same
-- on localhost, Hostinger and Vercel (whose server disk is temporary) without any extra service.
-- Images are served at /media/... with long browser/CDN caching, so the database is rarely hit.
SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS stored_files (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  area ENUM('public', 'private') NOT NULL,
  path VARCHAR(191) NOT NULL,
  mime_type VARCHAR(120) NOT NULL,
  size_bytes INT UNSIGNED NOT NULL,
  data LONGBLOB NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_stored_files_area_path (area, path)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO schema_migrations (version) VALUES ('005_stored_files');
