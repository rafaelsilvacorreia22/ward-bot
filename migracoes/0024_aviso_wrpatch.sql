-- Wild Rift em dois avisos: Notícias (wildrift_*) e Notas de atualização
-- (wrpatch_*), cada um com canal e cargo próprios. Quem já tinha o Wild Rift
-- ligado continua recebendo as notas no mesmo canal de antes.
ALTER TABLE guild_config ADD COLUMN wrpatch_enabled INTEGER NOT NULL DEFAULT 0;
ALTER TABLE guild_config ADD COLUMN wrpatch_channel_id TEXT;
ALTER TABLE guild_config ADD COLUMN wrpatch_role_id TEXT;
ALTER TABLE guild_config ADD COLUMN wrpatch_seeded_at TEXT;
ALTER TABLE guild_config ADD COLUMN wrpatch_last_error TEXT;
ALTER TABLE guild_config ADD COLUMN wrpatch_last_error_at TEXT;
UPDATE guild_config SET wrpatch_enabled = 1, wrpatch_channel_id = wildrift_channel_id,
  wrpatch_role_id = wildrift_role_id, wrpatch_seeded_at = wildrift_seeded_at
  WHERE wildrift_enabled = 1;
