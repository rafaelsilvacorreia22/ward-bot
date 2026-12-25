-- Conversas privadas do Ward (painel /admin/mensagens). O Discord não avisa o
-- Worker quando alguém responde no privado, então o cron consulta cada
-- conversa aqui listada e guarda o que chegou. Mensagens somem em 180 dias.
CREATE TABLE IF NOT EXISTS conversas (
  usuario_id TEXT PRIMARY KEY,
  canal_id TEXT,
  nome TEXT,
  usuario TEXT,
  avatar TEXT,
  ultima_id TEXT,          -- última mensagem já buscada
  lida_ate TEXT,           -- última mensagem vista no painel
  verificada_em TEXT,
  erro TEXT
) WITHOUT ROWID;

CREATE TABLE IF NOT EXISTS mensagens_dm (
  id TEXT PRIMARY KEY,
  usuario_id TEXT NOT NULL,
  do_ward INTEGER NOT NULL,
  texto TEXT NOT NULL,
  anexos TEXT,
  em TEXT NOT NULL
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS idx_mensagens_dm_usuario ON mensagens_dm (usuario_id, id);

-- Mensagem única para vários donos: uma linha por pessoa e campanha, para
-- ninguém receber duas vezes. status: pendente, enviando, enviada, falhou.
CREATE TABLE IF NOT EXISTS envios_donos (
  campanha TEXT NOT NULL,
  usuario_id TEXT NOT NULL,
  servidores TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pendente',
  erro TEXT,
  em TEXT,
  PRIMARY KEY (campanha, usuario_id)
) WITHOUT ROWID;

-- Quem já recebeu mensagem do Ward pelo painel entra na lista de conversas.
INSERT OR IGNORE INTO conversas (usuario_id, nome, usuario, avatar)
SELECT json_extract(i.value, '$.dono.id'), json_extract(i.value, '$.dono.nome'),
       json_extract(i.value, '$.dono.usuario'), json_extract(i.value, '$.dono.avatar')
FROM bot_state a JOIN bot_state i ON i.key = 'info_servidor_' || substr(a.key, 12)
WHERE a.key LIKE 'aviso_dono_%' AND json_extract(i.value, '$.dono.id') IS NOT NULL;
