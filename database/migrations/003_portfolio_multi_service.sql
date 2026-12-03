-- A portfolio project can belong to more than one service
-- (e.g. a website with an admin panel = Website development + Web application development).
-- Run with `npm run db:migrate`, or import once in phpMyAdmin.
SET NAMES utf8mb4;

ALTER TABLE portfolio_projects ADD COLUMN service_ids LONGTEXT NULL AFTER service_id;
UPDATE portfolio_projects SET service_ids = CONCAT('[', service_id, ']') WHERE service_id IS NOT NULL;

INSERT IGNORE INTO schema_migrations (version) VALUES ('003_portfolio_multi_service');
