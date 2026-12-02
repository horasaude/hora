create or replace function public.pendencias_de(p_perfil uuid)
returns table (item text, nome text, para text, feito boolean, andamento boolean)
language sql
stable
security definer
set search_path = public
as '
  with p as (
    select pf.*, public.dia_atual_de(pf.acesso_inicio_em, now()) as dia
    from public.perfis pf where pf.id = p_perfil and pf.papel = ''aluna''
  ),
  feitos as (select f.item from public.comece_aqui_feitos f where f.perfil_id = p_perfil)
  select ''anamnese:'' || a.id, ''Responder a '' || lower(left(a.titulo, 1)) || substr(a.titulo, 2),
    ''/app/avaliacoes/'' || a.id, r.enviada_em is not null, r.perfil_id is not null and r.enviada_em is null
  from p, public.anamneses a
  left join public.anamnese_respostas r on r.anamnese_id = a.id and r.perfil_id = p_perfil
  where a.publicada
  union all
  select x.item, x.nome, ''/app/comece'', x.feito, false
  from p, (values
    (''comece_avaliacao'', ''Fazer a avaliação corporal'',
      exists (select 1 from public.avaliacoes_corporais v where v.perfil_id = p_perfil and v.status = ''pronta''), 1),
    (''comece_perfil'', ''Completar o perfil'', exists (select 1 from feitos where item = ''perfil''), 2),
    (''comece_regras'', ''Ler as regras de pontos'', exists (select 1 from feitos where item = ''regras''), 3),
    (''comece_app'', ''Instalar o app no celular'', exists (select 1 from feitos where item = ''app''), 4)
  ) as x(item, nome, feito, ordem)
  union all
  select ''treino'', ''Escolher nível e local do treino'', ''/app/treinos'', p.treino_nivel is not null and p.treino_local is not null, false
  from p;
';
