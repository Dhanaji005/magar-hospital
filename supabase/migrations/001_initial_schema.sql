-- Magar Hospital Management System — Production Schema & RLS
-- Run this in your Supabase SQL Editor (or via `supabase db push`).

-- 1. Staff Profiles (role is server-managed; users cannot self-promote)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (char_length(trim(full_name)) > 0),
  title text not null default '',
  role text not null check (role in ('reception', 'doctor')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  to authenticated
  using ( (select auth.uid()) = id );

-- 2. Patients
create table if not exists public.patients (
  id text primary key,
  surname text not null check (char_length(trim(surname)) > 0),
  first_name text not null check (char_length(trim(first_name)) > 0),
  middle_name text not null default '',
  full_name text not null check (char_length(trim(full_name)) > 0),
  address text not null check (char_length(trim(address)) > 0),
  mobile text not null check (mobile ~ '^[0-9]{10}$'),
  age integer not null check (age >= 0 and age <= 120),
  sex text not null check (sex in ('Male', 'Female', 'Other')),
  category text not null default 'OPD' check (category in ('OPD', 'Follow-up')),
  registered_date date not null default current_date,
  registered_time text not null default '',
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create index if not exists idx_patients_mobile on public.patients(mobile);
create index if not exists idx_patients_registered_date on public.patients(registered_date);

alter table public.patients enable row level security;

create policy "Authenticated staff can view patients"
  on public.patients for select
  to authenticated
  using (
    exists (select 1 from public.profiles p where p.id = (select auth.uid()))
  );

create policy "Authenticated staff can insert patients"
  on public.patients for insert
  to authenticated
  with check (
    exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role in ('reception', 'doctor'))
  );

create policy "Authenticated staff can update patients"
  on public.patients for update
  to authenticated
  using (
    exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role in ('reception', 'doctor'))
  )
  with check (
    exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role in ('reception', 'doctor'))
  );

create policy "Authenticated staff can delete patients"
  on public.patients for delete
  to authenticated
  using (
    exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role in ('reception', 'doctor'))
  );

-- 3. Waiting List
create table if not exists public.waiting_list (
  id text primary key,
  token_number text not null,
  patient_id text not null references public.patients(id) on delete cascade,
  patient_name text not null,
  age integer not null check (age >= 0 and age <= 120),
  sex text not null check (sex in ('Male', 'Female', 'Other')),
  category text not null check (category in ('OPD', 'Follow-up')),
  registration_time text not null default '',
  visit_date date not null default current_date,
  status text not null default 'Waiting' check (status in ('Waiting', 'Completed')),
  created_at timestamptz not null default now()
);

create index if not exists idx_waiting_list_patient_id on public.waiting_list(patient_id);
create index if not exists idx_waiting_list_status on public.waiting_list(status);

alter table public.waiting_list enable row level security;

create policy "Staff can view waiting list"
  on public.waiting_list for select
  to authenticated
  using ( exists (select 1 from public.profiles p where p.id = (select auth.uid())) );

create policy "Staff can insert waiting list"
  on public.waiting_list for insert
  to authenticated
  with check ( exists (select 1 from public.profiles p where p.id = (select auth.uid())) );

create policy "Staff can update waiting list"
  on public.waiting_list for update
  to authenticated
  using ( exists (select 1 from public.profiles p where p.id = (select auth.uid())) )
  with check ( exists (select 1 from public.profiles p where p.id = (select auth.uid())) );

create policy "Staff can delete waiting list"
  on public.waiting_list for delete
  to authenticated
  using ( exists (select 1 from public.profiles p where p.id = (select auth.uid())) );

-- 4. Medicines
create table if not exists public.medicines (
  id text primary key,
  name text not null check (char_length(trim(name)) > 0),
  strength text not null check (char_length(trim(strength)) > 0),
  form text not null check (form in ('Tablet', 'Capsule', 'Syrup', 'Injection')),
  created_at timestamptz not null default now()
);

alter table public.medicines enable row level security;

create policy "Staff can view medicines"
  on public.medicines for select
  to authenticated
  using ( exists (select 1 from public.profiles p where p.id = (select auth.uid())) );

create policy "Doctor can manage medicines insert"
  on public.medicines for insert
  to authenticated
  with check (
    exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'doctor')
  );

create policy "Doctor can manage medicines update"
  on public.medicines for update
  to authenticated
  using (
    exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'doctor')
  )
  with check (
    exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'doctor')
  );

create policy "Doctor can manage medicines delete"
  on public.medicines for delete
  to authenticated
  using (
    exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'doctor')
  );

-- 5. Prescriptions
create table if not exists public.prescriptions (
  id text primary key,
  patient_id text not null references public.patients(id) on delete cascade,
  patient_name text not null,
  age integer not null check (age >= 0 and age <= 120),
  sex text not null check (sex in ('Male', 'Female', 'Other')),
  mobile text not null default '',
  doctor_name text not null,
  rx_date date not null default current_date,
  investigation text not null default '',
  consultation_fees numeric(10, 2) not null default 0 check (consultation_fees >= 0),
  medicines jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_prescriptions_patient_id on public.prescriptions(patient_id);

alter table public.prescriptions enable row level security;

create policy "Staff can view prescriptions"
  on public.prescriptions for select
  to authenticated
  using ( exists (select 1 from public.profiles p where p.id = (select auth.uid())) );

create policy "Doctor can create prescriptions"
  on public.prescriptions for insert
  to authenticated
  with check (
    exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'doctor')
  );

create policy "Staff can delete prescriptions"
  on public.prescriptions for delete
  to authenticated
  using ( exists (select 1 from public.profiles p where p.id = (select auth.uid())) );

-- 6. Payments
create table if not exists public.payments (
  id text primary key,
  patient_id text not null default 'WALK-IN',
  patient_name text not null check (char_length(trim(patient_name)) > 0),
  prescription_id text not null default '-',
  consultation_fees numeric(10, 2) not null default 0 check (consultation_fees >= 0),
  payment_mode text not null default 'Cash' check (payment_mode in ('Cash', 'UPI', 'Card')),
  status text not null default 'Pending' check (status in ('Paid', 'Pending')),
  payment_date date not null default current_date,
  created_at timestamptz not null default now()
);

create index if not exists idx_payments_prescription_id on public.payments(prescription_id);
create index if not exists idx_payments_date on public.payments(payment_date);

alter table public.payments enable row level security;

create policy "Staff can view payments"
  on public.payments for select
  to authenticated
  using ( exists (select 1 from public.profiles p where p.id = (select auth.uid())) );

create policy "Staff can insert payments"
  on public.payments for insert
  to authenticated
  with check ( exists (select 1 from public.profiles p where p.id = (select auth.uid())) );

create policy "Reception can update payments"
  on public.payments for update
  to authenticated
  using (
    exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role in ('reception', 'doctor'))
  )
  with check (
    exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role in ('reception', 'doctor'))
  );

create policy "Staff can delete payments"
  on public.payments for delete
  to authenticated
  using ( exists (select 1 from public.profiles p where p.id = (select auth.uid())) );

-- 7. Investigations
create table if not exists public.investigations (
  id text primary key,
  prescription_id text not null default '-',
  patient_id text not null references public.patients(id) on delete cascade,
  patient_name text not null,
  age integer not null check (age >= 0 and age <= 120),
  sex text not null check (sex in ('Male', 'Female', 'Other')),
  mobile text not null default '',
  doctor_name text not null,
  inv_date date not null default current_date,
  tests text not null check (char_length(trim(tests)) > 0),
  notes text not null default '',
  status text not null default 'Ordered' check (status in ('Ordered', 'Sample Collected', 'Report Ready')),
  created_at timestamptz not null default now()
);

create index if not exists idx_investigations_patient_id on public.investigations(patient_id);

alter table public.investigations enable row level security;

create policy "Staff can view investigations"
  on public.investigations for select
  to authenticated
  using ( exists (select 1 from public.profiles p where p.id = (select auth.uid())) );

create policy "Staff can insert investigations"
  on public.investigations for insert
  to authenticated
  with check ( exists (select 1 from public.profiles p where p.id = (select auth.uid())) );

create policy "Staff can update investigations"
  on public.investigations for update
  to authenticated
  using ( exists (select 1 from public.profiles p where p.id = (select auth.uid())) )
  with check ( exists (select 1 from public.profiles p where p.id = (select auth.uid())) );

create policy "Staff can delete investigations"
  on public.investigations for delete
  to authenticated
  using ( exists (select 1 from public.profiles p where p.id = (select auth.uid())) );

-- 8. IPD Patients
create table if not exists public.ipd_patients (
  id text primary key,
  patient_id text not null references public.patients(id) on delete cascade,
  patient_name text not null,
  age integer not null check (age >= 0 and age <= 120),
  sex text not null check (sex in ('Male', 'Female', 'Other')),
  mobile text not null default '',
  ward text not null check (char_length(trim(ward)) > 0),
  bed_number text not null check (char_length(trim(bed_number)) > 0),
  admit_date date not null default current_date,
  admit_time text not null default '',
  diagnosis text not null check (char_length(trim(diagnosis)) > 0),
  attending_doctor text not null,
  status text not null default 'Admitted' check (status in ('Admitted', 'Discharged')),
  notes text not null default '',
  discharge_date text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_ipd_patients_patient_id on public.ipd_patients(patient_id);
create index if not exists idx_ipd_patients_status on public.ipd_patients(status);

alter table public.ipd_patients enable row level security;

create policy "Staff can view ipd patients"
  on public.ipd_patients for select
  to authenticated
  using ( exists (select 1 from public.profiles p where p.id = (select auth.uid())) );

create policy "Staff can insert ipd patients"
  on public.ipd_patients for insert
  to authenticated
  with check ( exists (select 1 from public.profiles p where p.id = (select auth.uid())) );

create policy "Staff can update ipd patients"
  on public.ipd_patients for update
  to authenticated
  using ( exists (select 1 from public.profiles p where p.id = (select auth.uid())) )
  with check ( exists (select 1 from public.profiles p where p.id = (select auth.uid())) );

create policy "Staff can delete ipd patients"
  on public.ipd_patients for delete
  to authenticated
  using ( exists (select 1 from public.profiles p where p.id = (select auth.uid())) );

-- 9. Atomic server-side RPC for confirming a prescription (SECURITY INVOKER respects RLS)
create or replace function public.confirm_prescription(
  p_rx_id text,
  p_patient_id text,
  p_patient_name text,
  p_age integer,
  p_sex text,
  p_mobile text,
  p_doctor_name text,
  p_rx_date date,
  p_investigation text,
  p_consultation_fees numeric,
  p_medicines jsonb,
  p_waiting_id text,
  p_payment_id text,
  p_inv_id text
)
returns jsonb
language plpgsql
security invoker
as $$
begin
  if not exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'doctor'
  ) then
    raise exception 'Unauthorized: only doctors can confirm prescriptions';
  end if;

  insert into public.prescriptions (
    id, patient_id, patient_name, age, sex, mobile,
    doctor_name, rx_date, investigation, consultation_fees, medicines
  ) values (
    p_rx_id, p_patient_id, p_patient_name, p_age, p_sex, p_mobile,
    p_doctor_name, p_rx_date, coalesce(p_investigation, ''), p_consultation_fees, p_medicines
  );

  if p_waiting_id is not null and p_waiting_id <> '' then
    update public.waiting_list
    set status = 'Completed'
    where id = p_waiting_id;
  else
    update public.waiting_list
    set status = 'Completed'
    where patient_id = p_patient_id and status = 'Waiting';
  end if;

  insert into public.payments (
    id, patient_id, patient_name, prescription_id,
    consultation_fees, payment_mode, status, payment_date
  ) values (
    p_payment_id, p_patient_id, p_patient_name, p_rx_id,
    p_consultation_fees, 'Cash', 'Pending', p_rx_date
  );

  if p_investigation is not null and trim(p_investigation) <> '' then
    insert into public.investigations (
      id, prescription_id, patient_id, patient_name, age, sex, mobile,
      doctor_name, inv_date, tests, notes, status
    ) values (
      p_inv_id, p_rx_id, p_patient_id, p_patient_name, p_age, p_sex, p_mobile,
      p_doctor_name, p_rx_date, trim(p_investigation), '', 'Ordered'
    );
  end if;

  return jsonb_build_object('rx_id', p_rx_id, 'payment_id', p_payment_id);
end;
$$;
