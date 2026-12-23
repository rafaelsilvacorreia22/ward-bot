-- Quem mexeu nos avisos agora também guarda as mudanças de layout e ajustes
-- (formato do post, arte, detalhes...): acao 'ajuste' com o texto em detalhe.
ALTER TABLE mudancas_avisos ADD COLUMN detalhe TEXT;
