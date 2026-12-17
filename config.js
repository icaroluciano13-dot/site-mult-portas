"use strict";
/*
 * Configuração pública do Supabase.
 *
 * Preencha url e anonKey com os valores do seu projeto
 * (Supabase > Project Settings > API).
 *
 * A anon key é pública por design e só funciona dentro das
 * políticas RLS do supabase-schema.sql. NUNCA coloque aqui a
 * service_role key.
 *
 * Deixando os dois campos vazios, o site continua 100% local,
 * salvando contas e dados no navegador, como hoje.
 */
window.MP_SUPABASE_CONFIG = {
  url: "",
  anonKey: ""
};
