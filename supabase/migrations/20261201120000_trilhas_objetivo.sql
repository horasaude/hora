alter table public.temas add column objetivo text check (objetivo in ('caneta', 'sem_caneta', 'massa', 'manter'));
create unique index temas_objetivo_unico on public.temas (objetivo) where objetivo is not null;

update public.temas set objetivo = 'sem_caneta' where chave = 'emagrecimento' and objetivo is null;
update public.temas set objetivo = 'massa' where chave = 'ganho_massa' and objetivo is null;

create or replace function public.tema_do_objetivo(p_objetivo text)
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select id from public.temas where publicado and objetivo = p_objetivo limit 1),
    (select id from public.temas where publicado and objetivo = case when p_objetivo = 'massa' then 'massa' else 'sem_caneta' end limit 1),
    (select id from public.temas
     where publicado and chave = case when p_objetivo = 'massa' then 'ganho_massa' else 'emagrecimento' end
     limit 1)
  );
$$;

create or replace function public.resumo_trilhas()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select case when not public.eh_admin() then null else (
    select jsonb_agg(jsonb_build_object(
      'objetivo', o.objetivo,
      'tema', (select jsonb_build_object('id', t.id, 'titulo', t.titulo, 'proprio', t.objetivo = o.objetivo)
               from public.temas t where t.id = public.tema_do_objetivo(o.objetivo)),
      'alunas', (select count(*) from public.perfis p where p.objetivo = o.objetivo)
    ) order by o.ordem)
    from (values ('sem_caneta', 1), ('caneta', 2), ('massa', 3), ('manter', 4)) o (objetivo, ordem)
  ) end;
$$;

revoke all on function public.resumo_trilhas() from public, anon;
grant execute on function public.resumo_trilhas() to authenticated;
