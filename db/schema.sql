-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- PROFILES
create table public.profiles (
  id uuid references auth.users not null primary key,
  username text unique,
  avatar_url text,
  updated_at timestamp with time zone
);

-- CAMPAIGNS
create table public.campaigns (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  description text,
  dm_id uuid references public.profiles(id) not null,
  created_at timestamp with time zone default now()
);

-- CAMPAIGN MEMBERS
create table public.campaign_members (
  id uuid default uuid_generate_v4() primary key,
  campaign_id uuid references public.campaigns(id) on delete cascade not null,
  user_id uuid references public.profiles(id) not null,
  role text check (role in ('dm', 'player')) default 'player',
  unique(campaign_id, user_id)
);

-- CHARACTERS
create table public.characters (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id),
  campaign_id uuid references public.campaigns(id) on delete set null,
  name text not null,
  race text,
  class_main text,
  level int default 1,
  
  str int default 10,
  dex int default 10,
  con int default 10,
  "int" int default 10,
  wis int default 10,
  cha int default 10,
  
  hp_current int default 10,
  hp_max int default 10,
  temp_hp int default 0,
  ac int default 10,
  speed int default 30,
  initiative_bonus int default 0,
  
  death_save_successes int default 0,
  death_save_failures int default 0,
  
  cp int default 0,
  sp int default 0,
  ep int default 0,
  gp int default 0,
  pp int default 0,

  created_at timestamp with time zone default now()
);

-- SPELLS
create table public.spells (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  level int not null,
  school text,
  casting_time text,
  range text,
  components text,
  duration text,
  description text,
  created_by uuid references public.profiles(id)
);

-- CHARACTER SPELLS
create table public.character_spells (
  id uuid default uuid_generate_v4() primary key,
  character_id uuid references public.characters(id) on delete cascade not null,
  spell_id uuid references public.spells(id) on delete cascade not null,
  is_prepared boolean default false,
  unique(character_id, spell_id)
);

-- ITEMS
create table public.items (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  description text,
  weight numeric default 0,
  cost_gp numeric default 0,
  type text
);

-- INVENTORY
create table public.inventory (
  id uuid default uuid_generate_v4() primary key,
  character_id uuid references public.characters(id) on delete cascade not null,
  item_id uuid references public.items(id) on delete cascade not null,
  quantity int default 1,
  is_equipped boolean default false
);

-- MONSTERS
create table public.monsters (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  type text,
  ac int,
  hp_formula text,
  hp_average int,
  speed text,
  stats jsonb,
  actions jsonb,
  cr numeric,
  created_by uuid references public.profiles(id)
);

-- ENCOUNTERS
create table public.encounters (
  id uuid default uuid_generate_v4() primary key,
  campaign_id uuid references public.campaigns(id) on delete cascade not null,
  name text not null,
  status text check (status in ('setup', 'active', 'paused', 'completed')) default 'setup',
  created_at timestamp with time zone default now()
);

-- COMBATANTS
create table public.encounter_combatants (
  id uuid default uuid_generate_v4() primary key,
  encounter_id uuid references public.encounters(id) on delete cascade not null,
  name text not null,
  initiative int default 0,
  hp_current int,
  hp_max int,
  ac int,
  type text check (type in ('player', 'monster', 'npc')),
  character_id uuid references public.characters(id), 
  monster_id uuid references public.monsters(id),
  conditions jsonb default '[]'::jsonb
);

-- RLS
alter table public.profiles enable row level security;
alter table public.campaigns enable row level security;
alter table public.characters enable row level security;
alter publication supabase_realtime add table public.campaigns;
alter publication supabase_realtime add table public.characters;
alter publication supabase_realtime add table public.encounters;
alter publication supabase_realtime add table public.encounter_combatants;
