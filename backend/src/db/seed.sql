-- GramRozgar Seed Data
USE gramrozgar;

-- ============================================================
-- USERS (password = 'password123' hashed with bcrypt)
-- ============================================================
INSERT INTO users (id, name, phone, password, role, village, district, state, language, is_active, is_verified) VALUES
(1,  'Ramesh Patil',      '9876543201', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'farmer',      'Pandharpur',   'Solapur',    'Maharashtra', 'mr', 1, 1),
(2,  'Sunita Shinde',     '9876543202', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'farmer',      'Miraj',        'Sangli',     'Maharashtra', 'mr', 1, 1),
(3,  'Vijay Kamble',      '9876543203', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'worker',      'Kurduwadi',    'Solapur',    'Maharashtra', 'mr', 1, 1),
(4,  'Savita Jadhav',     '9876543204', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'worker',      'Sangola',      'Solapur',    'Maharashtra', 'mr', 1, 1),
(5,  'Manoj Mane',        '9876543205', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'worker',      'Tasgaon',      'Sangli',     'Maharashtra', 'mr', 1, 1),
(6,  'Priya Deshmukh',    '9876543206', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'worker',      'Vita',         'Sangli',     'Maharashtra', 'mr', 1, 1),
(7,  'Suresh Salunke',    '9876543207', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'team_leader', 'Pandharpur',   'Solapur',    'Maharashtra', 'mr', 1, 1),
(8,  'Anita Yadav',       '9876543208', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'worker',      'Barshi',       'Solapur',    'Maharashtra', 'mr', 1, 1),
(9,  'Ganesh Pawar',      '9876543209', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'farmer',      'Malshiras',    'Solapur',    'Maharashtra', 'mr', 1, 1),
(10, 'Rekha More',        '9876543210', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'worker',      'Mohol',        'Solapur',    'Maharashtra', 'mr', 1, 1),
(11, 'Dilip Bhosale',     '9876543211', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'team_leader', 'Miraj',        'Sangli',     'Maharashtra', 'mr', 1, 1),
(12, 'Kavita Koli',       '9876543212', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'worker',      'Khanapur',     'Sangli',     'Maharashtra', 'mr', 1, 1),
(13, 'Prakash Waghmare',  '9876543213', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'worker',      'Jat',          'Sangli',     'Maharashtra', 'mr', 1, 1),
(14, 'Admin GramRozgar',  '9999999999', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin',       'Pune',         'Pune',       'Maharashtra', 'en', 1, 1),
(15, 'Santosh Gaikwad',   '9876543215', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'worker',      'Pandharpur',   'Solapur',    'Maharashtra', 'mr', 1, 1),
(16, 'Sagar Shinde',      '9876543216', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'worker',      'Pandharpur',   'Solapur',    'Maharashtra', 'mr', 1, 1),
(17, 'Meena Jagtap',      '9876543217', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'worker',      'Kurduwadi',    'Solapur',    'Maharashtra', 'mr', 1, 1),
(18, 'Ajay Nimbalkar',    '9876543218', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'farmer',      'Akkalkot',     'Solapur',    'Maharashtra', 'mr', 1, 1),
(19, 'Pooja Landge',      '9876543219', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'worker',      'Sangola',      'Solapur',    'Maharashtra', 'mr', 1, 1),
(20, 'Raju Chavan',       '9876543220', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'worker',      'Pandharpur',   'Solapur',    'Maharashtra', 'mr', 1, 1);

-- ============================================================
-- WORKER PROFILES
-- ============================================================
INSERT INTO worker_profiles (user_id, age, gender, experience_years, skill_category, daily_wage, availability_status, avg_rating, total_ratings, total_jobs_completed, reliability_score) VALUES
(3,  28, 'male',   5,  'sugarcane_cutting',  650.00, 'available_today',    4.5, 12, 45, 94.5),
(4,  35, 'female', 8,  'paddy_planting',     500.00, 'available_tomorrow', 4.2, 8,  32, 90.0),
(5,  22, 'male',   2,  'irrigation',         450.00, 'busy',               3.8, 5,  15, 85.5),
(6,  30, 'female', 6,  'harvesting',         550.00, 'available_today',    4.7, 15, 58, 96.2),
(8,  45, 'female', 15, 'animal_care',        400.00, 'available_today',    4.9, 22, 120,98.1),
(10, 32, 'female', 7,  'dairy_work',         420.00, 'out_of_village',     4.0, 10, 40, 88.0),
(12, 27, 'female', 4,  'spraying',           480.00, 'available_today',    4.3, 9,  28, 91.5),
(13, 38, 'male',   12, 'loading',            600.00, 'available_today',    4.6, 18, 75, 95.0),
(16, 25, 'male',   3,  'harvesting',         580.00, 'available_today',    4.1, 7,  22, 87.5),
(17, 33, 'female', 9,  'paddy_planting',     510.00, 'available_tomorrow', 4.4, 11, 48, 92.0),
(19, 29, 'female', 5,  'sugarcane_cutting',  620.00, 'busy',               4.2, 6,  25, 89.0),
(20, 40, 'male',   18, 'tractor_helper',     700.00, 'available_today',    4.8, 25, 180,97.5);

-- ============================================================
-- FARMERS
-- ============================================================
INSERT INTO farmers (user_id, farm_size_acres, crops, land_location, avg_rating, total_jobs_posted) VALUES
(1, 15.5, '["sugarcane","wheat"]',    'Pandharpur, Solapur', 4.3, 18),
(2, 8.0,  '["paddy","vegetable"]',   'Miraj, Sangli',       4.6, 12),
(9, 22.0, '["sugarcane","cotton"]',  'Malshiras, Solapur',  4.1, 25),
(18,12.5, '["wheat","paddy"]',       'Akkalkot, Solapur',   4.5, 9);

-- ============================================================
-- TEAMS
-- ============================================================
INSERT INTO teams (id, name, leader_id, village, district, specialization, description, total_workers, available_workers, avg_wage, avg_rating, total_jobs_completed) VALUES
(1, 'Patil Labor Group',        7,  'Pandharpur', 'Solapur', 'sugarcane_cutting', 'Expert sugarcane cutting team with 10+ years experience', 12, 8, 620.00, 4.7, 95),
(2, 'Shinde Sugarcane Team',    11, 'Miraj',      'Sangli',  'harvesting',        'Experienced harvesting team covering Sangli district',        8,  5, 580.00, 4.5, 67);

-- ============================================================
-- TEAM MEMBERS
-- ============================================================
INSERT INTO team_members (team_id, worker_id) VALUES
(1, 3), (1, 4), (1, 5), (1, 6), (1, 8),
(2, 10), (2, 12), (2, 13), (2, 17), (2, 19);
-- ============================================================
-- JOBS
-- ============================================================
INSERT INTO jobs (farmer_id, title, work_type, description, village, district, workers_needed, wage_per_day, work_date, is_emergency, status, crop_type, season) VALUES
(1, 'Sugarcane Cutting Required',    'sugarcane_cutting', '15 acres sugarcane ready for cutting. Urgent before rains.',    'Pandharpur', 'Solapur', 8,  650.00, DATE_ADD(CURDATE(), INTERVAL 2 DAY),  0, 'open',        'sugarcane', 'kharif'),
(2, 'Paddy Planting Workers Needed', 'paddy_planting',    'Need experienced paddy planters for 8 acres wet field.',        'Miraj',      'Sangli',  6,  500.00, DATE_ADD(CURDATE(), INTERVAL 1 DAY),  0, 'open',        'paddy',     'kharif'),
(9, 'URGENT: Rain Warning - Harv.',  'harvesting',        'Rain expected in 4 hours! Need 20 workers IMMEDIATELY.',        'Malshiras',  'Solapur', 20, 750.00, CURDATE(),                            1, 'open',        'sugarcane', 'kharif'),
(1, 'Irrigation Work Pandharpur',    'irrigation',        'Drip irrigation setup and maintenance for 10 acres.',           'Pandharpur', 'Solapur', 3,  450.00, DATE_ADD(CURDATE(), INTERVAL 5 DAY),  0, 'open',        'wheat',     'rabi'),
(18,'Cotton Harvesting Team',        'harvesting',        'Cotton picking for 12 acres. Need a full team.',                'Akkalkot',   'Solapur', 10, 600.00, DATE_ADD(CURDATE(), INTERVAL 3 DAY),  0, 'open',        'cotton',    'kharif'),
(2, 'Spraying Work - Vegetable',     'spraying',          'Pesticide spraying for vegetable crop. Must have experience.',  'Miraj',      'Sangli',  2,  480.00, DATE_ADD(CURDATE(), INTERVAL 1 DAY),  0, 'in_progress', 'vegetable', 'year_round');

-- ============================================================
-- BOOKINGS
-- ============================================================
INSERT INTO bookings (job_id, farmer_id, worker_id, team_id, booking_type, status, message, agreed_wage, payment_status, work_date) VALUES
(1, 1, 3,    NULL, 'individual', 'accepted',  'Please bring your own tools.',   650.00, 'pending',  DATE_ADD(CURDATE(), INTERVAL 2 DAY)),
(2, 2, 4,    NULL, 'individual', 'pending',   'Need you for 3 days.',           500.00, 'pending',  DATE_ADD(CURDATE(), INTERVAL 1 DAY)),
(3, 9, NULL, 1,    'team',       'accepted',  'Emergency! Please come ASAP.',   750.00, 'pending',  CURDATE()),
(6, 2, 12,   NULL, 'individual', 'completed', 'Great work done.',               480.00, 'paid',     DATE_SUB(CURDATE(), INTERVAL 3 DAY));

-- ============================================================
-- RATINGS
-- ============================================================
INSERT INTO ratings (booking_id, rater_id, ratee_id, ratee_type, rating, review, punctuality, quality, communication) VALUES
(4, 2, 12, 'worker', 5, 'Excellent spraying work. Very professional and thorough.', 5, 5, 4),
(4, 12, 2, 'farmer', 4, 'Good farmer. Paid on time and provided lunch.', 4, 4, 5);

-- ============================================================
-- EARNINGS
-- ============================================================
INSERT INTO earnings (worker_id, booking_id, amount, earnings_date, payment_method, status) VALUES
(3,  1, 650.00, DATE_ADD(CURDATE(), INTERVAL 2 DAY), 'cash',         'pending'),
(12, 4, 480.00, DATE_SUB(CURDATE(), INTERVAL 3 DAY), 'upi',          'paid'),
(3,  NULL, 650.00, DATE_SUB(CURDATE(), INTERVAL 7 DAY),  'cash',      'paid'),
(3,  NULL, 650.00, DATE_SUB(CURDATE(), INTERVAL 14 DAY), 'cash',      'paid'),
(6,  NULL, 550.00, DATE_SUB(CURDATE(), INTERVAL 5 DAY),  'upi',       'paid'),
(13, NULL, 600.00, DATE_SUB(CURDATE(), INTERVAL 2 DAY),  'cash',      'paid');

-- ============================================================
-- NOTIFICATIONS
-- ============================================================
INSERT INTO notifications (user_id, title, message, type, is_read) VALUES
(3, 'New Job Request', 'Ramesh Patil sent you a hiring request for sugarcane cutting.', 'hiring_request', 0),
(1, 'Booking Accepted', 'Vijay Kamble has accepted your hiring request.', 'booking_confirmation', 1),
(3, 'Payment Received', 'You received ₹650 from Ramesh Patil for last week\'s work.', 'payment_received', 0),
(9, '🚨 Emergency Alert', 'Rain expected in 4 hours! Book workers NOW for harvesting.', 'emergency_alert', 0),
(4, 'Job Available', 'New paddy planting job available in Miraj. ₹500/day.', 'job_alert', 0);

-- ============================================================
-- AVAILABILITY LOGS
-- ============================================================
INSERT INTO availability_logs (worker_id, status, note) VALUES
(3,  'available_today',    'Ready for sugarcane cutting work'),
(4,  'available_tomorrow', 'Available from tomorrow morning'),
(5,  'busy',               'Working on irrigation project in Barshi'),
(6,  'available_today',    'Free for harvest work'),
(8,  'available_today',    'Available for animal care or dairy work'),
(10, 'out_of_village',     'Gone to Pune for family function, back in 3 days');


-- ============================================================
-- TEAM LEADERS
-- ============================================================
INSERT INTO team_leaders (user_id, team_id, experience_years, avg_rating, total_ratings) VALUES
(7, 1, 12, 4.7, 38),
(11, 2, 8, 4.5, 25);

-- ============================================================
-- COMPLAINTS
-- ============================================================
INSERT INTO complaints (complainant_id, accused_id, type, title, description, status) VALUES
(3, 18, 'payment_issue', 'Payment not received for 3 days of work', 'Farmer Ajay Nimbalkar has not paid ₹1800 for 3 days of harvesting work completed on time.', 'under_review');
