-- Nome de cada servidor por onde o Ward passou: assim o painel de uso ainda
-- sabe o nome depois que o bot sai (antes aparecia "servidor de onde o bot
-- já saiu").
ALTER TABLE servidores_vistos ADD COLUMN nome TEXT;
