create table if not exists public.project_inquiries (
    id uuid primary key default gen_random_uuid(),
    received_at timestamptz not null default now(),
    name text not null check (char_length(btrim(name)) between 1 and 120),
    email text not null check (
        char_length(email) <= 254
        and email ~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'
    ),
    service_interest text not null check (service_interest ~ '^[a-z][a-z0-9-]{0,79}$'),
    brief text not null check (char_length(btrim(brief)) between 1 and 4000)
);

alter table public.project_inquiries enable row level security;

revoke all on table public.project_inquiries from public, anon, authenticated, service_role;
grant insert on table public.project_inquiries to service_role;
