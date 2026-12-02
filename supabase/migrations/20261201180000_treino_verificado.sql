alter table public.checkins add column verificado_em timestamptz;
alter table public.checkins add column precisao_m integer check (precisao_m between 0 and 500);

create or replace function public.verificar_treino(p_precisao integer)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'sem login' using errcode = '42501';
  end if;
  if p_precisao is null or p_precisao not between 0 and 500 then
    return false;
  end if;
  update public.checkins
  set verificado_em = now(), precisao_m = p_precisao
  where perfil_id = auth.uid()
    and tipo = 'treino'
    and dia = public.hoje_brasilia()
    and invalidado_em is null
    and verificado_em is null
    and created_at > now() - interval '15 minutes';
  return found;
end;
$$;

revoke all on function public.verificar_treino(integer) from public, anon;
grant execute on function public.verificar_treino(integer) to authenticated;
