-- Aviso novo: novidades do PBE (servidor de testes). Opcional e desligado
-- em todos os servidores — cada um liga no painel se quiser.
ALTER TABLE guild_config ADD COLUMN pbe_enabled INTEGER NOT NULL DEFAULT 0;
ALTER TABLE guild_config ADD COLUMN pbe_channel_id TEXT;
ALTER TABLE guild_config ADD COLUMN pbe_role_id TEXT;
ALTER TABLE guild_config ADD COLUMN pbe_last_error TEXT;
ALTER TABLE guild_config ADD COLUMN pbe_last_error_at TEXT;
