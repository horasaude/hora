create or replace function public.series_do_treino(p_feito uuid)
returns table (feitas integer, total integer)
language sql
stable
security definer
set search_path = public
as '
  select coalesce(sum(least(greatest(coalesce(
           case when jsonb_typeof(tf.series -> (te.i)::text) = ''number'' then (tf.series ->> (te.i)::text)::integer end, 0), 0),
           te.series)), 0)::integer,
         coalesce(sum(te.series), 0)::integer
  from public.treinos_feitos tf
  join (
    select treino_id, series, (row_number() over (partition by treino_id order by ordem) - 1) as i
    from public.treino_exercicios
  ) te on te.treino_id = tf.treino_id
  where tf.id = p_feito;
';

create or replace function public.metade_das_series(p_perfil uuid, p_dia date)
returns boolean
language sql
stable
security definer
set search_path = public
as '
  select exists (
    select 1 from public.treinos_feitos tf, lateral public.series_do_treino(tf.id) s
    where tf.perfil_id = p_perfil and tf.data = p_dia and tf.concluido_em is not null
      and s.feitas * 2 >= s.total
  );
';

create or replace function public.pontuar_treino(p_perfil uuid)
returns integer
language plpgsql
security definer
set search_path = public
as '
declare
  v_id uuid;
  v_tipo text;
  v_lanc uuid;
begin
  v_id := (select c.id from public.checkins c
    where c.perfil_id = p_perfil and c.tipo = ''treino'' and c.dia = public.hoje_brasilia() and c.invalidado_em is null
    limit 1);
  if v_id is null then
    return 0;
  end if;
  v_tipo := (select c.tipo_treino from public.checkins c where c.id = v_id);
  if v_tipo = ''musculacao'' and not public.metade_das_series(p_perfil, public.hoje_brasilia()) then
    return 0;
  end if;
  v_lanc := public.conceder_pontos(p_perfil, ''treino_foto'', ''checkin'', v_id::text);
  return coalesce((select l.pontos from public.lancamentos_pontos l where l.id = v_lanc), 0);
end;
';

create or replace function public.fazer_checkin(
  p_tipo text, p_foto_path text default null, p_tipo_treino text default null, p_duracao integer default null,
  p_refeicao text default null
)
returns table (id uuid, pontos integer)
language plpgsql
security definer
set search_path = public
as '
declare
  v_id uuid;
  v_acao text;
  v_lanc uuid;
  v_pontos integer;
  v_primeira boolean;
begin
  if not public.tem_acesso_ativo() then
    raise exception ''sem acesso'' using errcode = ''42501'';
  end if;
  if p_tipo = ''agua'' then
    raise exception ''água é pela meta em ml (registrar_agua)'' using errcode = ''22023'';
  end if;
  if p_tipo in (''venci'', ''jejum'') then
    raise exception ''esse hábito não é marcado à mão'' using errcode = ''22023'';
  end if;
  if p_tipo in (''treino'', ''refeicao'') and p_foto_path is null then
    raise exception ''foto obrigatória'' using errcode = ''22023'';
  end if;
  if p_tipo = ''treino'' and coalesce(p_tipo_treino, '''') not in (''musculacao'', ''caminhada'', ''corrida'', ''funcional'', ''outro'') then
    raise exception ''tipo de treino inválido'' using errcode = ''22023'';
  end if;
  if p_tipo = ''refeicao'' and coalesce(p_refeicao, '''') not in (''cafe'', ''almoco'', ''lanche'', ''jantar'') then
    raise exception ''escolha a refeição'' using errcode = ''22023'';
  end if;
  if p_foto_path is not null and split_part(p_foto_path, ''/'', 1) <> auth.uid()::text then
    raise exception ''foto de outra pessoa'' using errcode = ''42501'';
  end if;
  v_primeira := p_tipo <> ''refeicao'' or not exists (
    select 1 from public.checkins c
    where c.perfil_id = auth.uid() and c.tipo = ''refeicao'' and c.dia = public.hoje_brasilia()
  );
  insert into public.checkins (perfil_id, tipo, foto_path, tipo_treino, duracao_minutos, refeicao)
  values (auth.uid(), p_tipo, p_foto_path, left(p_tipo_treino, 60), case when p_tipo = ''treino'' then p_duracao end,
    case when p_tipo = ''refeicao'' then p_refeicao end)
  on conflict (perfil_id, tipo, dia, refeicao) do nothing
  returning checkins.id into v_id;
  if v_id is null then
    v_id := (select c.id from public.checkins c
      where c.perfil_id = auth.uid() and c.tipo = p_tipo and c.dia = public.hoje_brasilia()
        and c.refeicao is not distinct from (case when p_tipo = ''refeicao'' then p_refeicao end)
      limit 1);
    return query select v_id, 0;
    return;
  end if;
  if not v_primeira then
    return query select v_id, 0;
    return;
  end if;
  if p_tipo = ''treino'' then
    v_pontos := public.pontuar_treino(auth.uid());
  else
    v_acao := case p_tipo when ''refeicao'' then ''foto_refeicao'' else p_tipo end;
    v_lanc := public.conceder_pontos(auth.uid(), v_acao, ''checkin'', v_id::text);
    v_pontos := coalesce((select l.pontos from public.lancamentos_pontos l where l.id = v_lanc), 0);
  end if;
  return query select v_id, v_pontos + public.vencer_dia(auth.uid());
end;
';

create or replace function public.pontos_do_treino_concluido()
returns trigger
language plpgsql
security definer
set search_path = public
as '
begin
  if new.concluido_em is not null and new.data = public.hoje_brasilia() then
    perform public.pontuar_treino(new.perfil_id);
  end if;
  return new;
end;
';

drop trigger if exists treinos_feitos_pontos on public.treinos_feitos;
create trigger treinos_feitos_pontos
  after insert or update of series, concluido_em on public.treinos_feitos
  for each row execute function public.pontos_do_treino_concluido();

create or replace function public.minhas_series_hoje()
returns table (feitas integer, total integer)
language sql
stable
security definer
set search_path = public
as '
  select s.feitas, s.total
  from public.treinos_feitos tf, lateral public.series_do_treino(tf.id) s
  where tf.perfil_id = auth.uid() and tf.data = public.hoje_brasilia() and tf.concluido_em is not null
  order by (s.feitas::numeric / greatest(s.total, 1)) desc
  limit 1;
';

revoke all on function public.series_do_treino(uuid), public.metade_das_series(uuid, date), public.pontuar_treino(uuid),
  public.pontos_do_treino_concluido() from public, anon, authenticated;
revoke all on function public.minhas_series_hoje() from public, anon;
grant execute on function public.minhas_series_hoje() to authenticated;
