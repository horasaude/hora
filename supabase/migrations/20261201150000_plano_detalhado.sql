create or replace function public.meu_plano()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  with p as (
    select pf.*, public.tema_do_objetivo(pf.objetivo) as tema_id
    from public.perfis pf where pf.id = auth.uid()
  )
  select case when not public.tem_acesso_ativo() then null else jsonb_build_object(
    'objetivo', p.objetivo,
    'objetivo_em', p.objetivo_em,
    'tema', (select jsonb_build_object('id', t.id, 'titulo', t.titulo, 'chave', t.chave)
             from public.temas t where t.id = p.tema_id),
    'peso_inicial', p.peso_inicial,
    'peso_meta', p.peso_meta,
    'peso_atual', public.peso_atual(p.id),
    'dia', public.dia_de_acesso(),
    'inicio', p.acesso_inicio_em,
    'fim', p.acesso_fim_em,
    'etapas', coalesce((
      select jsonb_agg(jsonb_build_object(
        'titulo', e.titulo,
        'descricao', e.descricao,
        'aulas', (select count(*) from public.aulas a where a.etapa_id = e.id and a.publicado)
      ) order by e.ordem)
      from public.etapas e where e.tema_id = p.tema_id and e.publicado), '[]'::jsonb),
    'cardapios', coalesce((
      select jsonb_agg(jsonb_build_object('id', c.id, 'titulo', c.titulo) order by c.created_at)
      from public.cardapios c where c.tema_id = p.tema_id and c.publicado), '[]'::jsonb),
    'rotina', (
      select jsonb_build_object(
        'nome', r.nome,
        'nivel', r.nivel,
        'dias', (select count(*) from public.rotina_treinos rt where rt.rotina_id = r.id)
      )
      from public.rotinas r where r.tema_id = p.tema_id and r.publicado
      order by (r.nivel = p.treino_nivel) desc nulls last, (r.local = p.treino_local) desc nulls last, r.created_at
      limit 1)
  ) end
  from p;
$$;

revoke all on function public.meu_plano() from public, anon;
grant execute on function public.meu_plano() to authenticated;
