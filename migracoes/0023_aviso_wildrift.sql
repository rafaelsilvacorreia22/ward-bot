-- Aviso novo: notícias oficiais do Wild Rift (site da Riot em português).
-- Opcional e desligado em todos os servidores — cada um liga se quiser.
-- wildrift_torneios: os "Torneios de Comunidade" saem toda semana, então
-- vêm desligados; quem quiser recebe.
ALTER TABLE guild_config ADD COLUMN wildrift_enabled INTEGER NOT NULL DEFAULT 0;
ALTER TABLE guild_config ADD COLUMN wildrift_channel_id TEXT;
ALTER TABLE guild_config ADD COLUMN wildrift_role_id TEXT;
ALTER TABLE guild_config ADD COLUMN wildrift_torneios INTEGER NOT NULL DEFAULT 0;
ALTER TABLE guild_config ADD COLUMN wildrift_seeded_at TEXT;
ALTER TABLE guild_config ADD COLUMN wildrift_last_error TEXT;
ALTER TABLE guild_config ADD COLUMN wildrift_last_error_at TEXT;
