-- LUXE HOTEL DATABASE SCHEMA (PostgreSQL / Supabase)

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. Hotel Settings Table
create table if not exists hotel_settings (
    id uuid primary key default uuid_generate_v4(),
    hotel_name varchar(255) not null default 'Luxe Hotel & Resorts',
    tagline varchar(255) not null default 'Timeless Elegance & Unrivaled Luxury',
    email varchar(255) not null default 'concierge@luxehotel.com',
    phone varchar(50) not null default '+1 (800) 555-LUXE',
    address text not null default '100 Grand Avenue, Beverly Hills, CA 90210',
    check_in_time time not null default '15:00:00',
    check_out_time time not null default '11:00:00',
    cancellation_policy text not null default 'Free cancellation up to 48 hours before check-in. First night charge applies thereafter.',
    currency varchar(10) not null default 'USD',
    currency_symbol varchar(5) not null default '$',
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Profiles Table (Linked to Supabase Auth)
create table if not exists profiles (
    id uuid primary key references auth.users(id) on delete cascade,
    email varchar(255) unique not null,
    full_name varchar(255) not null,
    phone varchar(50),
    avatar_url text,
    role varchar(50) not null default 'customer' check (role in ('customer', 'admin', 'staff')),
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Room Types Table
create table if not exists room_types (
    id uuid primary key default uuid_generate_v4(),
    name varchar(100) unique not null,
    slug varchar(100) unique not null,
    description text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. Rooms Table
create table if not exists rooms (
    id uuid primary key default uuid_generate_v4(),
    room_number varchar(50) unique not null,
    name varchar(255) not null,
    room_type_id uuid references room_types(id) on delete set null,
    description text not null,
    price_per_night decimal(10, 2) not null check (price_per_night >= 0),
    max_adults int not null default 2,
    max_children int not null default 1,
    size_sqm int not null default 45,
    bed_type varchar(100) not null default 'King Size Bed',
    status varchar(50) not null default 'available' check (status in ('available', 'maintenance', 'cleaning')),
    featured boolean not null default false,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 5. Room Images Table
create table if not exists room_images (
    id uuid primary key default uuid_generate_v4(),
    room_id uuid references rooms(id) on delete cascade,
    image_url text not null,
    is_primary boolean not null default false,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 6. Room Amenities Table
create table if not exists room_amenities (
    id uuid primary key default uuid_generate_v4(),
    room_id uuid references rooms(id) on delete cascade,
    amenity_name varchar(100) not null,
    icon varchar(50) default 'check'
);

-- 7. Bookings Table
create table if not exists bookings (
    id uuid primary key default uuid_generate_v4(),
    booking_reference varchar(20) unique not null,
    user_id uuid references profiles(id) on delete set null,
    room_id uuid references rooms(id) on delete restrict,
    check_in_date date not null,
    check_out_date date not null,
    adults int not null default 1,
    children int not null default 0,
    total_nights int not null,
    price_per_night decimal(10, 2) not null,
    tax_amount decimal(10, 2) not null,
    total_price decimal(10, 2) not null,
    status varchar(50) not null default 'pending' check (status in ('pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled')),
    payment_status varchar(50) not null default 'unpaid' check (payment_status in ('unpaid', 'paid', 'refunded', 'failed')),
    special_requests text,
    guest_full_name varchar(255) not null,
    guest_email varchar(255) not null,
    guest_phone varchar(50) not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
    constraint check_dates check (check_out_date > check_in_date)
);

-- 8. Payments Table
create table if not exists payments (
    id uuid primary key default uuid_generate_v4(),
    booking_id uuid references bookings(id) on delete cascade,
    stripe_session_id varchar(255) unique,
    stripe_payment_intent_id varchar(255) unique,
    amount decimal(10, 2) not null,
    currency varchar(10) not null default 'usd',
    status varchar(50) not null default 'pending' check (status in ('pending', 'succeeded', 'failed', 'refunded')),
    payment_method varchar(50) default 'card',
    receipt_url text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Indexes for performance
create index if not exists idx_rooms_status on rooms(status);
create index if not exists idx_rooms_featured on rooms(featured);
create index if not exists idx_bookings_user on bookings(user_id);
create index if not exists idx_bookings_room on bookings(room_id);
create index if not exists idx_bookings_dates on bookings(check_in_date, check_out_date);
create index if not exists idx_payments_booking on payments(booking_id);

-- Enable Row Level Security (RLS)
alter table profiles enable row level security;
alter table rooms enable row level security;
alter table room_images enable row level security;
alter table room_amenities enable row level security;
alter table bookings enable row level security;
alter table payments enable row level security;
alter table hotel_settings enable row level security;

-- RLS Policies
create policy "Public rooms are viewable by everyone" on rooms for select using (true);
create policy "Public room images are viewable by everyone" on room_images for select using (true);
create policy "Public room amenities are viewable by everyone" on room_amenities for select using (true);
create policy "Public room types are viewable by everyone" on room_types for select using (true);
create policy "Public hotel settings are viewable by everyone" on hotel_settings for select using (true);

create policy "Users can view own profile" on profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on profiles for update using (auth.uid() = id);

create policy "Users can view own bookings" on bookings for select using (auth.uid() = user_id);
create policy "Users can insert own bookings" on bookings for insert with check (auth.uid() = user_id);

create policy "Users can view own payments" on payments for select using (
  exists (select 1 from bookings where bookings.id = payments.booking_id and bookings.user_id = auth.uid())
);
