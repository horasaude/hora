alter table public.perfis add column if not exists bio text check (char_length(bio) <= 120);
grant update (bio) on public.perfis to authenticated;

create or replace function public.perfil_da_turma(p_perfil uuid)
returns table (nome text, avatar_path text, bio text)
language sql
stable
security definer
set search_path = public
as '
  select public.autor_story(p.id), p.avatar_path, nullif(btrim(coalesce(p.bio, '''')), '''')
  from public.perfis p
  where p.id = p_perfil and (public.tem_acesso_ativo() or public.eh_admin());
';

revoke all on function public.perfil_da_turma(uuid) from public, anon;
grant execute on function public.perfil_da_turma(uuid) to authenticated;
