ALTER TABLE public.monitor_contact_details
  ADD COLUMN commercial_status TEXT,
  ADD COLUMN ai_analysis TEXT,
  ADD COLUMN ai_analyzed_at TIMESTAMPTZ;

UPDATE public.monitor_contact_details
SET commercial_status = CASE contact_id
  WHEN 'mariana-alves' THEN 'Negociação'
  WHEN 'carlos-mendes' THEN 'Novo contato'
  WHEN 'fernanda-lima' THEN 'Ganho'
  WHEN 'rafael-torres' THEN 'Em avaliação'
  WHEN 'juliana-ribeiro' THEN 'Negociação'
  WHEN 'eduardo-santos' THEN 'Novo contato'
  WHEN 'beatriz-martins' THEN 'Sem interesse'
  WHEN 'lucas-ferreira' THEN 'Negociação'
  WHEN 'camila-nunes' THEN 'Novo contato'
  ELSE commercial_status
END;

ALTER TABLE public.monitor_contact_details
  ADD CONSTRAINT monitor_contact_details_commercial_status_check
  CHECK (commercial_status IS NULL OR commercial_status IN (
    'Novo contato',
    'Em avaliação',
    'Negociação',
    'Ganho',
    'Sem interesse'
  ));