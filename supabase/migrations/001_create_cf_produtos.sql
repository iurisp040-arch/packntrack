-- Migration: criar tabela cf_produtos
-- Execute no Supabase SQL Editor

CREATE TABLE IF NOT EXISTS public.cf_produtos (
  id         BIGSERIAL PRIMARY KEY,
  nome       TEXT        NOT NULL,
  preco      NUMERIC     NOT NULL DEFAULT 0,
  categoria  TEXT,
  emoji      TEXT        DEFAULT '📦',
  estoque    INTEGER,
  ativo      BOOLEAN     NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Habilita Row Level Security (RLS)
ALTER TABLE public.cf_produtos ENABLE ROW LEVEL SECURITY;

-- Política: acesso público (mesma que as outras tabelas do projeto)
CREATE POLICY "Public access cf_produtos"
  ON public.cf_produtos
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- Dados de exemplo (opcional)
INSERT INTO public.cf_produtos (nome, preco, categoria, emoji) VALUES
  ('EMBALAGEM KRAFT P',   1.50, 'Embalagens', '📦'),
  ('EMBALAGEM KRAFT M',   2.80, 'Embalagens', '📦'),
  ('EMBALAGEM KRAFT G',   4.20, 'Embalagens', '📦'),
  ('FITA ADESIVA PRO 50M',8.50, 'Acessórios', '🎗️'),
  ('PLÁSTICO BOLHA 10M', 12.00, 'Proteção',   '🫧'),
  ('ETIQUETAS ENVIO X100',15.00,'Acessórios', '🏷️'),
  ('CAIXA PORTA OBJETO M', 6.50,'Organizadores','📥'),
  ('TAG FRÁGIL ADESIVA X50',7.00,'Acessórios','⚠️');
