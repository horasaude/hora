create table public.quiz_leads (
  id uuid primary key default gen_random_uuid(),
  nome text not null check (char_length(nome) between 2 and 120),
  email text not null check (char_length(email) between 5 and 254 and email like '%_@_%._%'),
  whatsapp text not null check (whatsapp ~ '^[0-9]{10,11}$'),
  objetivo text not null check (objetivo in ('caneta', 'sem_caneta', 'massa', 'manter')),
  meses integer not null check (meses in (3, 6, 9, 12)),
  respostas jsonb not null default '{}'::jsonb check (jsonb_typeof(respostas) = 'object' and pg_column_size(respostas) <= 20000),
  utms jsonb not null default '{}'::jsonb check (jsonb_typeof(utms) = 'object'),
  created_at timestamptz not null default now()
);

create index quiz_leads_email_idx on public.quiz_leads (email);
create index quiz_leads_created_at_idx on public.quiz_leads (created_at desc);

alter table public.quiz_leads enable row level security;

revoke all on public.quiz_leads from anon, authenticated;
grant select on public.quiz_leads to authenticated;

create policy "quiz_leads: admin lê" on public.quiz_leads
  for select to authenticated using (public.eh_admin());

alter table public.pedidos drop constraint pedidos_meses_acesso_check;
alter table public.pedidos add constraint pedidos_meses_acesso_check check (meses_acesso in (3, 6, 9, 12, 13));
alter table public.pedidos add column quiz_id uuid references public.quiz_leads (id) on delete set null;
alter table public.pedidos add column objetivo text check (objetivo in ('caneta', 'sem_caneta', 'massa', 'manter'));

alter table public.configuracoes add column plano_mensal integer not null default 7990 check (plano_mensal > 0);
alter table public.configuracoes add column plano_primeiro_mes integer not null default 4990 check (plano_primeiro_mes > 0);

create or replace function public.cobranca_assinatura(p_pedido uuid, p_aprovada boolean, p_quando timestamptz, p_proxima timestamptz)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_pagas integer;
  v_total integer;
  v_perfil uuid;
begin
  select count(distinct recurso_id)::int into v_pagas from public.eventos_pagamento
  where pedido_id = p_pedido and tipo = 'subscription_authorized_payment' and status = 'approved';
  select perfil_id, case when parcelas > 1 then parcelas else 12 end into v_perfil, v_total
  from public.pedidos where id = p_pedido;
  if p_aprovada then
    update public.assinaturas
    set parcelas_pagas = least(v_pagas, v_total), inadimplente_desde = null,
        ultima_cobranca_em = greatest(coalesce(ultima_cobranca_em, p_quando), p_quando),
        proxima_cobranca = coalesce(p_proxima, proxima_cobranca),
        status = case when least(v_pagas, v_total) >= v_total then 'concluida' when status = 'cancelada' then status else 'ativa' end
    where pedido_id = p_pedido;
    update public.perfis set acesso_suspenso_em = null where id = v_perfil;
  else
    update public.assinaturas
    set inadimplente_desde = coalesce(inadimplente_desde, p_quando),
        status = case when status in ('ativa', 'pendente') then 'inadimplente' else status end
    where pedido_id = p_pedido and status not in ('cancelada', 'concluida');
  end if;
  return (select jsonb_build_object('parcelas_pagas', parcelas_pagas, 'status', status) from public.assinaturas where pedido_id = p_pedido);
end;
$$;
