alter table public.regras_pontos
  drop constraint if exists regras_pontos_acao_check;

alter table public.regras_pontos
  add constraint regras_pontos_acao_check check (
    acao in ('treino_foto', 'agua', 'cardio', 'tarefa', 'foto_refeicao', 'aula_concluida',
      'duvida_forum', 'duvida_util', 'live', 'indicacao', 'sono', 'jejum', 'dieta', 'venci', 'story',
      'story_instagram', 'balanco', 'suplementacao')
    or acao ~ '^extra_[a-f0-9]{8}\Z'
  );

alter table public.lancamentos_pontos
  drop constraint if exists lancamentos_pontos_acao_check;

alter table public.lancamentos_pontos
  add constraint lancamentos_pontos_acao_check check (
    acao in ('treino_foto', 'agua', 'cardio', 'tarefa', 'foto_refeicao', 'aula_concluida',
      'duvida_forum', 'duvida_util', 'live', 'indicacao', 'desafio_checkin', 'desafio_bonus',
      'ajuste', 'estorno', 'sono', 'jejum', 'dieta', 'venci', 'story', 'story_instagram',
      'balanco', 'suplementacao')
    or acao ~ '^extra_[a-f0-9]{8}\Z'
  );

insert into public.regras_pontos (acao, nome, pontos, limite_tipo, limite_qtd, ordem)
values ('suplementacao', U&'Suplementa\00E7\00E3o do dia', 2, 'por_dia', 1, 18)
on conflict (acao) do nothing;

create table if not exists public.suplementacoes (
  perfil_id uuid not null references public.perfis (id) on delete cascade,
  dia date not null default public.hoje_brasilia(),
  itens text[] not null default '{}',
  atualizado_em timestamptz not null default now(),
  primary key (perfil_id, dia)
);

alter table public.suplementacoes enable row level security;
revoke all on public.suplementacoes from anon, authenticated;
grant select on public.suplementacoes to authenticated;

drop policy if exists "suplementacoes: dona e admin leem" on public.suplementacoes;
create policy "suplementacoes: dona e admin leem" on public.suplementacoes
  for select to authenticated using (perfil_id = auth.uid() or public.eh_admin());

create or replace function public.salvar_suplementacao(p_itens text[])
returns integer
language plpgsql
security definer
set search_path = public
as '
declare
  v_dia date := public.hoje_brasilia();
  v_lanc uuid;
begin
  if not public.tem_acesso_ativo() then
    raise exception ''sem acesso'' using errcode = ''42501'';
  end if;
  if coalesce(array_length(p_itens, 1), 0) = 0 or exists (
    select 1 from unnest(p_itens) x
    where x not in (''whey'', ''creatina'', ''multivitaminico'', ''omega3'', ''vitamina_d'',
      ''colageno'', ''magnesio'', ''outro'')
  ) then
    raise exception using message = U&''escolha pelo menos um suplemento da lista'', errcode = ''22023'';
  end if;
  perform pg_advisory_xact_lock(hashtext(auth.uid()::text || ''suplementacao''));
  insert into public.suplementacoes (perfil_id, dia, itens)
  values (auth.uid(), v_dia, (select array_agg(distinct x) from unnest(p_itens) x))
  on conflict (perfil_id, dia) do update set itens = excluded.itens, atualizado_em = now();
  if exists (select 1 from public.lancamentos_pontos l where l.perfil_id = auth.uid()
    and l.acao = ''suplementacao'' and l.referencia = v_dia::text) then
    return 0;
  end if;
  v_lanc := public.conceder_pontos(auth.uid(), ''suplementacao'', ''checkin'', v_dia::text);
  return coalesce((select l.pontos from public.lancamentos_pontos l where l.id = v_lanc), 0);
end;
';

revoke all on function public.salvar_suplementacao(text[]) from public, anon;
grant execute on function public.salvar_suplementacao(text[]) to authenticated;
