-- Wild Rift completo: comandos /wr-build e /wr-build-aram ligados servidor a
-- servidor, e três avisos novos (vídeos do canal oficial, skins novas pelo
-- SkinSpotlights e novidades das publicações oficiais). Tudo começa desligado.
ALTER TABLE guild_config ADD COLUMN wrcomandos_enabled INTEGER NOT NULL DEFAULT 0;
-- Assinatura dos comandos registrados no Discord para o servidor (NULL = nenhum).
ALTER TABLE guild_config ADD COLUMN wrcomandos_registrado TEXT;

ALTER TABLE guild_config ADD COLUMN wrvideos_enabled INTEGER NOT NULL DEFAULT 0;
ALTER TABLE guild_config ADD COLUMN wrvideos_channel_id TEXT;
ALTER TABLE guild_config ADD COLUMN wrvideos_role_id TEXT;
ALTER TABLE guild_config ADD COLUMN wrvideos_formato TEXT NOT NULL DEFAULT 'cartao';
ALTER TABLE guild_config ADD COLUMN wrvideos_last_error TEXT;
ALTER TABLE guild_config ADD COLUMN wrvideos_last_error_at TEXT;

ALTER TABLE guild_config ADD COLUMN wrskins_enabled INTEGER NOT NULL DEFAULT 0;
ALTER TABLE guild_config ADD COLUMN wrskins_channel_id TEXT;
ALTER TABLE guild_config ADD COLUMN wrskins_role_id TEXT;
ALTER TABLE guild_config ADD COLUMN wrskins_formato TEXT NOT NULL DEFAULT 'cartao';
ALTER TABLE guild_config ADD COLUMN wrskins_last_error TEXT;
ALTER TABLE guild_config ADD COLUMN wrskins_last_error_at TEXT;

ALTER TABLE guild_config ADD COLUMN wrsocial_enabled INTEGER NOT NULL DEFAULT 0;
ALTER TABLE guild_config ADD COLUMN wrsocial_channel_id TEXT;
ALTER TABLE guild_config ADD COLUMN wrsocial_role_id TEXT;
ALTER TABLE guild_config ADD COLUMN wrsocial_last_error TEXT;
ALTER TABLE guild_config ADD COLUMN wrsocial_last_error_at TEXT;

-- Uma linha por campeão do Wild Rift, com a última build lida de cada site.
CREATE TABLE IF NOT EXISTS wr_builds (
  campeao TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  arquivo TEXT,
  url_normal TEXT,
  url_aram TEXT,
  normal TEXT,
  aram TEXT,
  lido_em TEXT
);
