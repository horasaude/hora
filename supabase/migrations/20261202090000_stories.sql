alter table public.regras_pontos
  drop constraint regras_pontos_acao_check,
  add constraint regras_pontos_acao_check check (
    acao in ('treino_foto', 'agua', 'cardio', 'tarefa', 'foto_refeicao', 'aula_concluida', 'duvida_forum', 'duvida_util',
      'live', 'indicacao', 'sono', 'jejum', 'dieta', 'venci', 'story')
    or acao ~ '^extra_[a-f0-9]{8}$'
  );

alter table public.lancamentos_pontos
  drop constraint lancamentos_pontos_acao_check,
  add constraint lancamentos_pontos_acao_check check (
    acao in ('treino_foto', 'agua', 'cardio', 'tarefa', 'foto_refeicao', 'aula_concluida', 'duvida_forum', 'duvida_util',
      'live', 'indicacao', 'desafio_checkin', 'desafio_bonus', 'ajuste', 'estorno', 'sono', 'jejum', 'dieta', 'venci', 'story')
    or acao ~ '^extra_[a-f0-9]{8}$'
  );

insert into public.regras_pontos (acao, nome, pontos, limite_tipo, limite_qtd, ordem)
values ('story', 'Story no app', 5, 'por_dia', 3, 15)
on conflict (acao) do nothing;

create table public.stories (
  id uuid primary key default gen_random_uuid(),
  perfil_id uuid not null references public.perfis (id) on delete cascade,
  foto_path text not null check (char_length(foto_path) between 3 and 300),
  legenda text check (char_length(legenda) <= 150),
  dia date not null default public.hoje_brasilia(),
  created_at timestamptz not null default now(),
  apagado_em timestamptz,
  oculto_em timestamptz,
  oculto_por uuid references public.perfis (id) on delete set null
);
create index stories_recentes_idx on public.stories (created_at desc);
create index stories_perfil_dia_idx on public.stories (perfil_id, dia);

create table public.story_vistos (
  story_id uuid not null references public.stories (id) on delete cascade,
  perfil_id uuid not null references public.perfis (id) on delete cascade,
  primary key (story_id, perfil_id)
);

create table public.story_curtidas (
  story_id uuid not null references public.stories (id) on delete cascade,
  perfil_id uuid not null references public.perfis (id) on delete cascade,
  primary key (story_id, perfil_id)
);

create table public.story_comentarios (
  id uuid primary key default gen_random_uuid(),
  story_id uuid not null references public.stories (id) on delete cascade,
  perfil_id uuid not null references public.perfis (id) on delete cascade,
  texto text not null check (char_length(btrim(texto)) between 1 and 200),
  created_at timestamptz not null default now(),
  oculto_em timestamptz
);
create index story_comentarios_story_idx on public.story_comentarios (story_id, created_at);

alter table public.stories enable row level security;
alter table public.story_vistos enable row level security;
alter table public.story_curtidas enable row level security;
alter table public.story_comentarios enable row level security;
revoke all on public.stories, public.story_vistos, public.story_curtidas, public.story_comentarios from anon, authenticated;
grant select on public.stories to authenticated;

create policy "stories: admin lê" on public.stories for select to authenticated using (public.eh_admin());

create or replace function public.story_no_ar(p_story uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.stories
    where id = p_story and apagado_em is null and oculto_em is null and created_at > now() - interval '24 hours'
  );
$$;

create or replace function public.autor_story(p_perfil uuid)
returns text
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(nullif(btrim(apelido), ''), split_part(btrim(nome), ' ', 1), 'Aluna') from public.perfis where id = p_perfil;
$$;

create or replace function public.publicar_story(p_foto text, p_legenda text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
  v_pontos uuid;
begin
  if not public.tem_acesso_ativo() then
    raise exception 'sem acesso' using errcode = '42501';
  end if;
  if p_foto is null or split_part(p_foto, '/', 1) <> auth.uid()::text then
    raise exception 'foto inválida' using errcode = '22023';
  end if;
  perform pg_advisory_xact_lock(hashtext(auth.uid()::text || 'story'));
  if (select count(*) from public.stories where perfil_id = auth.uid() and dia = public.hoje_brasilia()) >= 3 then
    raise exception 'limite de 3 stories por dia' using errcode = 'P0001';
  end if;
  insert into public.stories (perfil_id, foto_path, legenda)
  values (auth.uid(), p_foto, nullif(btrim(coalesce(p_legenda, '')), ''))
  returning id into v_id;
  v_pontos := public.conceder_pontos(auth.uid(), 'story', 'story', v_id::text);
  return jsonb_build_object('id', v_id, 'pontos',
    coalesce((select pontos from public.lancamentos_pontos where id = v_pontos), 0));
end;
$$;

create or replace function public.stories_no_ar()
returns table (id uuid, perfil_id uuid, autor text, foto_path text, legenda text, created_at timestamptz,
  minha boolean, visto boolean, curtidas integer, curti boolean, comentarios integer)
language sql
stable
security definer
set search_path = public
as $$
  select s.id, s.perfil_id, public.autor_story(s.perfil_id), s.foto_path, s.legenda, s.created_at,
    s.perfil_id = auth.uid(),
    exists (select 1 from public.story_vistos v where v.story_id = s.id and v.perfil_id = auth.uid()),
    (select count(*)::int from public.story_curtidas c where c.story_id = s.id),
    exists (select 1 from public.story_curtidas c where c.story_id = s.id and c.perfil_id = auth.uid()),
    (select count(*)::int from public.story_comentarios m where m.story_id = s.id and m.oculto_em is null)
  from public.stories s
  where (public.tem_acesso_ativo() or public.eh_admin())
    and s.apagado_em is null and s.oculto_em is null and s.created_at > now() - interval '24 hours'
  order by s.created_at;
$$;

create or replace function public.marcar_story_visto(p_story uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if public.tem_acesso_ativo() and public.story_no_ar(p_story) then
    insert into public.story_vistos (story_id, perfil_id) values (p_story, auth.uid()) on conflict do nothing;
  end if;
end;
$$;

create or replace function public.curtir_story(p_story uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.tem_acesso_ativo() or not public.story_no_ar(p_story) then
    raise exception 'story fora do ar' using errcode = '42501';
  end if;
  delete from public.story_curtidas where story_id = p_story and perfil_id = auth.uid();
  if found then
    return false;
  end if;
  insert into public.story_curtidas (story_id, perfil_id) values (p_story, auth.uid());
  return true;
end;
$$;

create or replace function public.comentar_story(p_story uuid, p_texto text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
begin
  if not public.tem_acesso_ativo() or not public.story_no_ar(p_story) then
    raise exception 'story fora do ar' using errcode = '42501';
  end if;
  if (select count(*) from public.story_comentarios
      where perfil_id = auth.uid() and created_at > now() - interval '1 hour') >= 30 then
    raise exception 'muitos comentários, tente daqui a pouco' using errcode = 'P0001';
  end if;
  insert into public.story_comentarios (story_id, perfil_id, texto)
  values (p_story, auth.uid(), btrim(p_texto))
  returning id into v_id;
  return v_id;
end;
$$;

create or replace function public.comentarios_story(p_story uuid)
returns table (id uuid, autor text, texto text, created_at timestamptz, meu boolean)
language sql
stable
security definer
set search_path = public
as $$
  select m.id, public.autor_story(m.perfil_id), m.texto, m.created_at, m.perfil_id = auth.uid()
  from public.story_comentarios m
  where m.story_id = p_story and m.oculto_em is null
    and ((public.tem_acesso_ativo() and public.story_no_ar(p_story)) or public.eh_admin())
  order by m.created_at;
$$;

create or replace function public.apagar_story(p_story uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.stories set apagado_em = now()
  where id = p_story and perfil_id = auth.uid() and apagado_em is null;
  return found;
end;
$$;

create or replace function public.ocultar_story(p_story uuid, p_motivo text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.eh_admin() then
    raise exception 'só a equipe' using errcode = '42501';
  end if;
  update public.stories set oculto_em = now(), oculto_por = auth.uid()
  where id = p_story and oculto_em is null;
  if not found then
    return false;
  end if;
  perform public.estornar_lancamento(l.id, coalesce(nullif(btrim(p_motivo), ''), 'story ocultado'), auth.uid())
  from public.lancamentos_pontos l
  where l.acao = 'story' and l.referencia = p_story::text and l.pontos > 0;
  return true;
end;
$$;

create or replace function public.ocultar_comentario_story(p_comentario uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.story_comentarios set oculto_em = now()
  where id = p_comentario and oculto_em is null
    and (public.eh_admin() or perfil_id = auth.uid());
  return found;
end;
$$;

revoke all on function public.story_no_ar(uuid), public.autor_story(uuid) from public, anon, authenticated;
revoke all on function public.publicar_story(text, text), public.stories_no_ar(), public.marcar_story_visto(uuid),
  public.curtir_story(uuid), public.comentar_story(uuid, text), public.comentarios_story(uuid), public.apagar_story(uuid),
  public.ocultar_story(uuid, text), public.ocultar_comentario_story(uuid) from public, anon;
grant execute on function public.publicar_story(text, text), public.stories_no_ar(), public.marcar_story_visto(uuid),
  public.curtir_story(uuid), public.comentar_story(uuid, text), public.comentarios_story(uuid), public.apagar_story(uuid),
  public.ocultar_story(uuid, text), public.ocultar_comentario_story(uuid) to authenticated;

insert into storage.buckets (id, name, public) values ('stories', 'stories', false) on conflict (id) do nothing;

create policy "stories fotos: aluna envia na pasta dela" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'stories' and split_part(name, '/', 1) = auth.uid()::text and public.tem_acesso_ativo());
create policy "stories fotos: comunidade e admin veem" on storage.objects
  for select to authenticated
  using (bucket_id = 'stories' and (public.tem_acesso_ativo() or public.eh_admin()));
