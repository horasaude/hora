alter table public.treinos_feitos
  add column if not exists iniciado_em timestamptz,
  add column if not exists retomado_em timestamptz;

create or replace function public.treinos_feitos_protege()
returns trigger
language plpgsql
set search_path = public
as '
begin
  if current_user <> ''authenticated'' then
    return new;
  end if;
  if new.iniciado_em is not null and new.iniciado_em > now() + interval ''1 minute'' then
    raise exception ''início inválido'' using errcode = ''22023'';
  end if;
  if tg_op = ''INSERT'' then
    new.retomado_em := null;
    return new;
  end if;
  if old.concluido_em is not null then
    raise exception ''esse treino já foi finalizado'' using errcode = ''P0001'';
  end if;
  new.iniciado_em := coalesce(old.iniciado_em, new.iniciado_em);
  new.retomado_em := old.retomado_em;
  return new;
end;
';

drop trigger if exists treinos_feitos_protege on public.treinos_feitos;
create trigger treinos_feitos_protege
  before insert or update on public.treinos_feitos
  for each row execute function public.treinos_feitos_protege();

create or replace function public.retomar_treino(p_treino uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as '
declare
  v_series jsonb;
begin
  if not public.tem_acesso_ativo() then
    raise exception ''sem acesso'' using errcode = ''42501'';
  end if;
  update public.treinos_feitos set concluido_em = null, retomado_em = now()
  where perfil_id = auth.uid() and treino_id = p_treino and data = public.hoje_brasilia()
    and concluido_em is not null and retomado_em is null
  returning series into v_series;
  if v_series is null then
    raise exception ''esse treino já foi retomado uma vez'' using errcode = ''P0001'';
  end if;
  return v_series;
end;
';

revoke all on function public.treinos_feitos_protege() from public, anon, authenticated;
revoke all on function public.retomar_treino(uuid) from public, anon;
grant execute on function public.retomar_treino(uuid) to authenticated;
