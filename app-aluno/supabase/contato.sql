-- WhatsApp do aluno no perfil + pedido de revisão da anamnese.
-- Corrige "Você não tem permissão para fazer isso." ao salvar a anamnese:
-- o app passou a gravar o telefone em profiles, onde a permissão é por coluna.
-- Pode rodar mais de uma vez sem problema.
alter table public.profiles  add column if not exists telefone text;
alter table public.anamneses add column if not exists pedir_refazer boolean not null default false;

grant update (telefone) on public.profiles to authenticated;

-- Conferência: precisa mostrar true
select has_column_privilege('authenticated', 'public.profiles', 'telefone', 'UPDATE') as telefone_liberado;
