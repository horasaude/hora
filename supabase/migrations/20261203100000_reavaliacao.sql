create or replace function public.minha_reavaliacao()
returns table (ultima date, intervalo integer, proxima date)
language sql
stable
security definer
set search_path = public
as '
  select a.dia, i.n, a.dia + i.n
  from (
    select max(v.dia) as dia from public.avaliacoes_corporais v
    where v.perfil_id = auth.uid() and v.status = ''pronta''
  ) a,
  (
    select case when p.objetivo in (''caneta'', ''sem_caneta'') then 15 else 25 end as n
    from public.perfis p where p.id = auth.uid()
  ) i
  where a.dia is not null and public.tem_acesso_ativo();
';

revoke all on function public.minha_reavaliacao() from public, anon;
grant execute on function public.minha_reavaliacao() to authenticated;
