# Site Mult Portas

Site interno da equipe: login por conta, Marketing diário em lista,
Mensagens rápidas, manutenção (admin/admin) e personalização de cores.

## Como funciona hoje (sem Supabase)

Com `config.js` vazio, tudo fica salvo no navegador de cada pessoa
(localStorage): contas, contadores, mensagens e aparência. É o modo
atual e continua funcionando sem nenhuma configuração.

## Ligando o Supabase

1. Crie um projeto gratuito em https://supabase.com.
2. No projeto, abra **SQL Editor**, cole o conteúdo de
   `supabase-schema.sql` e execute. Isso cria as tabelas `profiles`,
   `marketing_days` e `messages`, com RLS (cada vendedor só acessa os
   próprios dados; admin acessa todos).
3. Em **Authentication > Providers > Email**, desative a confirmação
   de e-mail ("Confirm email"), porque os logins da equipe usam
   e-mails internos no formato `usuario@multportas.local`.
4. Em **Project Settings > API**, copie a **Project URL** e a
   **anon public key** e preencha `config.js`:

   ```js
   window.MP_SUPABASE_CONFIG = {
     url: "https://SEU-PROJETO.supabase.co",
     anonKey: "SUA-ANON-KEY"
   };
   ```

   A anon key é pública por design; quem protege os dados são as
   políticas RLS. **Nunca** coloque a `service_role` key no site.
5. Publique os arquivos de novo (GitHub Pages). A partir daí o login
   usa o Supabase Auth e contadores, mensagens e aparência sincronizam
   entre aparelhos, com o navegador como cache.

## Contas e manutenção

- A manutenção do site continua abrindo somente com **admin/admin**.
- Com o Supabase ligado, criar conta pela manutenção cadastra o usuário
  no Supabase Auth (e-mail interno `usuario@multportas.local`).
- Para ter um administrador de verdade no banco, crie o usuário no
  painel do Supabase e promova o perfil:

  ```sql
  update public.profiles set role = 'admin' where username = 'seu.usuario';
  ```

- Excluir usuário do Auth e redefinir a senha de outra pessoa exigem a
  `service_role` key. Por segurança isso não roda no navegador: faça
  pelo painel do Supabase (**Authentication > Users**) ou por uma
  Edge Function. Desativar a conta (`active = false`) já bloqueia o
  login pelo site.

## Arquivos

- `index.html`, `styles.css`, `app.js` — o site.
- `config.js` — URL e anon key do Supabase (vazio = modo local).
- `supabase-layer.js` — camada de dados com fallback local.
- `supabase-schema.sql` — tabelas e políticas RLS.
