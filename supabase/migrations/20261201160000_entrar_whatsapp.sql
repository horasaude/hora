create or replace function public.celular_e164(p_numero text)
returns text
language sql
immutable
set search_path = public
as $$
  select case
    when length(d) = 13 and left(d, 2) = '55' then d
    when length(d) = 11 then '55' || d
    when length(d) = 10 and substr(d, 3, 1) between '6' and '9' then '55' || left(d, 2) || '9' || substr(d, 3)
    else null
  end
  from (select regexp_replace(coalesce(p_numero, ''), '\D', '', 'g') as d) x;
$$;

create or replace function public.ligar_telefone(p_perfil uuid, p_numero text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_fone text := public.celular_e164(p_numero);
begin
  if v_fone is null or p_perfil is null then
    return false;
  end if;
  if exists (select 1 from auth.users where phone = v_fone and id <> p_perfil) then
    return false;
  end if;
  update auth.users set phone = v_fone where id = p_perfil and (phone is null or phone = '');
  return found;
end;
$$;

create or replace function public.telefone_do_pedido()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.ligar_telefone(new.perfil_id, new.whatsapp);
  return new;
end;
$$;

create trigger pedidos_telefone_aprovado
  after update of status, perfil_id on public.pedidos
  for each row
  when (new.status = 'aprovado' and new.perfil_id is not null
        and (old.status is distinct from 'aprovado' or old.perfil_id is distinct from new.perfil_id))
  execute function public.telefone_do_pedido();

do $$
declare
  r record;
begin
  for r in
    select distinct on (perfil_id) perfil_id, whatsapp
    from public.pedidos
    where status = 'aprovado' and perfil_id is not null
    order by perfil_id, created_at desc
  loop
    perform public.ligar_telefone(r.perfil_id, r.whatsapp);
  end loop;
end;
$$;

revoke all on function public.ligar_telefone(uuid, text), public.telefone_do_pedido() from public, anon, authenticated;
