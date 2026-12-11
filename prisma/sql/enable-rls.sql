-- O Supabase expõe o schema "public" por uma API REST acessível com a chave anon (pública).
-- Com RLS ligado e nenhuma policy, essa API não lê nem grava nada nestas tabelas.
-- O Prisma continua funcionando: ele conecta como dono das tabelas, que não passa pelo RLS.
-- Pode ser executado quantas vezes for preciso. Inclua aqui toda tabela nova.
ALTER TABLE "User" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "SiteSettings" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Event" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "ServicePackage" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "MediaItem" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "LoginAttempt" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "FeaturedArtist" ENABLE ROW LEVEL SECURITY;
