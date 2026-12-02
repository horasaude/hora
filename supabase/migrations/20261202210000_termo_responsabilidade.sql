alter table public.perfis add column if not exists termo_responsabilidade_em timestamptz;

create or replace function public.aceitar_termo()
returns timestamptz
language plpgsql
security definer
set search_path = public
as '
declare
  v_quando timestamptz;
begin
  if auth.uid() is null then
    raise exception ''sem login'' using errcode = ''42501'';
  end if;
  update public.perfis set termo_responsabilidade_em = coalesce(termo_responsabilidade_em, now())
  where id = auth.uid()
  returning termo_responsabilidade_em into v_quando;
  return v_quando;
end;
';

revoke all on function public.aceitar_termo() from public, anon;
grant execute on function public.aceitar_termo() to authenticated;
