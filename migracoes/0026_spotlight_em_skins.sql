-- Os vídeos do Spotlight Brasil passam a sair no canal de Skins novas, com
-- formato próprio (cartão ou player), escolhido no cartão de Skins. Começa
-- igual ao formato que cada servidor já usava nos Vídeos.
ALTER TABLE guild_config ADD COLUMN spotlight_formato TEXT NOT NULL DEFAULT 'cartao';
UPDATE guild_config SET spotlight_formato = youtube_formato;
