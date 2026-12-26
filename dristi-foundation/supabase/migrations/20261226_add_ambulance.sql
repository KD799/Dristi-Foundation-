-- Ambulance feature: single ambulance status + guest-friendly requests

create table if not exists public.ambulance_status (
  id smallint primary key default 1 check (id = 1),
  is_available boolean not null default true,
  vehicle_no text not null default '',
  driver_name text not null default '',
  driver_phone text not null default '+91 94363 39972',
  status_note text not null default 'Ready for dispatch across Kumarghat & nearby areas.',
  updated_at timestamptz not null default now()
);

insert into public.ambulance_status (id, is_available, driver_phone, status_note)
values (1, true, '+91 94363 39972', 'Ready for dispatch across Kumarghat & nearby areas.')
on conflict (id) do nothing;

create table if not exists public.ambulance_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  patient_name text not null,
  phone text not null,
  pickup_address text not null,
  destination text,
  emergency_type text not null default 'medical'
    check (emergency_type in ('medical', 'accident', 'maternity', 'eye_referral', 'other')),
  urgency text not null default 'urgent'
    check (urgency in ('normal', 'urgent', 'critical')),
  needed_at text,
  notes text,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'dispatched', 'completed', 'cancelled')),
  created_at timestamptz not null default now()
);

revoke all on table public.ambulance_status from public, anon, authenticated;
grant select on public.ambulance_status to anon, authenticated;
grant insert, update on public.ambulance_status to authenticated;

revoke all on table public.ambulance_requests from public, anon, authenticated;
grant insert on public.ambulance_requests to anon, authenticated;
grant select, update, delete on public.ambulance_requests to authenticated;

alter table public.ambulance_status enable row level security;
alter table public.ambulance_requests enable row level security;

drop policy if exists "Anyone can read ambulance status" on public.ambulance_status;
create policy "Anyone can read ambulance status"
  on public.ambulance_status for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can manage ambulance status" on public.ambulance_status;
create policy "Admins can manage ambulance status"
  on public.ambulance_status for all
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Anyone can request ambulance" on public.ambulance_requests;
create policy "Anyone can request ambulance"
  on public.ambulance_requests for insert
  to anon, authenticated
  with check (
    status = 'pending'
    and (
      user_id is null
      or user_id = (select auth.uid())
    )
  );

drop policy if exists "Users read own ambulance requests and admins read all" on public.ambulance_requests;
create policy "Users read own ambulance requests and admins read all"
  on public.ambulance_requests for select
  to authenticated
  using ((select auth.uid()) = user_id or (select public.is_admin()));

drop policy if exists "Admins can update ambulance requests" on public.ambulance_requests;
create policy "Admins can update ambulance requests"
  on public.ambulance_requests for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Admins can delete ambulance requests" on public.ambulance_requests;
create policy "Admins can delete ambulance requests"
  on public.ambulance_requests for delete
  to authenticated
  using ((select public.is_admin()));
