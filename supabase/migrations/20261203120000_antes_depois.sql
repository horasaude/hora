create table if not exists public.antes_depois (
  id uuid primary key default gen_random_uuid(),
  perfil_id uuid not null references public.perfis (id) on delete cascade,
  antes_frente text not null check (char_length(antes_frente) <= 200 and split_part(antes_frente, '/', 1) = perfil_id::text),
  antes_lado text not null check (char_length(antes_lado) <= 200 and split_part(antes_lado, '/', 1) = perfil_id::text),
  depois_frente text not null check (char_length(depois_frente) <= 200 and split_part(depois_frente, '/', 1) = perfil_id::text),
  depois_lado text not null check (char_length(depois_lado) <= 200 and split_part(depois_lado, '/', 1) = perfil_id::text),
  autoriza_uso boolean not null check (autoriza_uso),
  status text not null default 'enviada' check (status in ('enviada', 'aprovada', 'recusada')),
  motivo text check (char_length(motivo) <= 300),
  decidido_por uuid references public.perfis (id) on delete set null,
  decidido_em timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists antes_depois_status_idx on public.antes_depois (status, created_at desc);

alter table public.antes_depois enable row level security;
revoke all on public.antes_depois from anon, authenticated;
grant select on public.antes_depois to authenticated;

drop policy if exists "antes_depois: dona e admin leem" on public.antes_depois;
create policy "antes_depois: dona e admin leem" on public.antes_depois
  for select to authenticated using (perfil_id = auth.uid() or public.eh_admin());

create or replace function public.minha_oferta_antes_depois()
returns table (disponivel boolean, status text)
language sql
stable
security definer
set search_path = public
as '
  select
    public.tem_acesso_ativo() and p.acesso_fim_em is not null
      and p.acesso_fim_em - now() <= interval ''7 days''
      and not exists (select 1 from public.antes_depois a
        where a.perfil_id = p.id and a.status in (''enviada'', ''aprovada'')),
    (select a.status from public.antes_depois a where a.perfil_id = p.id order by a.created_at desc limit 1)
  from public.perfis p where p.id = auth.uid();
';

create or replace function public.enviar_antes_depois(p_antes_frente text, p_antes_lado text,
  p_depois_frente text, p_depois_lado text, p_autoriza boolean)
returns uuid
language plpgsql
security definer
set search_path = public
as '
declare
  v_id uuid;
begin
  if not coalesce((select o.disponivel from public.minha_oferta_antes_depois() o), false) then
    raise exception using message = U&''s\00F3 na \00FAltima semana do acesso, uma vez'', errcode = ''P0001'';
  end if;
  if not coalesce(p_autoriza, false) then
    raise exception using message = U&''precisa autorizar o uso das fotos'', errcode = ''22023'';
  end if;
  insert into public.antes_depois (perfil_id, antes_frente, antes_lado, depois_frente, depois_lado, autoriza_uso)
  values (auth.uid(), p_antes_frente, p_antes_lado, p_depois_frente, p_depois_lado, true)
  returning id into v_id;
  return v_id;
end;
';

create or replace function public.decidir_antes_depois(p_id uuid, p_aprovar boolean, p_motivo text)
returns boolean
language plpgsql
security definer
set search_path = public
as '
declare
  v_perfil uuid;
begin
  if not public.eh_admin() then
    raise exception using message = U&''s\00F3 a equipe'', errcode = ''42501'';
  end if;
  update public.antes_depois
  set status = case when p_aprovar then ''aprovada'' else ''recusada'' end,
      motivo = nullif(btrim(coalesce(p_motivo, '''')), ''''), decidido_por = auth.uid(), decidido_em = now()
  where id = p_id and status = ''enviada''
  returning perfil_id into v_perfil;
  if v_perfil is null then
    return false;
  end if;
  if p_aprovar then
    update public.perfis set acesso_fim_em = greatest(acesso_fim_em, now()) + interval ''1 month''
    where id = v_perfil and acesso_fim_em is not null;
  end if;
  return true;
end;
';

revoke all on function public.minha_oferta_antes_depois(), public.decidir_antes_depois(uuid, boolean, text),
  public.enviar_antes_depois(text, text, text, text, boolean) from public, anon;
grant execute on function public.minha_oferta_antes_depois(), public.decidir_antes_depois(uuid, boolean, text),
  public.enviar_antes_depois(text, text, text, text, boolean) to authenticated;
