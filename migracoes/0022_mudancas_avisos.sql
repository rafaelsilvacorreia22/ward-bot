-- Quem ligou, desligou ou trocou o canal de cada aviso (site ou /avisos).
CREATE TABLE IF NOT EXISTS mudancas_avisos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  guild_id TEXT NOT NULL,
  usuario_id TEXT,
  usuario_nome TEXT,
  origem TEXT NOT NULL,      -- 'site' ou 'discord'
  aviso TEXT NOT NULL,       -- coluna: patch, news, sale, skins, youtube, pbe
  acao TEXT NOT NULL,        -- 'ligou', 'desligou', 'canal'
  canal_id TEXT,
  criado TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_mudancas_avisos_criado ON mudancas_avisos (criado);
