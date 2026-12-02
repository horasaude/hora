alter table public.regras_pontos
  drop constraint regras_pontos_acao_check,
  add constraint regras_pontos_acao_check check (
    acao in ('treino_foto', 'agua', 'cardio', 'tarefa', 'foto_refeicao', 'aula_concluida', 'duvida_forum', 'duvida_util',
      'live', 'indicacao', 'sono', 'jejum', 'dieta', 'venci', 'story', 'story_instagram')
    or acao ~ '^extra_[a-f0-9]{8}\Z'
  );

alter table public.lancamentos_pontos
  drop constraint lancamentos_pontos_acao_check,
  add constraint lancamentos_pontos_acao_check check (
    acao in ('treino_foto', 'agua', 'cardio', 'tarefa', 'foto_refeicao', 'aula_concluida', 'duvida_forum', 'duvida_util',
      'live', 'indicacao', 'desafio_checkin', 'desafio_bonus', 'ajuste', 'estorno', 'sono', 'jejum', 'dieta', 'venci',
      'story', 'story_instagram')
    or acao ~ '^extra_[a-f0-9]{8}\Z'
  );

insert into public.regras_pontos (acao, nome, pontos, limite_tipo, limite_qtd, ordem)
values ('story_instagram', 'Treino no story do Instagram', 10, 'por_dia', 1, 16)
on conflict (acao) do nothing;

create or replace function public.compartilhei_no_instagram()
returns integer
language plpgsql
security definer
set search_path = public
as '
declare
  v_lanc uuid;
begin
  if not public.tem_acesso_ativo() then
    raise exception ''sem acesso'' using errcode = ''42501'';
  end if;
  if not exists (
    select 1 from public.checkins
    where perfil_id = auth.uid() and tipo = ''treino'' and dia = public.hoje_brasilia() and invalidado_em is null
  ) then
    raise exception ''sem treino hoje'' using errcode = ''P0001'';
  end if;
  v_lanc := public.conceder_pontos(auth.uid(), ''story_instagram'', ''instagram'', public.hoje_brasilia()::text);
  return coalesce((select pontos from public.lancamentos_pontos where id = v_lanc), 0);
end;
';

revoke all on function public.compartilhei_no_instagram() from public, anon;
grant execute on function public.compartilhei_no_instagram() to authenticated;
