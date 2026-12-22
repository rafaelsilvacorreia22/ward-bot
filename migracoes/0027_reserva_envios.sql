-- Os dois crons (a cada 2 e a cada 15 minutos) caem juntos no mesmo minuto
-- e esvaziavam a fila ao mesmo tempo, mandando a mesma mensagem duas vezes.
-- Agora cada um reserva as linhas que vai mandar antes de enviar.
ALTER TABLE envios_pendentes ADD COLUMN reservado_ate TEXT;
