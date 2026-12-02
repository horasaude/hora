create table if not exists public.story_denuncias (
  story_id uuid not null references public.stories (id) on delete cascade,
  perfil_id uuid not null references public.perfis (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (story_id, perfil_id)
);

alter table public.story_denuncias enable row level security;
revoke all on public.story_denuncias from anon, authenticated;

create or replace function public.denunciar_story(p_story uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as '
begin
  if not public.tem_acesso_ativo() or not public.story_no_ar(p_story) then
    raise exception ''story fora do ar'' using errcode = ''42501'';
  end if;
  if exists (select 1 from public.stories where id = p_story and perfil_id = auth.uid()) then
    raise exception ''não dá para denunciar o próprio story'' using errcode = ''22023'';
  end if;
  insert into public.story_denuncias (story_id, perfil_id) values (p_story, auth.uid()) on conflict do nothing;
  return found;
end;
';

create or replace function public.stories_no_ar()
returns table (id uuid, perfil_id uuid, autor text, foto_path text, legenda text, created_at timestamptz,
  minha boolean, visto boolean, curtidas integer, curti boolean, comentarios integer)
language sql
stable
security definer
set search_path = public
as '
  select s.id, s.perfil_id, public.autor_story(s.perfil_id), s.foto_path, s.legenda, s.created_at,
    s.perfil_id = auth.uid(),
    exists (select 1 from public.story_vistos v where v.story_id = s.id and v.perfil_id = auth.uid()),
    (select count(*)::int from public.story_curtidas c where c.story_id = s.id),
    exists (select 1 from public.story_curtidas c where c.story_id = s.id and c.perfil_id = auth.uid()),
    (select count(*)::int from public.story_comentarios m where m.story_id = s.id and m.oculto_em is null)
  from public.stories s
  where (public.tem_acesso_ativo() or public.eh_admin())
    and s.apagado_em is null and s.oculto_em is null and s.created_at > now() - interval ''24 hours''
    and not exists (select 1 from public.story_denuncias d where d.story_id = s.id and d.perfil_id = auth.uid())
  order by s.created_at;
';

create or replace function public.denuncias_stories()
returns table (story_id uuid, denuncias integer)
language sql
stable
security definer
set search_path = public
as '
  select d.story_id, count(*)::int from public.story_denuncias d
  where public.eh_admin()
  group by d.story_id;
';

revoke all on function public.denunciar_story(uuid), public.denuncias_stories() from public, anon;
grant execute on function public.denunciar_story(uuid), public.denuncias_stories() to authenticated;
