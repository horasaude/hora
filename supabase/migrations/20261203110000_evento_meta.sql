alter table public.perfis
  add column if not exists meta_evento text
    check (meta_evento in ('viagem', 'casamento', 'aniversario', 'reencontro', 'trabalho', 'outro')),
  add column if not exists meta_evento_data date;

alter table public.push_inscricoes add column if not exists lembrete_meta boolean not null default true;

update public.perfis set treino_local = 'academia' where treino_local = 'casa';

update public.perfis p
set meta_evento = q.respostas ->> 'compromisso',
    meta_evento_data = case when q.respostas ->> 'data' ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}'
      then left(q.respostas ->> 'data', 10)::date end
from public.pedidos d
join public.quiz_leads q on q.id = d.quiz_id
where d.perfil_id = p.id and d.status = 'aprovado' and p.meta_evento is null
  and q.respostas ->> 'compromisso' in ('viagem', 'casamento', 'aniversario', 'reencontro', 'trabalho');

create or replace function public.objetivo_do_pedido()
returns trigger
language plpgsql
security definer
set search_path = public
as '
declare
  v_respostas jsonb;
  v_peso numeric;
  v_meta numeric;
  v_evento text;
  v_data date;
begin
  v_respostas := (select q.respostas from public.quiz_leads q where q.id = new.quiz_id);
  v_peso := case when jsonb_typeof(v_respostas -> ''peso'') = ''number'' then (v_respostas ->> ''peso'')::numeric end;
  v_meta := case when jsonb_typeof(v_respostas -> ''meta'') = ''number'' then (v_respostas ->> ''meta'')::numeric end;
  if v_peso is not null and v_peso not between 30 and 300 then v_peso := null; end if;
  if v_meta is not null and v_meta not between 30 and 300 then v_meta := null; end if;
  v_evento := v_respostas ->> ''compromisso'';
  if v_evento is null or v_evento not in (''viagem'', ''casamento'', ''aniversario'', ''reencontro'', ''trabalho'') then
    v_evento := null;
  end if;
  if v_evento is not null and v_respostas ->> ''data'' ~ ''^[0-9]{4}-[0-9]{2}-[0-9]{2}'' then
    v_data := left(v_respostas ->> ''data'', 10)::date;
  end if;
  update public.perfis
  set objetivo = new.objetivo, objetivo_em = now(),
      peso_inicial = coalesce(v_peso, peso_inicial),
      peso_meta = case when new.objetivo = ''manter'' then coalesce(v_peso, peso_meta) else coalesce(v_meta, peso_meta) end,
      meta_evento = coalesce(v_evento, meta_evento),
      meta_evento_data = case when v_evento is not null then v_data else meta_evento_data end
  where id = new.perfil_id;
  return new;
end;
';

create or replace function public.definir_evento(p_evento text, p_data date)
returns void
language plpgsql
security definer
set search_path = public
as '
begin
  if not public.tem_acesso_ativo() then
    raise exception ''sem acesso'' using errcode = ''42501'';
  end if;
  if p_evento is not null and p_evento not in (''viagem'', ''casamento'', ''aniversario'', ''reencontro'', ''trabalho'', ''outro'') then
    raise exception ''evento fora da lista'' using errcode = ''22023'';
  end if;
  if p_data is not null and (p_data < public.hoje_brasilia() or p_data > public.hoje_brasilia() + 730) then
    raise exception ''data fora do prazo'' using errcode = ''22023'';
  end if;
  update public.perfis
  set meta_evento = p_evento, meta_evento_data = case when p_evento is null then null else p_data end
  where id = auth.uid();
end;
';

create or replace function public.lembretes_de_meta()
returns table (inscricao uuid, endpoint text, p256dh text, auth text, objetivo text, peso_meta numeric,
  evento text, dias integer)
language sql
stable
security definer
set search_path = public
as '
  select i.id, i.endpoint, i.p256dh, i.auth, p.objetivo, p.peso_meta, p.meta_evento,
    case when p.meta_evento_data >= public.hoje_brasilia() then p.meta_evento_data - public.hoje_brasilia() end
  from public.push_inscricoes i
  join public.perfis p on p.id = i.perfil_id
  where i.lembrete_meta and p.objetivo is not null and p.papel = ''aluna''
    and p.acesso_inicio_em is not null and p.acesso_inicio_em <= now()
    and (p.acesso_fim_em is null or now() < p.acesso_fim_em)
    and p.acesso_suspenso_em is null;
';

revoke all on function public.objetivo_do_pedido() from public, anon, authenticated;
revoke all on function public.definir_evento(text, date) from public, anon;
grant execute on function public.definir_evento(text, date) to authenticated;
revoke all on function public.lembretes_de_meta() from public, anon, authenticated;
grant execute on function public.lembretes_de_meta() to service_role;

do '
begin
  if exists (select 1 from pg_available_extensions where name = ''pg_cron'')
    and exists (select 1 from pg_available_extensions where name = ''pg_net'') then
    perform cron.schedule(''lembrete-meta'', ''0 11 * * *'', ''select net.http_post(url := ''''https://zijtjwhvnhfarmfscmnr.supabase.co/functions/v1/lembrete-meta'''', headers := jsonb_build_object(''''Content-Type'''', ''''application/json'''', ''''x-cron-segredo'''', (select decrypted_secret from vault.decrypted_secrets where name = ''''cron_segredo'''')), body := ''''{}''''::jsonb)'');
  end if;
end;
';
