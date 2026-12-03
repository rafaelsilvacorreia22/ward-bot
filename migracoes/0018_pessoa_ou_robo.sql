-- Separa pessoa de robô na contagem do site (03/12/2026).
--
-- Robôs que rodam JavaScript (navegador automático, leitor de IA, busca)
-- passam pelo filtro de navegador e de data center, e cada um abre uma única
-- página de build. O sinal que eles não dão é mexer na página: rolar, tocar,
-- mover o mouse ou apertar tecla. A própria página avisa o Ward quando isso
-- acontece, e só aí a pessoa vira "humano".
--
-- rede: nome da operadora/empresa dona do IP (ex.: "Claro S.A."), como o
-- Cloudflare informa. Não identifica ninguém; serve para ver de onde vêm os
-- robôs.
ALTER TABLE pessoas ADD COLUMN humano INTEGER NOT NULL DEFAULT 0;
ALTER TABLE pessoas ADD COLUMN rede TEXT;

-- Histórico (antes do sinal existir): conta como pessoa quem não tem o jeito
-- de robô — robô é quem veio direto, num dia só, e viu uma única página de
-- build de campeão.
UPDATE pessoas SET humano = 1
WHERE convidou = 1 OR entrou = 1 OR dias > 1 OR origem <> 'direto'
   OR hash IN (
     SELECT hash FROM vistas GROUP BY hash
     HAVING COUNT(*) > 1 OR SUM(CASE WHEN caminho LIKE '/build/%' THEN 1 ELSE 0 END) = 0
   );
