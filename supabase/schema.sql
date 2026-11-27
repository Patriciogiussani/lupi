create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  name text, gender text, age int, height_cm numeric,
  current_weight_kg numeric, target_weight_kg numeric,
  activity_level numeric default 1.375, goal_type text,
  daily_calories_target int, daily_protein_target int, daily_carbs_target int,
  daily_fat_target int, daily_water_target_ml int, fasting_protocol text default 'none',
  lupe_xp int default 0, lupe_level int default 1, lupe_hearts int default 5,
  golden_bones int default 0, current_streak int default 0, longest_streak int default 0,
  last_log_date date, equipped_accessory text, equipped_background text default 'garden',
  unlocked_items jsonb default '["garden"]', created_at timestamptz default now()
);
create table public.meal_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  meal_name text, meal_type text, logged_at timestamptz default now(), image_url text,
  total_calories numeric, total_protein_g numeric, total_carbs_g numeric,
  total_fat_g numeric, total_fiber_g numeric, nutrition_score int,
  lupe_comment text, lupe_reaction_state text, items jsonb default '[]',
  is_favorite boolean default false
);
create table public.water_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  amount_ml int not null, logged_at timestamptz default now()
);
create table public.fasting_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  start_time timestamptz not null, target_end_time timestamptz, actual_end_time timestamptz,
  protocol text, status text default 'active' check (status in ('active','completed','cancelled'))
);
create table public.weight_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  weight_kg numeric not null, logged_at date default current_date
);
create index on public.meal_logs (user_id, logged_at desc);
create index on public.water_logs (user_id, logged_at desc);

-- RLS
alter table public.profiles enable row level security;
create policy "own profile" on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);
do $$ declare t text; begin
  foreach t in array array['meal_logs','water_logs','fasting_sessions','weight_logs'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "own rows" on public.%I for all using (auth.uid() = user_id) with check (auth.uid() = user_id)', t);
  end loop;
end $$;

-- Perfil automático al registrarse
create function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin insert into public.profiles (id) values (new.id); return new; end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Storage (fotos en carpeta {user_id}/archivo.jpg)
insert into storage.buckets (id, name, public) values ('meal-images','meal-images', false) on conflict do nothing;
create policy "own images read" on storage.objects for select using (bucket_id='meal-images' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "own images write" on storage.objects for insert with check (bucket_id='meal-images' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "own images delete" on storage.objects for delete using (bucket_id='meal-images' and (storage.foldername(name))[1] = auth.uid()::text);
