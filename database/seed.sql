USE pkdp_db;

INSERT INTO certificate_settings (id)
SELECT 1
WHERE NOT EXISTS (SELECT 1 FROM certificate_settings WHERE id = 1);
