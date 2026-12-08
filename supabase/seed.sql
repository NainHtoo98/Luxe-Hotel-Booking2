-- LUXE HOTEL SEED DATA

-- 1. Hotel Settings
insert into hotel_settings (id, hotel_name, tagline, email, phone, address, check_in_time, check_out_time, cancellation_policy, currency, currency_symbol)
values 
('00000000-0000-0000-0000-000000000001', 'Luxe Hotel & Resorts', 'Timeless Elegance & Unrivaled Luxury', 'concierge@luxehotel.com', '+1 (800) 555-LUXE', '100 Grand Avenue, Beverly Hills, CA 90210', '15:00:00', '11:00:00', 'Free cancellation up to 48 hours before check-in. First night charge applies thereafter.', 'USD', '$')
on conflict (id) do nothing;

-- 2. Room Types
insert into room_types (id, name, slug, description) values
('11111111-1111-1111-1111-111111111101', 'Deluxe Room', 'deluxe-room', 'Spacious and elegantly appointed rooms with city or garden views.'),
('11111111-1111-1111-1111-111111111102', 'Executive Suite', 'executive-suite', 'Luxurious suites featuring separate living areas and executive lounge access.'),
('11111111-1111-1111-1111-111111111103', 'Penthouse', 'penthouse', 'The pinnacle of luxury occupying the top floor with panoramic ocean views and private terrace.'),
('11111111-1111-1111-1111-111111111104', 'Presidential Villa', 'presidential-villa', 'Ultimate private sanctuary with personal butler service, infinity pool, and multiple bedrooms.')
on conflict (id) do nothing;

-- 3. Rooms
insert into rooms (id, room_number, name, room_type_id, description, price_per_night, max_adults, max_children, size_sqm, bed_type, status, featured) values
('22222222-2222-2222-2222-222222222001', '101', 'Royal Deluxe Ocean View', '11111111-1111-1111-1111-111111111101', 'Immerse yourself in comfort with floor-to-ceiling windows offering breathtaking views of the azure ocean, plush king bed, Italian marble bathroom, and state-of-the-art entertainment.', 450.00, 2, 1, 55, 'King Size Bed', 'available', true),
('22222222-2222-2222-2222-222222222002', '202', 'Grand Executive Suite', '11111111-1111-1111-1111-111111111102', 'Designed for the discerning traveler, this expansive suite features a private parlor, Nespresso bar, walk-in dressing room, and complimentary evening champagne.', 780.00, 3, 2, 85, 'Super King Bed', 'available', true),
('22222222-2222-2222-2222-222222222003', '303', 'Imperial Sunset Penthouse', '11111111-1111-1111-1111-111111111103', 'Occupying the entire top floor, the penthouse offers 360-degree panoramic vistas, private rooftop jacuzzi, grand piano, and dedicated 24/7 butler service.', 1500.00, 4, 2, 180, 'Dual King Beds', 'available', true),
('22222222-2222-2222-2222-222222222004', '404', 'Garden Oasis Villa', '11111111-1111-1111-1111-111111111104', 'A tranquil secluded haven surrounded by lush tropical gardens, featuring a private plunge pool, outdoor rain shower, and spacious sun deck.', 1200.00, 4, 2, 150, 'California King', 'available', true),
('22222222-2222-2222-2222-222222222005', '105', 'Classic City View Room', '11111111-1111-1111-1111-111111111101', 'Charming and quiet room overlooking the vibrant city skyline, complete with high-speed Wi-Fi, plush robes, and luxury toiletries.', 320.00, 2, 1, 42, 'Queen Size Bed', 'available', false),
('22222222-2222-2222-2222-222222222006', '206', 'Premier Panorama Suite', '11111111-1111-1111-1111-111111111102', 'Sophisticated suite with separate lounge and dining area, bespoke artwork, and luxurious soaking tub.', 890.00, 3, 2, 95, 'King Size Bed', 'available', true)
on conflict (id) do nothing;

-- 4. Room Images
insert into room_images (room_id, image_url, is_primary) values
('22222222-2222-2222-2222-222222222001', 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&q=80&w=1200', true),
('22222222-2222-2222-2222-222222222001', 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&q=80&w=1200', false),
('22222222-2222-2222-2222-222222222002', 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&q=80&w=1200', true),
('22222222-2222-2222-2222-222222222002', 'https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&q=80&w=1200', false),
('22222222-2222-2222-2222-222222222003', 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&q=80&w=1200', true),
('22222222-2222-2222-2222-222222222003', 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&q=80&w=1200', false),
('22222222-2222-2222-2222-222222222004', 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&q=80&w=1200', true),
('22222222-2222-2222-2222-222222222004', 'https://images.unsplash.com/photo-1540518614846-7ede433c4ef0?auto=format&fit=crop&q=80&w=1200', false),
('22222222-2222-2222-2222-222222222005', 'https://images.unsplash.com/photo-1563911302283-d2bc129e7570?auto=format&fit=crop&q=80&w=1200', true),
('22222222-2222-2222-2222-222222222006', 'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&q=80&w=1200', true);

-- 5. Room Amenities
insert into room_amenities (room_id, amenity_name, icon) values
('22222222-2222-2222-2222-222222222001', 'High-Speed Wi-Fi', 'wifi'),
('22222222-2222-2222-2222-222222222001', 'Ocean View', 'eye'),
('22222222-2222-2222-2222-222222222001', 'Air Conditioning', 'wind'),
('22222222-2222-2222-2222-222222222001', 'Mini Bar', 'coffee'),
('22222222-2222-2222-2222-222222222001', 'Smart TV 65"', 'tv'),
('22222222-2222-2222-2222-222222222002', 'Executive Lounge Access', 'award'),
('22222222-2222-2222-2222-222222222002', 'Private Parlor', 'home'),
('22222222-2222-2222-2222-222222222002', 'Nespresso Machine', 'coffee'),
('22222222-2222-2222-2222-222222222002', 'Marble Bathtub', 'droplet'),
('22222222-2222-2222-2222-222222222003', 'Private Rooftop Jacuzzi', 'hot-tub'),
('22222222-2222-2222-2222-222222222003', '24/7 Butler Service', 'user-check'),
('22222222-2222-2222-2222-222222222003', 'Grand Piano', 'music'),
('22222222-2222-2222-2222-222222222004', 'Private Plunge Pool', 'waves'),
('22222222-2222-2222-2222-222222222004', 'Tropical Garden Deck', 'sun');
