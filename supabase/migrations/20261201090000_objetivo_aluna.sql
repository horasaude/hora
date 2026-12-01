alter table public.perfis add column objetivo text check (objetivo in ('caneta', 'sem_caneta', 'massa', 'manter'));
alter table public.perfis add column peso_inicial numeric(5, 1) check (peso_inicial between 30 and 300);
alter table public.perfis add column peso_meta numeric(5, 1) check (peso_meta between 30 and 300);
alter table public.perfis add column objetivo_em timestamptz;

create or replace function public.inicio_do_tema(p_tema uuid)
returns integer
language sql
stable
security definer
set search_path = public
as $$
  select 1 from public.temas where id = p_tema;
$$;

create or replace function public.tema_do_objetivo(p_objetivo text)
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select id from public.temas
  where publicado and chave = case when p_objetivo = 'massa' then 'ganho_massa' else 'emagrecimento' end
  limit 1;
$$;

create or replace function public.peso_atual(p_perfil uuid)
returns numeric
language sql
stable
security definer
set search_path = public
as $$
  select peso from (
    select peso, created_at from public.medidas where perfil_id = p_perfil and peso is not null
    union all
    select peso, created_at from public.avaliacoes_corporais where perfil_id = p_perfil
  ) x order by created_at desc limit 1;
$$;

create or replace function public.definir_objetivo(p_objetivo text, p_peso numeric, p_meta numeric)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.tem_acesso_ativo() then
    raise exception 'sem acesso' using errcode = '42501';
  end if;
  if p_objetivo is null or p_objetivo not in ('caneta', 'sem_caneta', 'massa', 'manter') then
    raise exception 'objetivo inválido' using errcode = '22023';
  end if;
  if p_peso is not null and p_peso not between 30 and 300 or p_meta is not null and p_meta not between 30 and 300 then
    raise exception 'peso fora de 30 a 300' using errcode = '22023';
  end if;
  update public.perfis
  set objetivo = p_objetivo, peso_inicial = coalesce(p_peso, peso_inicial),
      peso_meta = case when p_objetivo = 'manter' then coalesce(p_peso, peso_inicial) else coalesce(p_meta, peso_meta) end,
      objetivo_em = now()
  where id = auth.uid();
end;
$$;

create or replace function public.meu_plano()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select case when not public.tem_acesso_ativo() then null else jsonb_build_object(
    'objetivo', p.objetivo,
    'tema', (select jsonb_build_object('id', t.id, 'titulo', t.titulo, 'chave', t.chave)
             from public.temas t where t.id = public.tema_do_objetivo(p.objetivo)),
    'peso_inicial', p.peso_inicial,
    'peso_meta', p.peso_meta,
    'peso_atual', public.peso_atual(p.id),
    'dia', public.dia_de_acesso(),
    'inicio', p.acesso_inicio_em,
    'fim', p.acesso_fim_em
  ) end
  from public.perfis p where p.id = auth.uid();
$$;

create or replace function public.objetivo_do_pedido()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_respostas jsonb;
  v_peso numeric;
  v_meta numeric;
begin
  select respostas into v_respostas from public.quiz_leads where id = new.quiz_id;
  v_peso := case when jsonb_typeof(v_respostas -> 'peso') = 'number' then (v_respostas ->> 'peso')::numeric end;
  v_meta := case when jsonb_typeof(v_respostas -> 'meta') = 'number' then (v_respostas ->> 'meta')::numeric end;
  if v_peso is not null and v_peso not between 30 and 300 then v_peso := null; end if;
  if v_meta is not null and v_meta not between 30 and 300 then v_meta := null; end if;
  update public.perfis
  set objetivo = new.objetivo, objetivo_em = now(),
      peso_inicial = coalesce(v_peso, peso_inicial),
      peso_meta = case when new.objetivo = 'manter' then coalesce(v_peso, peso_meta) else coalesce(v_meta, peso_meta) end
  where id = new.perfil_id;
  return new;
end;
$$;

create trigger pedidos_objetivo_aprovado
  after update of status on public.pedidos
  for each row
  when (new.status = 'aprovado' and old.status is distinct from 'aprovado' and new.objetivo is not null and new.perfil_id is not null)
  execute function public.objetivo_do_pedido();

revoke all on function public.tema_do_objetivo(text), public.peso_atual(uuid), public.objetivo_do_pedido() from public, anon, authenticated;
revoke all on function public.definir_objetivo(text, numeric, numeric), public.meu_plano() from public, anon;
grant execute on function public.definir_objetivo(text, numeric, numeric), public.meu_plano() to authenticated;
