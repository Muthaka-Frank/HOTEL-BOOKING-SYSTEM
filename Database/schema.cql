-- Create Keyspace
CREATE KEYSPACE IF NOT EXISTS hotel_booking
WITH replication = {'class': 'SimpleStrategy', 'replication_factor': 1};

-- Use Keyspace
USE hotel_booking;

-- Create Rooms Table
CREATE TABLE IF NOT EXISTS rooms (
    id UUID PRIMARY KEY,
    title text,
    description text,
    price decimal,
    image_url text,
    capacity int
);

-- Create Bookings Table
CREATE TABLE IF NOT EXISTS bookings (
    id UUID PRIMARY KEY,
    room_id UUID,
    guest_name text,
    guest_email text,
    check_in_date date,
    check_out_date date,
    created_at timestamp
);

-- Insert Dummy Data for Rooms
INSERT INTO rooms (id, title, description, price, image_url, capacity) VALUES (uuid(), 'Deluxe Ocean View', 'A stunning room with a view of the ocean, king size bed, and private balcony.', 250.00, 'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?q=80&w=2049&auto=format&fit=crop', 2);
INSERT INTO rooms (id, title, description, price, image_url, capacity) VALUES (uuid(), 'Executive Suite', 'Spacious suite with separate living area, work desk, and premium amenities.', 450.00, 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?q=80&w=2070&auto=format&fit=crop', 3);
INSERT INTO rooms (id, title, description, price, image_url, capacity) VALUES (uuid(), 'Cozy Garden Room', 'Peaceful room facing the garden, perfect for relaxation. Queen size bed.', 150.00, 'https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?q=80&w=2070&auto=format&fit=crop', 2);
INSERT INTO rooms (id, title, description, price, image_url, capacity) VALUES (uuid(), 'Family Penthouse', 'Top floor penthouse with panoramic views, two bedrooms, and full kitchen.', 800.00, 'https://images.unsplash.com/photo-1591088398332-8a7791972843?q=80&w=2074&auto=format&fit=crop', 6);
