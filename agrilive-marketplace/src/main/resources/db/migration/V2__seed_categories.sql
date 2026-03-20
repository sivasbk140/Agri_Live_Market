-- ============================================================
-- V2: Seed default categories
-- ============================================================

INSERT INTO categories (id, name, slug, description, sort_order) VALUES
    (uuid_generate_v4(), 'Cattle',       'cattle',       'Cows, Bulls, Buffaloes, Calves',      1),
    (uuid_generate_v4(), 'Poultry',      'poultry',      'Hens, Roosters, Ducks, Turkeys',      2),
    (uuid_generate_v4(), 'Goat & Sheep', 'goat-sheep',   'Goats, Sheep, Lambs',                 3),
    (uuid_generate_v4(), 'Pig',          'pig',          'Pigs and Piglets',                    4),
    (uuid_generate_v4(), 'Fish & Aqua',  'fish-aqua',    'Fish, Prawns, Crabs, Aquatic animals',5),
    (uuid_generate_v4(), 'Horse & Mule', 'horse-mule',   'Horses, Mules, Donkeys',              6),
    (uuid_generate_v4(), 'Crops',        'crops',        'Grains, Pulses, Oilseeds, Vegetables',7),
    (uuid_generate_v4(), 'Dairy',        'dairy',        'Milk, Ghee, Curd, Cheese',            8),
    (uuid_generate_v4(), 'Farm Equipment','farm-equipment','Tractors, Tillers, Tools',           9),
    (uuid_generate_v4(), 'Organic',      'organic',      'Organic produce and livestock',       10);
