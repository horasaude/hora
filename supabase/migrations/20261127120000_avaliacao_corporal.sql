create table public.avaliacoes_corporais (
  id uuid primary key default gen_random_uuid(),
  perfil_id uuid not null references public.perfis (id) on delete cascade,
  dia date not null default public.hoje_brasilia(),
  status text not null check (status in ('pronta', 'refazer')),
  peso numeric(5, 1) not null check (peso between 30 and 300),
  altura_cm numeric(4, 1) not null check (altura_cm between 120 and 220),
  idade integer not null check (idade between 14 and 100),
  foto_frente text not null check (char_length(foto_frente) <= 200 and split_part(foto_frente, '/', 1) = perfil_id::text),
  foto_lado text not null check (char_length(foto_lado) <= 200 and split_part(foto_lado, '/', 1) = perfil_id::text),
  gordura_pct numeric(4, 1) check (gordura_pct between 5 and 70),
  cintura numeric(5, 1) check (cintura between 40 and 200),
  quadril numeric(5, 1) check (quadril between 50 and 220),
  braco numeric(5, 1) check (braco between 15 and 70),
  antebraco numeric(5, 1) check (antebraco between 12 and 50),
  coxa numeric(5, 1) check (coxa between 30 and 100),
  panturrilha numeric(5, 1) check (panturrilha between 20 and 70),
  confianca text check (confianca in ('alta', 'media', 'baixa')),
  motivo text check (char_length(motivo) <= 300),
  ajustada_por uuid references public.perfis (id) on delete set null,
  created_at timestamptz not null default now(),
  check (dia <= public.hoje_brasilia()),
  check (status = 'refazer' or (gordura_pct is not null and cintura is not null and quadril is not null
    and braco is not null and antebraco is not null and coxa is not null and panturrilha is not null
    and confianca is not null)),
  check (status = 'pronta' or motivo is not null)
);
create index avaliacoes_corporais_perfil_idx on public.avaliacoes_corporais (perfil_id, created_at desc);

alter table public.avaliacoes_corporais enable row level security;
revoke all on public.avaliacoes_corporais from anon, authenticated;
grant select, delete on public.avaliacoes_corporais to authenticated;

create policy "avaliacoes corporais: dona e admin leem" on public.avaliacoes_corporais
  for select to authenticated using (perfil_id = auth.uid() or public.eh_admin());
create policy "avaliacoes corporais: dona apaga" on public.avaliacoes_corporais
  for delete to authenticated using (perfil_id = auth.uid());

create or replace function public.ajustar_gordura(p_avaliacao uuid, p_gordura numeric)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.eh_admin() then
    raise exception 'sem permissao' using errcode = '42501';
  end if;
  if p_gordura is null or p_gordura < 5 or p_gordura > 70 then
    raise exception 'gordura fora da faixa' using errcode = '22023';
  end if;
  update public.avaliacoes_corporais
     set gordura_pct = round(p_gordura, 1), ajustada_por = auth.uid()
   where id = p_avaliacao and status = 'pronta';
  if not found then
    raise exception 'avaliacao nao encontrada' using errcode = 'P0002';
  end if;
end;
$$;
revoke all on function public.ajustar_gordura(uuid, numeric) from public, anon;
grant execute on function public.ajustar_gordura(uuid, numeric) to authenticated;
