-- Insert support_phone and support_email into site_settings if not exists
INSERT INTO public.site_settings (key, value)
VALUES ('support_phone', '')
ON CONFLICT DO NOTHING;

INSERT INTO public.site_settings (key, value)
VALUES ('support_email', '')
ON CONFLICT DO NOTHING;

-- Add RLS policy for admins to insert site settings (in case ALL doesn't cover it)
-- The existing ALL policy already covers this, so we add a unique constraint on key
ALTER TABLE public.site_settings ADD CONSTRAINT site_settings_key_unique UNIQUE (key);