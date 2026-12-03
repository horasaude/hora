create table if not exists public.conquistas (
  id uuid primary key default gen_random_uuid(),
  perfil_id uuid not null references public.perfis (id) on delete cascade,
  tipo text not null check (tipo in ('meta', 'constancia', 'treino', 'alimentacao', 'outra')),
  texto text not null check (char_length(btrim(texto)) between 3 and 500),
  foto_path text check (char_length(foto_path) <= 300 and split_part(foto_path, '/', 1) = perfil_id::text),
  created_at timestamptz not null default now(),
  apagado_em timestamptz,
  oculto_em timestamptz,
  oculto_por uuid references public.perfis (id) on delete set null
);
create index if not exists conquistas_recentes_idx on public.conquistas (created_at desc);

create table if not exists public.conquista_curtidas (
  conquista_id uuid not null references public.conquistas (id) on delete cascade,
  perfil_id uuid not null references public.perfis (id) on delete cascade,
  primary key (conquista_id, perfil_id)
);

create table if not exists public.conquista_comentarios (
  id uuid primary key default gen_random_uuid(),
  conquista_id uuid not null references public.conquistas (id) on delete cascade,
  perfil_id uuid not null references public.perfis (id) on delete cascade,
  texto text not null check (char_length(btrim(texto)) between 1 and 300),
  created_at timestamptz not null default now(),
  oculto_em timestamptz
);
create index if not exists conquista_comentarios_idx on public.conquista_comentarios (conquista_id, created_at);

alter table public.conquistas enable row level security;
alter table public.conquista_curtidas enable row level security;
alter table public.conquista_comentarios enable row level security;
revoke all on public.conquistas, public.conquista_curtidas, public.conquista_comentarios from anon, authenticated;

insert into storage.buckets (id, name, public) values ('mural', 'mural', false) on conflict (id) do nothing;
drop policy if exists "mural fotos: aluna envia na pasta dela" on storage.objects;
create policy "mural fotos: aluna envia na pasta dela" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'mural' and split_part(name, '/', 1) = auth.uid()::text and public.tem_acesso_ativo());
drop policy if exists "mural fotos: comunidade e admin veem" on storage.objects;
create policy "mural fotos: comunidade e admin veem" on storage.objects
  for select to authenticated
  using (bucket_id = 'mural' and (public.tem_acesso_ativo() or public.eh_admin()));

create or replace function public.conquista_no_ar(p_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as '
  select exists (select 1 from public.conquistas c
    where c.id = p_id and c.apagado_em is null and c.oculto_em is null);
';

create or replace function public.publicar_conquista(p_tipo text, p_texto text, p_foto text)
returns uuid
language plpgsql
security definer
set search_path = public
as '
declare
  v_id uuid;
begin
  if not public.tem_acesso_ativo() then
    raise exception ''sem acesso'' using errcode = ''42501'';
  end if;
  if (select count(*) from public.conquistas
      where perfil_id = auth.uid() and created_at > now() - interval ''1 day'') >= 3 then
    raise exception using message = U&''at\00E9 3 conquistas por dia'', errcode = ''P0001'';
  end if;
  insert into public.conquistas (perfil_id, tipo, texto, foto_path)
  values (auth.uid(), p_tipo, btrim(p_texto), nullif(btrim(coalesce(p_foto, '''')), ''''))
  returning id into v_id;
  return v_id;
end;
';

create or replace function public.mural(p_antes timestamptz, p_minhas boolean)
returns table (id uuid, perfil_id uuid, autor text, tipo text, texto text, foto_path text,
  created_at timestamptz, curtidas integer, curti boolean, comentarios integer, minha boolean)
language sql
stable
security definer
set search_path = public
as '
  select c.id, c.perfil_id, public.autor_story(c.perfil_id), c.tipo, c.texto, c.foto_path, c.created_at,
    (select count(*)::int from public.conquista_curtidas k where k.conquista_id = c.id),
    exists (select 1 from public.conquista_curtidas k where k.conquista_id = c.id and k.perfil_id = auth.uid()),
    (select count(*)::int from public.conquista_comentarios m where m.conquista_id = c.id and m.oculto_em is null),
    c.perfil_id = auth.uid()
  from public.conquistas c
  where c.apagado_em is null and c.oculto_em is null
    and (public.tem_acesso_ativo() or public.eh_admin())
    and (p_antes is null or c.created_at < p_antes)
    and (not coalesce(p_minhas, false) or c.perfil_id = auth.uid())
  order by c.created_at desc
  limit 20;
';

create or replace function public.curtir_conquista(p_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as '
begin
  if not public.tem_acesso_ativo() or not public.conquista_no_ar(p_id) then
    raise exception ''conquista fora do ar'' using errcode = ''42501'';
  end if;
  delete from public.conquista_curtidas where conquista_id = p_id and perfil_id = auth.uid();
  if found then
    return false;
  end if;
  insert into public.conquista_curtidas (conquista_id, perfil_id) values (p_id, auth.uid());
  return true;
end;
';

create or replace function public.comentar_conquista(p_id uuid, p_texto text)
returns uuid
language plpgsql
security definer
set search_path = public
as '
declare
  v_id uuid;
begin
  if not public.tem_acesso_ativo() or not public.conquista_no_ar(p_id) then
    raise exception ''conquista fora do ar'' using errcode = ''42501'';
  end if;
  if (select count(*) from public.conquista_comentarios
      where perfil_id = auth.uid() and created_at > now() - interval ''1 hour'') >= 30 then
    raise exception using message = U&''muitos coment\00E1rios, tente daqui a pouco'', errcode = ''P0001'';
  end if;
  insert into public.conquista_comentarios (conquista_id, perfil_id, texto)
  values (p_id, auth.uid(), btrim(p_texto))
  returning id into v_id;
  return v_id;
end;
';

create or replace function public.comentarios_conquista(p_id uuid)
returns table (id uuid, autor text, texto text, created_at timestamptz, meu boolean)
language sql
stable
security definer
set search_path = public
as '
  select m.id, public.autor_story(m.perfil_id), m.texto, m.created_at, m.perfil_id = auth.uid()
  from public.conquista_comentarios m
  where m.conquista_id = p_id and m.oculto_em is null
    and ((public.tem_acesso_ativo() and public.conquista_no_ar(p_id)) or public.eh_admin())
  order by m.created_at;
';

create or replace function public.apagar_conquista(p_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as '
begin
  update public.conquistas set apagado_em = now()
  where id = p_id and perfil_id = auth.uid() and apagado_em is null;
  return found;
end;
';

create or replace function public.ocultar_conquista(p_id uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as '
begin
  if not public.eh_admin() then
    raise exception using message = U&''s\00F3 a equipe'', errcode = ''42501'';
  end if;
  update public.conquistas set oculto_em = now(), oculto_por = auth.uid()
  where id = p_id and oculto_em is null;
  return found;
end;
';

create or replace function public.ocultar_comentario_conquista(p_comentario uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as '
begin
  update public.conquista_comentarios set oculto_em = now()
  where id = p_comentario and oculto_em is null
    and (public.eh_admin() or perfil_id = auth.uid());
  return found;
end;
';

revoke all on function public.conquista_no_ar(uuid) from public, anon, authenticated;
revoke all on function public.publicar_conquista(text, text, text), public.mural(timestamptz, boolean),
  public.curtir_conquista(uuid), public.comentar_conquista(uuid, text), public.comentarios_conquista(uuid),
  public.apagar_conquista(uuid), public.ocultar_conquista(uuid), public.ocultar_comentario_conquista(uuid)
  from public, anon;
grant execute on function public.publicar_conquista(text, text, text), public.mural(timestamptz, boolean),
  public.curtir_conquista(uuid), public.comentar_conquista(uuid, text), public.comentarios_conquista(uuid),
  public.apagar_conquista(uuid), public.ocultar_conquista(uuid), public.ocultar_comentario_conquista(uuid)
  to authenticated;
