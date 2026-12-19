-- Vídeos do Spotlight Brasil (skins e falas em PT-BR) dentro do aviso de
-- Vídeos. Vem ligado para todos; quem não quiser desliga no painel.
ALTER TABLE guild_config ADD COLUMN youtube_spotlight INTEGER NOT NULL DEFAULT 1;
-- Formato dos posts de vídeo: "cartao" (capa, título e botão, como sempre
-- foi) ou "player" (link com o player do YouTube, assiste no Discord).
ALTER TABLE guild_config ADD COLUMN youtube_formato TEXT NOT NULL DEFAULT 'cartao';
