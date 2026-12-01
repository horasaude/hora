create table public.grupo_whatsapp (
  id boolean primary key default true check (id),
  link text check (link ~ '^https://chat\.whatsapp\.com/[A-Za-z0-9]{10,40}$'),
  updated_at timestamptz not null default now()
);

insert into public.grupo_whatsapp (id) values (true) on conflict do nothing;

alter table public.grupo_whatsapp enable row level security;

revoke all on public.grupo_whatsapp from anon, authenticated;
grant select, update on public.grupo_whatsapp to authenticated;

create policy "grupo_whatsapp: aluna com acesso e admin leem" on public.grupo_whatsapp
  for select to authenticated using (public.eh_admin() or public.tem_acesso_ativo());

create policy "grupo_whatsapp: admin edita" on public.grupo_whatsapp
  for update to authenticated using (public.eh_admin()) with check (public.eh_admin());
