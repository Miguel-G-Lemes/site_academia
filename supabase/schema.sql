-- =====================================================================
-- Academia Marte: banco completo (Supabase / Postgres)
-- Pode ser executado várias vezes: não dá conflito se as tabelas,
-- modalidades ou funções já existirem e não apaga dados já cadastrados.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Tabelas
-- ---------------------------------------------------------------------
create schema if not exists private;

create table if not exists public.modalities (
  id        text primary key,
  name      text not null,
  trial     boolean not null default false,   -- tem aula experimental?
  age_rule  boolean not null default false    -- duração depende da faixa etária?
);

create table if not exists public.staff (
  user_id  uuid primary key references auth.users on delete cascade,
  name     text
);

-- Grade semanal: weekday 0 = domingo ... 6 = sábado
create table if not exists public.class_slots (
  id            uuid primary key default gen_random_uuid(),
  modality_id   text not null references public.modalities,
  weekday       smallint not null check (weekday between 0 and 6),
  start_time    time not null,
  duration_min  int not null,
  capacity      int not null default 6 check (capacity > 0),
  active        boolean not null default true
);

create table if not exists public.blocked_dates (
  id           uuid primary key default gen_random_uuid(),
  on_date      date not null,
  modality_id  text references public.modalities,   -- nulo = bloqueia todas
  reason       text
);

create table if not exists public.students (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  phone       text,
  email       text,
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);

create table if not exists public.student_plans (
  id            uuid primary key default gen_random_uuid(),
  student_id    uuid not null references public.students on delete cascade,
  kind          text not null check (kind in ('mensal', 'anual')),
  modality_ids  text[] not null default '{}',
  start_date    date not null,
  end_date      date not null,
  status        text not null default 'ativo' check (status in ('ativo', 'pendente', 'cancelado'))
);

create table if not exists public.trial_bookings (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  phone         text not null,
  email         text not null,
  modality_id   text not null references public.modalities,
  slot_id       uuid not null references public.class_slots,
  on_date       date not null,
  age_group     text not null check (age_group in ('crianca', 'adulto', 'idoso')),
  duration_min  int not null,
  notes         text,
  status        text not null default 'agendada'
                check (status in ('agendada', 'confirmada', 'realizada', 'cancelada', 'nao_compareceu')),
  lead_status   text not null default 'aula_agendada'
                check (lead_status in ('novo', 'aula_agendada', 'aula_confirmada', 'aula_realizada',
                                       'quer_contratar', 'plano_contratado', 'sem_interesse', 'nao_compareceu')),
  student_id    uuid references public.students,
  created_at    timestamptz not null default now()
);

create table if not exists public.attendance (
  id          uuid primary key default gen_random_uuid(),
  student_id  uuid not null references public.students on delete cascade,
  check_in    timestamptz not null default now(),
  check_out   timestamptz
);

create table if not exists public.absences (
  id            uuid primary key default gen_random_uuid(),
  student_id    uuid not null references public.students on delete cascade,
  absence_date  date not null,
  reason        text not null,
  notes         text
);

-- Contas criadas pelo site (qualquer pessoa pode criar; matrícula não é exigida)
create table if not exists public.profiles (
  id          uuid primary key references auth.users on delete cascade,
  email       text,
  name        text,
  created_at  timestamptz not null default now()
);

-- Colunas adicionadas depois (seguro se já existirem)
alter table public.students      add column if not exists user_id uuid unique references auth.users on delete set null;
alter table public.student_plans add column if not exists canceled_at date;

-- ---------------------------------------------------------------------
-- 2. Modalidades (atualiza as existentes em vez de duplicar)
-- ---------------------------------------------------------------------
insert into public.modalities (id, name, trial, age_rule) values
  ('musculacao', 'Musculação',     true,  false),
  ('aerobico',   'Aeróbico',       true,  false),
  ('natacao',    'Natação',        true,  true),
  ('pilates',    'Pilates',        true,  false),
  ('danca',      'Dança',          true,  false),
  ('hidro',      'Hidroginástica', true,  true)
on conflict (id) do update
  set name = excluded.name, trial = excluded.trial, age_rule = excluded.age_rule;

-- ---------------------------------------------------------------------
-- 3. Regras de duração: livre, exceto natação e hidroginástica (45 ou 60 min)
-- ---------------------------------------------------------------------
alter table public.class_slots drop constraint if exists class_slots_duration_min_check;
alter table public.class_slots drop constraint if exists class_slots_duration_range;
alter table public.class_slots drop constraint if exists class_slots_duration_age_rule;
alter table public.class_slots add constraint class_slots_duration_range
  check (duration_min between 5 and 480);
alter table public.class_slots add constraint class_slots_duration_age_rule
  check (modality_id not in ('natacao', 'hidro') or duration_min in (45, 60));

-- ---------------------------------------------------------------------
-- 4. Índices
-- ---------------------------------------------------------------------
create unique index if not exists students_email_uq on public.students (lower(email)) where email is not null;
create index if not exists student_plans_student_id_idx       on public.student_plans (student_id);
create index if not exists student_plans_start_date_idx       on public.student_plans (start_date);
create index if not exists trial_bookings_slot_id_on_date_idx on public.trial_bookings (slot_id, on_date);
create index if not exists attendance_student_id_check_in_idx on public.attendance (student_id, check_in);
create index if not exists attendance_check_in_idx            on public.attendance (check_in);
create index if not exists absences_student_id_idx            on public.absences (student_id);

-- ---------------------------------------------------------------------
-- 5. Funções de apoio às políticas de acesso (RLS)
-- ---------------------------------------------------------------------
create or replace function private.is_staff() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.staff where user_id = (select auth.uid()))
$$;

create or replace function private.my_student_id() returns uuid
language sql stable security definer set search_path = '' as $$
  select id from public.students where user_id = (select auth.uid())
$$;

grant usage on schema private to authenticated;
grant execute on function private.is_staff(), private.my_student_id() to authenticated;

-- ---------------------------------------------------------------------
-- 6. Row Level Security: equipe acessa tudo; aluno vê só os próprios dados
-- ---------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['modalities', 'staff', 'class_slots', 'blocked_dates', 'students',
                           'student_plans', 'trial_bookings', 'attendance', 'absences', 'profiles'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists staff_all on public.%I', t);
    execute format('create policy staff_all on public.%I for all to authenticated
                    using ((select private.is_staff())) with check ((select private.is_staff()))', t);
  end loop;
end $$;

drop policy if exists pub_mod  on public.modalities;
drop policy if exists pub_slots on public.class_slots;
create policy pub_mod   on public.modalities  for select to anon, authenticated using (true);
create policy pub_slots on public.class_slots for select to anon using (active);

drop policy if exists own_student on public.students;
drop policy if exists own_plans   on public.student_plans;
drop policy if exists own_att     on public.attendance;
drop policy if exists own_abs     on public.absences;
drop policy if exists own_profile on public.profiles;
drop policy if exists own_profile_update on public.profiles;
create policy own_student on public.students      for select to authenticated using (user_id = (select auth.uid()));
create policy own_plans   on public.student_plans for select to authenticated using (student_id = (select private.my_student_id()));
create policy own_att     on public.attendance    for select to authenticated using (student_id = (select private.my_student_id()));
create policy own_abs     on public.absences      for select to authenticated using (student_id = (select private.my_student_id()));
create policy own_profile on public.profiles      for select to authenticated using (id = (select auth.uid()));
create policy own_profile_update on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

grant select on public.modalities, public.class_slots to anon;
grant select, insert, update, delete on all tables in schema public to authenticated;

-- ---------------------------------------------------------------------
-- 7. Agendamento experimental (SECURITY DEFINER: o visitante conta vagas sem ler dados de outros)
-- ---------------------------------------------------------------------
create or replace function public.available_slots(p_modality text, p_date date, p_age text)
returns table (slot_id uuid, start_time time, duration_min int, spots_left int)
language sql stable security definer set search_path = '' as $$
  select s.id, s.start_time, s.duration_min,
         s.capacity - (select count(*) from public.trial_bookings b
                       where b.slot_id = s.id and b.on_date = p_date and b.status <> 'cancelada')::int
  from public.class_slots s
  join public.modalities m on m.id = s.modality_id
  where s.modality_id = p_modality
    and m.trial and s.active
    and s.weekday = extract(dow from p_date)
    -- só natação e hidroginástica filtram a duração pela faixa etária
    and (not m.age_rule or s.duration_min = (case when p_age in ('crianca', 'idoso') then 45 else 60 end))
    and not exists (select 1 from public.blocked_dates d
                    where d.on_date = p_date and (d.modality_id is null or d.modality_id = s.modality_id))
    and (p_date > (now() at time zone 'America/Sao_Paulo')::date
         or (p_date = (now() at time zone 'America/Sao_Paulo')::date
             and s.start_time > (now() at time zone 'America/Sao_Paulo')::time))
  order by s.start_time
$$;

create or replace function public.book_trial(
  p_name text, p_phone text, p_email text, p_slot uuid, p_date date, p_age text, p_notes text
) returns json
language plpgsql security definer set search_path = '' as $$
declare
  s       public.class_slots;
  m       public.modalities;
  need    int;
  new_id  uuid;
  sid     uuid;
begin
  -- trava a turma durante a reserva: impede overbooking
  select * into s from public.class_slots c where c.id = p_slot and c.active for update;
  if not found then raise exception 'Horário indisponível'; end if;

  select * into m from public.modalities x where x.id = s.modality_id;
  if not m.trial then raise exception 'Esta modalidade não tem aula experimental'; end if;
  if p_age not in ('crianca', 'adulto', 'idoso') then raise exception 'Faixa etária inválida'; end if;

  need := case when not m.age_rule then s.duration_min
               when p_age in ('crianca', 'idoso') then 45
               else 60 end;
  if s.duration_min <> need then raise exception 'Duração incompatível com a faixa etária'; end if;

  -- Só de hoje até 60 dias à frente (o site usa o mesmo limite)
  if extract(dow from p_date) <> s.weekday
     or p_date < (now() at time zone 'America/Sao_Paulo')::date
     or p_date > (now() at time zone 'America/Sao_Paulo')::date + 60 then
    raise exception 'Data inválida';
  end if;

  if exists (select 1 from public.blocked_dates d
             where d.on_date = p_date and (d.modality_id is null or d.modality_id = s.modality_id)) then
    raise exception 'Data bloqueada';
  end if;

  -- Tamanhos máximos no servidor (o maxlength do HTML pode ser burlado) e telefone com DDD
  if length(trim(p_name)) not between 3 and 120 then raise exception 'Confira o nome'; end if;
  if length(regexp_replace(p_phone, '\D', '', 'g')) not between 10 and 11 or length(p_phone) > 20 then
    raise exception 'Confira o telefone: use o DDD e o número';
  end if;
  if length(p_email) > 160 or p_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'Confira o e-mail'; end if;
  if length(coalesce(p_notes, '')) > 500 then raise exception 'As observações passam de 500 caracteres'; end if;

  -- No máximo 3 aulas experimentais futuras por e-mail ou telefone: impede lotar as turmas com reservas falsas
  if (select count(*) from public.trial_bookings b
      where (lower(b.email) = lower(trim(p_email))
             or regexp_replace(b.phone, '\D', '', 'g') = regexp_replace(p_phone, '\D', '', 'g'))
        and b.on_date >= (now() at time zone 'America/Sao_Paulo')::date and b.status <> 'cancelada') >= 3 then
    raise exception 'Você já tem 3 aulas experimentais marcadas. Fale com a recepção para marcar outra.';
  end if;

  if (select count(*) from public.trial_bookings b
      where b.slot_id = s.id and b.on_date = p_date and b.status <> 'cancelada') >= s.capacity then
    raise exception 'Turma lotada';
  end if;

  if exists (select 1 from public.trial_bookings b
             where lower(b.email) = lower(p_email) and b.slot_id = s.id
               and b.on_date = p_date and b.status <> 'cancelada') then
    raise exception 'Este e-mail já reservou esta turma';
  end if;

  -- Se quem reserva está logado como aluno, a reserva já fica ligada ao cadastro dele
  select st.id into sid from public.students st where st.user_id = (select auth.uid());

  insert into public.trial_bookings (name, phone, email, modality_id, slot_id, on_date, age_group, duration_min, notes, student_id)
  values (trim(p_name), p_phone, trim(p_email), s.modality_id, s.id, p_date, p_age, need, p_notes, sid)
  returning trial_bookings.id into new_id;

  return json_build_object('id', new_id, 'modality', m.name, 'date', p_date, 'time', s.start_time, 'duration', need);
end $$;

revoke execute on function public.available_slots, public.book_trial from public;
grant  execute on function public.available_slots, public.book_trial to anon, authenticated;

-- ---------------------------------------------------------------------
-- 8. Converter interessado em aluno (reaproveita o aluno do mesmo e-mail)
-- ---------------------------------------------------------------------
create or replace function public.convert_to_student(p_booking uuid, p_kind text, p_start date)
returns uuid language plpgsql set search_path = '' as $$
declare
  b    public.trial_bookings;
  sid  uuid;
begin
  select * into b from public.trial_bookings t where t.id = p_booking for update;
  if not found then raise exception 'Agendamento não encontrado'; end if;

  select st.id into sid from public.students st where lower(st.email) = lower(b.email);
  if sid is null then
    insert into public.students (name, phone, email) values (b.name, b.phone, b.email)
    returning students.id into sid;
  end if;

  insert into public.student_plans (student_id, kind, modality_ids, start_date, end_date)
  values (sid, p_kind, array[b.modality_id], p_start,
          (p_start + case p_kind when 'anual' then interval '1 year' else interval '1 month' end)::date);

  update public.trial_bookings set student_id = sid, lead_status = 'plano_contratado' where id = p_booking;
  return sid;
end $$;

revoke execute on function public.convert_to_student from public;
grant  execute on function public.convert_to_student to authenticated;

-- ---------------------------------------------------------------------
-- 9. Vincular a conta do aluno ao cadastro pelo e-mail (sem exigir confirmação de e-mail)
-- ---------------------------------------------------------------------
create or replace function public.link_student() returns boolean
language plpgsql security definer set search_path = '' as $$
declare em text;
begin
  select u.email into em from auth.users u where u.id = (select auth.uid());
  if em is null then return false; end if;

  update public.students s set user_id = (select auth.uid())
  where lower(s.email) = lower(em) and s.user_id is null;

  return exists (select 1 from public.students s where s.user_id = (select auth.uid()));
end $$;

revoke execute on function public.link_student from public;
grant  execute on function public.link_student to authenticated;

-- ---------------------------------------------------------------------
-- 10. Contas do site: toda conta criada em Authentication já aparece em public.profiles
-- ---------------------------------------------------------------------
create or replace function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data ->> 'name', ''))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- Contas que já existiam antes desta versão
insert into public.profiles (id, email, name)
select id, email, coalesce(raw_user_meta_data ->> 'name', '') from auth.users
on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- 11. Todo plano precisa de ao menos uma modalidade
-- ---------------------------------------------------------------------
create or replace function private.exigir_modalidade() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.modality_ids is null or cardinality(new.modality_ids) = 0 then
    raise exception 'Escolha ao menos uma modalidade';
  end if;
  return new;
end $$;

drop trigger if exists exigir_modalidade on public.student_plans;
create trigger exigir_modalidade
  before insert or update of modality_ids on public.student_plans
  for each row execute function private.exigir_modalidade();

-- ---------------------------------------------------------------------
-- 12. Assinatura de plano pelo site (pagamento SIMULADO no front-end)
-- Cria o aluno (ou reaproveita o do mesmo e-mail) e o plano PENDENTE, que a equipe ativa no painel
-- depois de confirmar o pagamento. Assim ninguém vira assinante só chamando esta função.
-- Quando houver gateway real, a confirmação no servidor (webhook) é que passa o plano para 'ativo'.
-- ---------------------------------------------------------------------
create or replace function public.subscribe_plan(
  p_name text, p_email text, p_phone text, p_kind text, p_modalities text[]
) returns json
language plpgsql security definer set search_path = '' as $$
declare
  sid     uuid;
  pid     uuid;
  inicio  date;
  fim     date;
begin
  if length(trim(p_name)) < 3 or length(p_phone) < 8 or p_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'Confira nome, telefone e e-mail';
  end if;
  if p_kind not in ('mensal', 'anual') then raise exception 'Plano inválido'; end if;
  if p_modalities is null or cardinality(p_modalities) = 0 then
    raise exception 'Escolha ao menos uma modalidade';
  end if;
  if exists (select 1 from unnest(p_modalities) m where m not in (select id from public.modalities)) then
    raise exception 'Modalidade inválida';
  end if;

  inicio := (now() at time zone 'America/Sao_Paulo')::date;
  fim := (inicio + case p_kind when 'anual' then interval '1 year' else interval '1 month' end)::date;

  select st.id into sid from public.students st where lower(st.email) = lower(trim(p_email));
  if sid is not null and exists (select 1 from public.student_plans pl where pl.student_id = sid and pl.kind = p_kind and pl.status in ('ativo', 'pendente') and pl.end_date >= inicio) then
    raise exception 'Você já possui este plano (ativo ou aguardando confirmação)';
  end if;
  if sid is null then
    insert into public.students (name, phone, email) values (trim(p_name), p_phone, trim(p_email))
    returning students.id into sid;
  end if;

  insert into public.student_plans (student_id, kind, modality_ids, start_date, end_date, status)
  values (sid, p_kind, p_modalities, inicio, fim, 'pendente')
  returning student_plans.id into pid;

  -- Se a pessoa já tinha feito aula experimental com este e-mail, o funil passa a "plano contratado"
  update public.trial_bookings set student_id = sid, lead_status = 'plano_contratado'
  where lower(email) = lower(trim(p_email)) and student_id is null;

  return json_build_object('student_id', sid, 'plan_id', pid, 'kind', p_kind, 'start', inicio, 'end', fim);
end $$;

revoke execute on function public.subscribe_plan from public;
grant  execute on function public.subscribe_plan to anon, authenticated;

-- ---------------------------------------------------------------------
-- 13. Área do assinante: presença, exercícios e avisos em tempo real
-- ---------------------------------------------------------------------

-- Assinante = aluno logado com plano ativo e dentro da validade
create or replace function private.is_subscriber() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.student_plans p
    join public.students s on s.id = p.student_id
    where s.user_id = (select auth.uid())
      and s.active
      and p.status = 'ativo'
      and p.end_date >= (now() at time zone 'America/Sao_Paulo')::date
  )
$$;
grant execute on function private.is_subscriber() to authenticated;

-- Chegada: a hora é gravada pelo servidor, o aluno não escolhe o horário
create or replace function public.student_checkin() returns json
language plpgsql security definer set search_path = '' as $$
declare
  sid     uuid;
  aberta  uuid;
  nova    public.attendance;
begin
  select s.id into sid from public.students s where s.user_id = (select auth.uid());
  if sid is null then raise exception 'Somente alunos matriculados registram presença'; end if;
  if not (select private.is_subscriber()) then raise exception 'Seu plano não está ativo'; end if;

  select a.id into aberta from public.attendance a
  where a.student_id = sid and a.check_out is null and a.check_in > now() - interval '12 hours'
  limit 1;
  if aberta is not null then raise exception 'Você já registrou a chegada. Registre a saída antes de uma nova chegada'; end if;

  insert into public.attendance (student_id) values (sid) returning * into nova;
  return json_build_object('id', nova.id, 'check_in', nova.check_in);
end $$;

create or replace function public.student_checkout() returns json
language plpgsql security definer set search_path = '' as $$
declare
  sid     uuid;
  aberta  uuid;
  saida   public.attendance;
begin
  select s.id into sid from public.students s where s.user_id = (select auth.uid());
  if sid is null then raise exception 'Somente alunos matriculados registram presença'; end if;

  select a.id into aberta from public.attendance a
  where a.student_id = sid and a.check_out is null and a.check_in > now() - interval '12 hours'
  order by a.check_in desc limit 1;
  if aberta is null then raise exception 'Nenhuma chegada aberta para registrar a saída'; end if;

  update public.attendance set check_out = now() where id = aberta returning * into saida;
  return json_build_object('id', saida.id, 'check_in', saida.check_in, 'check_out', saida.check_out);
end $$;

revoke execute on function public.student_checkin, public.student_checkout from public;
grant  execute on function public.student_checkin, public.student_checkout to authenticated;

-- Biblioteca de exercícios (foto ou vídeo, sempre com nome)
create table if not exists public.exercises (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  modality_id  text references public.modalities,
  kind         text not null check (kind in ('foto', 'video')),
  media_path   text,                                   -- arquivo no Storage (bucket "exercicios")
  media_url    text,                                   -- ou link externo (YouTube, imagem, arquivo do site)
  description  text,
  active       boolean not null default true,
  created_at   timestamptz not null default now(),
  check (media_path is not null or media_url is not null)
);
create index if not exists exercises_modality_id_idx on public.exercises (modality_id);

alter table public.exercises enable row level security;
drop policy if exists staff_all on public.exercises;
drop policy if exists subscribers_read on public.exercises;
create policy staff_all on public.exercises for all to authenticated
  using ((select private.is_staff())) with check ((select private.is_staff()));
create policy subscribers_read on public.exercises for select to authenticated
  using (active and (select private.is_subscriber()));
grant select, insert, update, delete on public.exercises to authenticated;

-- Arquivos de exercícios: bucket privado; a equipe envia, assinantes e equipe leem
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('exercicios', 'exercicios', false, 52428800,
        array['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm'])
on conflict (id) do nothing;

drop policy if exists exercicios_leitura on storage.objects;
drop policy if exists exercicios_envio on storage.objects;
drop policy if exists exercicios_edicao on storage.objects;
drop policy if exists exercicios_exclusao on storage.objects;
create policy exercicios_leitura on storage.objects for select to authenticated
  using (bucket_id = 'exercicios' and ((select private.is_staff()) or (select private.is_subscriber())));
create policy exercicios_envio on storage.objects for insert to authenticated
  with check (bucket_id = 'exercicios' and (select private.is_staff()));
create policy exercicios_edicao on storage.objects for update to authenticated
  using (bucket_id = 'exercicios' and (select private.is_staff()));
create policy exercicios_exclusao on storage.objects for delete to authenticated
  using (bucket_id = 'exercicios' and (select private.is_staff()));

-- Exercícios de exemplo, usando as fotos do próprio site (troque ou apague pelo painel)
insert into public.exercises (name, modality_id, kind, media_url, description)
select v.name, v.modality_id, 'foto', v.media_url, v.description
from (values
  ('Supino reto com barra', 'musculacao', 'assets/hero.jpg', 'Deite no banco, desça a barra até o peito e empurre sem tirar os pés do chão.'),
  ('Agachamento no Smith', 'musculacao', 'assets/musculacao.png', 'Pés na largura dos ombros; desça com controle até as coxas ficarem paralelas ao chão.'),
  ('Desenvolvimento de ombros com halteres', 'musculacao', 'assets/carafeliz.jpg', 'Empurre os halteres acima da cabeça sem arquear a lombar.'),
  ('Caminhada e corrida na esteira', 'aerobico', 'assets/aerobico.png', 'Comece com 5 minutos de aquecimento em ritmo leve.'),
  ('Abdominal na bola de pilates', 'pilates', 'assets/pilates.jpg', 'Apoie as costas na bola e eleve o tronco com controle, expirando na subida.'),
  ('Nado com prancha', 'natacao', 'assets/natacao.jpg', 'Segure a prancha com os braços estendidos e trabalhe as pernas com batidas curtas.'),
  ('Hidroginástica com halteres aquáticos', 'hidro', 'assets/hidro.png', 'Braços abertos na altura dos ombros; empurre a água para baixo e para cima.'),
  ('Coreografia em grupo', 'danca', 'assets/danca.png', 'Acompanhe a professora e mantenha o ritmo da turma.')
) as v(name, modality_id, media_url, description)
where not exists (select 1 from public.exercises e where e.name = v.name);

-- Novas reservas de aula experimental aparecem na hora no painel (Supabase Realtime)
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables
                     where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'trial_bookings') then
    alter publication supabase_realtime add table public.trial_bookings;
  end if;
end $$;

-- ---------------------------------------------------------------------
-- 14. Biblioteca inteira para o assinante, ficha própria e cancelamento do plano
-- ---------------------------------------------------------------------
create or replace function private.my_modalities() returns text[]
language sql stable security definer set search_path = '' as $$
  select coalesce(array_agg(distinct m), '{}')
  from public.student_plans p
  join public.students s on s.id = p.student_id,
  unnest(p.modality_ids) m
  where s.user_id = (select auth.uid()) and p.status = 'ativo'
    and p.end_date >= (now() at time zone 'America/Sao_Paulo')::date
$$;
grant execute on function private.my_modalities() to authenticated;

drop policy if exists subscribers_read on public.exercises;
create policy subscribers_read on public.exercises for select to authenticated
  using (active and (select private.is_subscriber()));   -- assinante vê a biblioteca inteira e filtra por modalidade na tela

create table if not exists public.workout_sheets (
  id          uuid primary key default gen_random_uuid(),
  student_id  uuid not null references public.students on delete cascade,
  name        text not null check (length(name) between 1 and 40),
  created_at  timestamptz not null default now()
);
create table if not exists public.workout_items (
  id            uuid primary key default gen_random_uuid(),
  sheet_id      uuid not null references public.workout_sheets on delete cascade,
  exercise_id   uuid not null references public.exercises on delete cascade,
  position      int not null default 0,
  sets          int not null default 3 check (sets between 1 and 20),
  reps          text not null default '12' check (length(reps) <= 20),
  rest_seconds  int not null default 60 check (rest_seconds between 0 and 900),
  notes         text check (length(notes) <= 120)
);
create index if not exists workout_sheets_student_id_idx on public.workout_sheets (student_id);
create index if not exists workout_items_sheet_id_idx on public.workout_items (sheet_id, position);

alter table public.workout_sheets enable row level security;
alter table public.workout_items enable row level security;
drop policy if exists staff_all on public.workout_sheets;
drop policy if exists staff_all on public.workout_items;
drop policy if exists own_sheets on public.workout_sheets;
drop policy if exists own_items on public.workout_items;
create policy staff_all on public.workout_sheets for all to authenticated using ((select private.is_staff())) with check ((select private.is_staff()));
create policy staff_all on public.workout_items for all to authenticated using ((select private.is_staff())) with check ((select private.is_staff()));
create policy own_sheets on public.workout_sheets for all to authenticated
  using (student_id = (select private.my_student_id()) and (select private.is_subscriber()))
  with check (student_id = (select private.my_student_id()) and (select private.is_subscriber()));
create policy own_items on public.workout_items for all to authenticated
  using (exists (select 1 from public.workout_sheets s where s.id = sheet_id and s.student_id = (select private.my_student_id())) and (select private.is_subscriber()))
  with check (exists (select 1 from public.workout_sheets s where s.id = sheet_id and s.student_id = (select private.my_student_id())) and (select private.is_subscriber()));
grant select, insert, update, delete on public.workout_sheets, public.workout_items to authenticated;

-- Avaliação da academia: uma por aluno (ele pode mudar depois). Nota de 0 a 5, de meia em meia.
create table if not exists public.reviews (
  id          uuid primary key default gen_random_uuid(),
  student_id  uuid not null unique references public.students on delete cascade,
  rating      numeric(2,1) not null check (rating between 0 and 5 and rating * 2 = trunc(rating * 2)),
  comment     text check (length(comment) <= 1000),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create or replace function private.carimbar_atualizacao() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
drop trigger if exists reviews_atualizacao on public.reviews;
create trigger reviews_atualizacao before update on public.reviews
  for each row execute function private.carimbar_atualizacao();

alter table public.reviews enable row level security;
drop policy if exists staff_all on public.reviews;
drop policy if exists own_review on public.reviews;
create policy staff_all on public.reviews for all to authenticated using ((select private.is_staff())) with check ((select private.is_staff()));
create policy own_review on public.reviews for all to authenticated
  using (student_id = (select private.my_student_id()) and (select private.is_subscriber()))
  with check (student_id = (select private.my_student_id()) and (select private.is_subscriber()));
revoke all on public.reviews from anon;
grant select, insert, update on public.reviews to authenticated;

-- O aluno cancela o próprio plano ativo e vai direto para os inativos (a equipe não cancela plano)
create or replace function public.cancel_my_plan(p_plan uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare sid uuid;
begin
  select s.id into sid from public.students s where s.user_id = (select auth.uid());
  if sid is null then raise exception 'Somente alunos podem cancelar o plano'; end if;
  update public.student_plans
     set status = 'cancelado', canceled_at = (now() at time zone 'America/Sao_Paulo')::date
   where id = p_plan and student_id = sid and status in ('ativo', 'pendente');
  if not found then raise exception 'Plano não encontrado ou já cancelado'; end if;
  update public.students set active = false where id = sid;
end $$;
revoke execute on function public.cancel_my_plan from public;
grant  execute on function public.cancel_my_plan to authenticated;

-- ---------------------------------------------------------------------
-- Depois de rodar: crie o usuário em Authentication > Users e libere-o como equipe:
--   insert into public.staff (user_id, name) values ('UUID-DO-USUARIO', 'Nome');
-- Horários de exemplo (weekday 0 = domingo):
--   insert into public.class_slots (modality_id, weekday, start_time, duration_min)
--   values ('natacao', 1, '08:00', 60), ('natacao', 1, '09:15', 45), ('pilates', 2, '18:00', 50);
-- ---------------------------------------------------------------------
