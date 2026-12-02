create or replace function public.conceder_pontos_no_dia(p_perfil uuid, p_acao text, p_referencia text, p_dia date)
returns integer
language plpgsql
security definer
set search_path = public
as '
declare
  v_regra public.regras_pontos;
  v_pontos integer;
begin
  perform pg_advisory_xact_lock(hashtext(p_perfil::text || p_acao));
  v_regra := (select r from public.regras_pontos r where r.acao = p_acao);
  if v_regra.acao is null or not v_regra.ativo or v_regra.pontos = 0 then
    return 0;
  end if;
  if v_regra.limite_tipo = ''por_dia'' and (
    select count(*) from public.lancamentos_pontos l
    where l.perfil_id = p_perfil and l.acao = p_acao and l.dia = p_dia and l.pontos > 0
  ) >= v_regra.limite_qtd then
    return 0;
  end if;
  insert into public.lancamentos_pontos (perfil_id, acao, pontos, dia, origem, referencia, motivo)
  values (p_perfil, p_acao, v_regra.pontos, p_dia, ''checkin'', p_referencia, ''registrado depois'')
  on conflict do nothing
  returning pontos into v_pontos;
  return coalesce(v_pontos, 0);
end;
';

create or replace function public.registrar_dia_atrasado(p_dia date, p_tipo text)
returns integer
language plpgsql
security definer
set search_path = public
as '
declare
  v_check uuid;
  v_pontos integer;
  v_inicio date;
begin
  if not public.tem_acesso_ativo() then
    raise exception ''sem acesso'' using errcode = ''42501'';
  end if;
  if p_tipo is null or p_tipo not in (''sono'', ''agua'', ''dieta'') then
    raise exception ''esse hábito não pode ser marcado depois'' using errcode = ''22023'';
  end if;
  v_inicio := (select (p.acesso_inicio_em at time zone ''America/Sao_Paulo'')::date from public.perfis p where p.id = auth.uid());
  if p_dia is null or p_dia >= public.hoje_brasilia() or p_dia < public.hoje_brasilia() - 3 or p_dia < v_inicio then
    raise exception ''só dá para marcar até 3 dias para trás'' using errcode = ''P0001'';
  end if;
  insert into public.checkins (perfil_id, tipo, dia) values (auth.uid(), p_tipo, p_dia)
  on conflict (perfil_id, tipo, dia, refeicao) do nothing
  returning id into v_check;
  if v_check is null then
    return 0;
  end if;
  v_pontos := public.conceder_pontos_no_dia(auth.uid(), p_tipo, v_check::text, p_dia);
  if (
    select count(distinct c.tipo) from public.checkins c
    where c.perfil_id = auth.uid() and c.dia = p_dia and c.invalidado_em is null
      and c.tipo in (''sono'', ''agua'', ''dieta'', ''treino'')
  ) = 4 then
    insert into public.checkins (perfil_id, tipo, dia) values (auth.uid(), ''venci'', p_dia)
    on conflict (perfil_id, tipo, dia, refeicao) do nothing
    returning id into v_check;
    if v_check is not null then
      v_pontos := v_pontos + public.conceder_pontos_no_dia(auth.uid(), ''venci'', v_check::text, p_dia);
    end if;
  end if;
  return v_pontos;
end;
';

revoke all on function public.conceder_pontos_no_dia(uuid, text, text, date) from public, anon, authenticated;
revoke all on function public.registrar_dia_atrasado(date, text) from public, anon;
grant execute on function public.registrar_dia_atrasado(date, text) to authenticated;
