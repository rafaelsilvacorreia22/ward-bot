-- Formato do post de patch, escolhido por servidor. Todos continuam no
-- "completo" (o post de sempre); "resumido" e "compacto" são opcionais.
-- Os ajustes finos valem para o completo (e a arte/skins também no resumido).
ALTER TABLE guild_config ADD COLUMN patch_formato TEXT NOT NULL DEFAULT 'completo';
ALTER TABLE guild_config ADD COLUMN patch_arte INTEGER NOT NULL DEFAULT 1;
ALTER TABLE guild_config ADD COLUMN patch_detalhes INTEGER NOT NULL DEFAULT 1;
ALTER TABLE guild_config ADD COLUMN patch_skins INTEGER NOT NULL DEFAULT 1;
