create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null,
  school_name text not null,
  role text not null,
  created_at timestamp with time zone default now()
);

create table if not exists public.classes (
  id text primary key,
  name text not null,
  teacher text,
  room text
);

create table if not exists public.students (
  id text primary key,
  name text not null,
  class_id text references public.classes(id),
  status text not null default 'Active',
  dob date,
  guardian text,
  phone text
);

create table if not exists public.attendance (
  id bigserial primary key,
  student_id text not null references public.students(id) on delete cascade,
  class_id text not null references public.classes(id) on delete cascade,
  status text not null,
  note text,
  created_at timestamp with time zone default now()
);

create table if not exists public.fee_records (
  id bigserial primary key,
  student_id text not null references public.students(id) on delete cascade,
  total numeric not null default 0,
  paid numeric not null default 0,
  due_date date,
  status text not null default 'Due'
);

create table if not exists public.fee_payments (
  id bigserial primary key,
  fee_record_id bigint not null references public.fee_records(id) on delete cascade,
  date date not null,
  amount numeric not null default 0,
  method text not null
);

create table if not exists public.reports (
  id bigserial primary key,
  name text not null,
  period text not null,
  owner text not null,
  status text not null default 'Ready'
);

create table if not exists public.activity_feed (
  id bigserial primary key,
  text text not null,
  created_at timestamp with time zone default now()
);
