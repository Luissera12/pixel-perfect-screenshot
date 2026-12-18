CREATE TABLE public.monitor_contact_details (
  contact_id TEXT PRIMARY KEY,
  origin_platform TEXT,
  origin_ad TEXT,
  origin_campaign TEXT,
  origin_ad_set TEXT,
  origin_url TEXT,
  entered_at TIMESTAMPTZ,
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE ON public.monitor_contact_details TO anon, authenticated;
GRANT ALL ON public.monitor_contact_details TO service_role;
ALTER TABLE public.monitor_contact_details ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read demo contact details" ON public.monitor_contact_details
  FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Anyone can create demo contact details" ON public.monitor_contact_details
  FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Anyone can update demo contact details" ON public.monitor_contact_details
  FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

CREATE TABLE public.monitor_contact_custom_fields (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contact_id TEXT NOT NULL REFERENCES public.monitor_contact_details(contact_id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  value TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX monitor_contact_custom_fields_contact_id_created_at_idx
  ON public.monitor_contact_custom_fields (contact_id, created_at ASC, id ASC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.monitor_contact_custom_fields TO anon, authenticated;
GRANT ALL ON public.monitor_contact_custom_fields TO service_role;
ALTER TABLE public.monitor_contact_custom_fields ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read demo contact custom fields" ON public.monitor_contact_custom_fields
  FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Anyone can create demo contact custom fields" ON public.monitor_contact_custom_fields
  FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Anyone can update demo contact custom fields" ON public.monitor_contact_custom_fields
  FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Anyone can delete demo contact custom fields" ON public.monitor_contact_custom_fields
  FOR DELETE TO anon, authenticated USING (true);

INSERT INTO public.monitor_contact_details (contact_id, origin_platform) VALUES
  ('mariana-alves', 'WhatsApp'),
  ('carlos-mendes', 'Instagram'),
  ('fernanda-lima', 'WhatsApp'),
  ('rafael-torres', 'Webchat'),
  ('juliana-ribeiro', 'WhatsApp'),
  ('eduardo-santos', 'Instagram'),
  ('beatriz-martins', 'Webchat'),
  ('lucas-ferreira', 'WhatsApp'),
  ('camila-nunes', 'Instagram');