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
  if ''musculacao'' = any (string_to_array(coalesce(v_tipo, ''''), '','')) and not public.metade_das_series(p_perfil, public.hoje_brasilia()) then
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
    raise exception using message = U&''\00E1gua \00E9 pela meta em ml (registrar_agua)'', errcode = ''22023'';
  end if;
  if p_tipo in (''venci'', ''jejum'') then
    raise exception using message = U&''esse h\00E1bito n\00E3o \00E9 marcado \00E0 m\00E3o'', errcode = ''22023'';
  end if;
  if p_tipo in (''treino'', ''refeicao'') and p_foto_path is null then
    raise exception using message = U&''foto obrigat\00F3ria'', errcode = ''22023'';
  end if;
  if p_tipo = ''treino'' and (coalesce(p_tipo_treino, '''') = '''' or exists (
    select 1 from unnest(string_to_array(p_tipo_treino, '','')) x
    where x not in (''musculacao'', ''caminhada'', ''corrida'', ''funcional'', ''hyrox'', ''beach_tennis'',
      ''bike_indoor'', ''pilates'', ''yoga'', ''outro'')
  )) then
    raise exception using message = U&''tipo de treino inv\00E1lido'', errcode = ''22023'';
  end if;
  if p_tipo = ''refeicao'' and coalesce(p_refeicao, '''') not in (''cafe'', ''almoco'', ''lanche'', ''jantar'') then
    raise exception using message = U&''escolha a refei\00E7\00E3o'', errcode = ''22023'';
  end if;
  if p_foto_path is not null and split_part(p_foto_path, ''/'', 1) <> auth.uid()::text then
    raise exception ''foto de outra pessoa'' using errcode = ''42501'';
  end if;
  v_primeira := p_tipo <> ''refeicao'' or not exists (
    select 1 from public.checkins c
    where c.perfil_id = auth.uid() and c.tipo = ''refeicao'' and c.dia = public.hoje_brasilia()
  );
  insert into public.checkins (perfil_id, tipo, foto_path, tipo_treino, duracao_minutos, refeicao)
  values (auth.uid(), p_tipo, p_foto_path, left(p_tipo_treino, 200), case when p_tipo = ''treino'' then p_duracao end,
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
