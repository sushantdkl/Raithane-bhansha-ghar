-- Apply the new deployment identity without touching POS transactions or flows.
INSERT INTO system_settings (setting_key, setting_value) VALUES
  ('restaurant_name', 'Raithane Daure Chulo'),
  ('restaurant_address', 'Birendranagar-08, Surkhet, Karnali Province, Nepal'),
  ('receipt_footer', 'Thank you for visiting Raithane Daure Chulo!'),
  ('website', 'https://www.raithanedaurechulo.com.np')
ON CONFLICT (setting_key) DO UPDATE
SET setting_value = EXCLUDED.setting_value,
    updated_at = CURRENT_TIMESTAMP;
