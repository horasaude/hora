alter table public.regras_pontos
  drop constraint if exists regras_pontos_acao_check,
  add constraint regras_pontos_acao_check check (
    acao in ('treino_foto', 'agua', 'cardio', 'tarefa', 'foto_refeicao', 'aula_concluida', 'duvida_forum', 'duvida_util',
      'live', 'indicacao', 'sono', 'jejum', 'dieta', 'venci', 'story', 'story_instagram', 'balanco')
    or acao ~ '^extra_[a-f0-9]{8}\Z'
  );

alter table public.lancamentos_pontos
  drop constraint if exists lancamentos_pontos_acao_check,
  add constraint lancamentos_pontos_acao_check check (
    acao in ('treino_foto', 'agua', 'cardio', 'tarefa', 'foto_refeicao', 'aula_concluida', 'duvida_forum', 'duvida_util',
      'live', 'indicacao', 'desafio_checkin', 'desafio_bonus', 'ajuste', 'estorno', 'sono', 'jejum', 'dieta', 'venci',
      'story', 'story_instagram', 'balanco')
    or acao ~ '^extra_[a-f0-9]{8}\Z'
  );

insert into public.regras_pontos (acao, nome, pontos, limite_tipo, limite_qtd, ordem)
values ('balanco', 'Hábito do balanço do dia', 2, 'por_dia', 5, 17)
on conflict (acao) do nothing;

create table if not exists public.balanco_habitos (
  id uuid primary key default gen_random_uuid(),
  nome text not null check (char_length(btrim(nome)) between 3 and 80),
  ativo boolean not null default true,
  ordem integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.balancos (
  perfil_id uuid not null references public.perfis (id) on delete cascade,
  dia date not null default public.hoje_brasilia(),
  sono_horas integer check (sono_horas between 3 and 12),
  fome integer check (fome between 1 and 5),
  habitos uuid[] not null default '{}',
  atualizado_em timestamptz not null default now(),
  primary key (perfil_id, dia)
);

alter table public.balanco_habitos enable row level security;
alter table public.balancos enable row level security;
revoke all on public.balanco_habitos, public.balancos from anon, authenticated;
grant select, insert, update, delete on public.balanco_habitos to authenticated;
grant select on public.balancos to authenticated;

drop policy if exists "balanco_habitos: aluna lê os ativos" on public.balanco_habitos;
create policy "balanco_habitos: aluna lê os ativos" on public.balanco_habitos
  for select to authenticated using ((ativo and public.tem_acesso_ativo()) or public.eh_admin());
drop policy if exists "balanco_habitos: admin edita" on public.balanco_habitos;
create policy "balanco_habitos: admin edita" on public.balanco_habitos
  for all to authenticated using (public.eh_admin()) with check (public.eh_admin());
drop policy if exists "balancos: dona e admin leem" on public.balancos;
create policy "balancos: dona e admin leem" on public.balancos
  for select to authenticated using (perfil_id = auth.uid() or public.eh_admin());

insert into public.balanco_habitos (nome, ordem)
select v.nome, v.ordem from (values
  ('Cafeína só até as 14h', 1),
  ('Verdura no almoço e no jantar', 2),
  ('Jantei até 3 horas antes de dormir', 3),
  ('Me movimentei 30 minutos', 4),
  ('Nada de doce hoje', 5)
) as v (nome, ordem)
where not exists (select 1 from public.balanco_habitos);

create or replace function public.balanco_aberto()
returns boolean
language sql
stable
set search_path = public
as '
  select (now() at time zone ''America/Sao_Paulo'')::time >= time ''18:00'';
';

create or replace function public.salvar_balanco(p_sono integer, p_fome integer, p_habitos uuid[])
returns integer
language plpgsql
security definer
set search_path = public
as '
declare
  v_dia date := public.hoje_brasilia();
  v_validos uuid[];
  v_ganhos integer := 0;
  v_lanc uuid;
  r record;
begin
  if not public.tem_acesso_ativo() then
    raise exception ''sem acesso'' using errcode = ''42501'';
  end if;
  perform pg_advisory_xact_lock(hashtext(auth.uid()::text || ''balanco''));
  if not public.balanco_aberto() then
    raise exception ''o balanço do dia abre às 18h'' using errcode = ''P0001'';
  end if;
  v_validos := coalesce((select array_agg(h.id order by h.ordem) from public.balanco_habitos h
    where h.ativo and h.id = any (coalesce(p_habitos, ''{}''))), ''{}'');
  insert into public.balancos (perfil_id, dia, sono_horas, fome, habitos)
  values (auth.uid(), v_dia, p_sono, p_fome, v_validos)
  on conflict (perfil_id, dia) do update
  set sono_horas = excluded.sono_horas, fome = excluded.fome, habitos = excluded.habitos, atualizado_em = now();
  for r in select unnest(v_validos) as id loop
    continue when exists (select 1 from public.lancamentos_pontos l where l.perfil_id = auth.uid()
      and l.acao = ''balanco'' and l.referencia = v_dia::text || '':'' || r.id::text);
    v_lanc := public.conceder_pontos(auth.uid(), ''balanco'', ''balanco'', v_dia::text || '':'' || r.id::text);
    v_ganhos := v_ganhos + coalesce((select l.pontos from public.lancamentos_pontos l where l.id = v_lanc), 0);
  end loop;
  return v_ganhos;
end;
';

revoke all on function public.salvar_balanco(integer, integer, uuid[]) from public, anon;
grant execute on function public.salvar_balanco(integer, integer, uuid[]) to authenticated;
grant execute on function public.balanco_aberto() to authenticated;
