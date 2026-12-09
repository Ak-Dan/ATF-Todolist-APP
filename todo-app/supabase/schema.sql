create table public.lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 100),
  created_at timestamptz not null default now()
);
create table public.items (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null references public.lists(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  text text not null check (char_length(trim(text)) between 1 and 500),
  done boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.lists (user_id);
create index on public.items (list_id);

alter table public.lists enable row level security;
alter table public.items enable row level security;

create policy "own lists" on public.lists for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Items: owner only, and an item can only be added to a list the user owns.
create policy "own items" on public.items for all
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and exists (select 1 from public.lists l where l.id = list_id and l.user_id = auth.uid())
  );
