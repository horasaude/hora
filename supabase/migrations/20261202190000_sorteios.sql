create table if not exists public.sorteios (
  id uuid primary key default gen_random_uuid(),
  titulo text not null check (char_length(btrim(titulo)) between 3 and 80),
  premio text not null check (char_length(btrim(premio)) between 2 and 120),
  detalhe text check (char_length(detalhe) <= 300),
  sorteia_em timestamptz not null,
  conta_desde date,
  pontos_minimos integer not null default 0 check (pontos_minimos between 0 and 100000),
  ganhadora_id uuid references public.perfis (id) on delete set null,
  sorteado_em timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists sorteios_data_idx on public.sorteios (sorteia_em desc);

alter table public.sorteios enable row level security;
revoke all on public.sorteios from anon, authenticated;
grant select, insert, update, delete on public.sorteios to authenticated;
drop policy if exists "sorteios: equipe gerencia" on public.sorteios;
create policy "sorteios: equipe gerencia" on public.sorteios
  for all to authenticated using (public.eh_admin()) with check (public.eh_admin());

create or replace function public.pode_participar(p_perfil uuid, p_sorteio uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as '
  select exists (
    select 1 from public.perfis p, public.sorteios s
    where p.id = p_perfil and s.id = p_sorteio and p.papel = ''aluna''
      and p.acesso_inicio_em is not null and p.acesso_inicio_em <= now()
      and (p.acesso_fim_em is null or now() < p.acesso_fim_em) and p.acesso_suspenso_em is null
      and coalesce((select sum(l.pontos) from public.lancamentos_pontos l
        where l.perfil_id = p.id
          and l.dia >= coalesce(s.conta_desde, ''2000-01-01''::date)
          and l.dia <= (s.sorteia_em at time zone ''America/Sao_Paulo'')::date), 0) >= s.pontos_minimos
  );
';

create or replace function public.sortear_vencidos()
returns integer
language plpgsql
security definer
set search_path = public
as '
declare
  r record;
  v_feitos integer := 0;
begin
  for r in select id from public.sorteios where sorteado_em is null and sorteia_em <= now() for update skip locked loop
    update public.sorteios set sorteado_em = now(), ganhadora_id = (
      select p.id from public.perfis p where public.pode_participar(p.id, r.id) order by random() limit 1
    ) where id = r.id;
    v_feitos := v_feitos + 1;
  end loop;
  return v_feitos;
end;
';

create or replace function public.meus_sorteios()
returns table (id uuid, titulo text, sorteia_em timestamptz, sorteado boolean, participo boolean,
  ganhei boolean, ganhadora text, premio text, detalhe text)
language plpgsql
security definer
set search_path = public
as '
begin
  if not public.tem_acesso_ativo() then
    return;
  end if;
  perform public.sortear_vencidos();
  return query
    select s.id, s.titulo, s.sorteia_em, s.sorteado_em is not null,
      public.pode_participar(auth.uid(), s.id),
      s.ganhadora_id = auth.uid(),
      case when s.ganhadora_id is not null then public.autor_story(s.ganhadora_id) end,
      case when s.ganhadora_id = auth.uid() then s.premio end,
      case when s.ganhadora_id = auth.uid() then s.detalhe end
    from public.sorteios s
    where s.sorteado_em is null or s.sorteado_em > now() - interval ''7 days''
    order by s.sorteia_em;
end;
';

revoke all on function public.pode_participar(uuid, uuid) from public, anon, authenticated;
revoke all on function public.sortear_vencidos(), public.meus_sorteios() from public, anon;
grant execute on function public.sortear_vencidos(), public.meus_sorteios() to authenticated;
