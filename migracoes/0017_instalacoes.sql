-- De onde vem cada instalação do Ward.
--
-- convites: cada clique em "Adicionar ao Discord" no site ganha um código
-- (state) com a origem da pessoa (?ref= do link, ou o canal por onde ela
-- chegou ao site). O Discord devolve esse código em /convite/obrigado junto
-- com o servidor onde o bot entrou. Códigos com mais de 2 dias são apagados.
CREATE TABLE IF NOT EXISTS convites (
  state TEXT PRIMARY KEY,
  origem TEXT NOT NULL,
  criado TEXT NOT NULL DEFAULT (datetime('now'))
) WITHOUT ROWID;

-- Uma linha por instalação. via = 'site' (voltou pelo /convite/obrigado) ou
-- 'detectado' (o cron achou um servidor novo que não passou pelo site:
-- botão de adicionar da lista de bots, perfil do bot no Discord etc.).
CREATE TABLE IF NOT EXISTS instalacoes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  guild_id TEXT NOT NULL,
  origem TEXT NOT NULL,
  via TEXT NOT NULL,
  criado TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS instalacoes_criado ON instalacoes (criado);

-- Servidores onde o bot já foi visto, para o cron perceber quem entrou e
-- quem saiu entre uma rodada e outra.
CREATE TABLE IF NOT EXISTS servidores_vistos (
  guild_id TEXT PRIMARY KEY,
  primeiro TEXT NOT NULL DEFAULT (datetime('now')),
  saiu TEXT
) WITHOUT ROWID;
