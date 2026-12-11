-- ============================================================================
-- Ooru Utsava — Supabase Seed Data (Hassan Wards, Categories, Festivals, Events)
-- Run this in Supabase Dashboard -> SQL Editor AFTER running schema.sql
-- Safe to re-run (idempotent via ON CONFLICT)
-- ============================================================================

-- 1. Seed Wards (Hassan City Municipal Council)
INSERT INTO public.wards (number, name, area, coordinates) VALUES
  (2,  'Hasanamba Temple Ward',     'Old Town & Fort Area',        ARRAY[76.0968, 13.0072]::double precision[]),
  (3,  'Rangoli Halla',             'North Central Hassan',        ARRAY[76.1022, 13.0125]::double precision[]),
  (4,  'District Stadium Ward',     'Kuvempunagar Sports Complex', ARRAY[76.1054, 13.0031]::double precision[]),
  (8,  'B.M. Road Commercial Hub',  'Bangalore-Mangalore Highway', ARRAY[76.1112, 13.0089]::double precision[]),
  (11, 'Shankar Mutt Road',         'Heritage & Agrahara Quarter', ARRAY[76.0984, 13.0055]::double precision[]),
  (14, 'Vidyanagar Tech & College', 'MCE & Education Zone',        ARRAY[76.0945, 13.0211]::double precision[]),
  (15, 'APMC Market Yard',          'Agricultural Trade Quarter',  ARRAY[76.0892, 12.9984]::double precision[]),
  (22, 'Channapatna Road Area',     'South Lake Precinct',         ARRAY[76.1038, 12.9912]::double precision[])
ON CONFLICT (number) DO UPDATE SET
  name = EXCLUDED.name,
  area = EXCLUDED.area,
  coordinates = EXCLUDED.coordinates;

-- 2. Seed Categories
INSERT INTO public.categories (name, slug, icon, color, description) VALUES
  ('Religious & Jatre',       'religious-jatre',       'temple_hindu',     '#a23a00', 'Temple festivals, car processions, and spiritual gatherings'),
  ('Cultural & Arts',         'cultural-arts',         'theater_comedy',   '#a13c46', 'Yakshagana, Bharatanatyam, Janapada folk performances, and classical music'),
  ('Sports & Tournaments',    'sports-tournaments',    'sports_cricket',   '#006860', 'District cricket cups, volleyball matches, and athletics meets'),
  ('Health & Seva Camps',     'health-seva-camps',     'medical_services', '#006a6a', 'Free eye camps, blood donations, Ayurveda, and wellness drives'),
  ('Village Santhe & Markets','village-santhe-markets','storefront',       '#7c5800', 'Weekly farmers markets, handicraft fairs, and local Hassan produce'),
  ('College & Youth',         'college-youth',         'school',           '#3258a8', 'College fests, hackathons, robotics expos, and youth summits'),
  ('Government & Civic',      'government-civic',      'account_balance',  '#595f6f', 'DC office drives, municipal grievance sabhas, and citizen townhalls')
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  icon = EXCLUDED.icon,
  color = EXCLUDED.color,
  description = EXCLUDED.description;

-- 3. Seed Events
WITH cat AS (
  SELECT slug, id FROM public.categories
),
ward AS (
  SELECT number, id FROM public.wards
)
INSERT INTO public.events (
  title, slug, description, category_id, ward_id,
  organizer_name, organizer_email, organizer_phone, organizer_avatar, organizer_bio,
  date, end_date, time, end_time, venue, address, longitude, latitude,
  poster, ticket_type, ticket_price, capacity, rsvp_count, status, tags, is_featured
)
VALUES
  (
    'Grand Yakshagana Prasanga: Sri Devi Mahatme',
    'grand-yakshagana-prasanga-sri-devi-mahatme',
    'Spectacular all-night traditional Yakshagana Badagutittu performance featuring decorated ornate golden kireeta headgear, vibrant traditional Karnataka face painting, rhythmic chende-maddale drums, and royal theatrical performance under stage lights.',
    (SELECT id FROM cat WHERE slug = 'cultural-arts'),
    (SELECT id FROM ward WHERE number = 11),
    'Suresh Gowda', 'organizer@ooruutsava.in', '+91 98450 12345',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
    'Hassan Cultural Committee Secretary & Festival Coordinator',
    (CURRENT_DATE + INTERVAL '2 days' + TIME '19:30:00'),
    (CURRENT_DATE + INTERVAL '3 days' + TIME '04:30:00'),
    '7:30 PM', '4:30 AM',
    'Shankar Mutt Cultural Grounds', 'Shankar Mutt Road, Ward 11, Hassan',
    76.0984, 13.0055,
    'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&auto=format&fit=crop&q=80',
    'free', 0, 1500, 342, 'approved',
    ARRAY['Yakshagana', 'Karnataka Culture', 'Folk Art', 'Free Entry'],
    true
  ),
  (
    'Hassan Doddagaddavalli Shandy & Organic Farmers Santhe',
    'hassan-doddagaddavalli-shandy-organic-farmers-santhe',
    'Traditional morning farmers market bustling with local Malnad village farmers selling fresh organic vegetables, country bananas, earthen clay cookware, wild forest honey, and hand-woven bamboo baskets.',
    (SELECT id FROM cat WHERE slug = 'village-santhe-markets'),
    (SELECT id FROM ward WHERE number = 15),
    'Suresh Gowda', 'organizer@ooruutsava.in', '+91 98450 12345',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
    'Hassan Cultural Committee Secretary & Festival Coordinator',
    (CURRENT_DATE + INTERVAL '1 day' + TIME '06:30:00'),
    (CURRENT_DATE + INTERVAL '1 day' + TIME '13:30:00'),
    '6:30 AM', '1:30 PM',
    'APMC Farmers Market Yard', 'Bangalore Road, Near Ring Road, Ward 15, Hassan',
    76.0892, 12.9984,
    'https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=800&auto=format&fit=crop&q=80',
    'free', 0, 4000, 189, 'approved',
    ARRAY['Santhe', 'Organic Farmers', 'Clay Pots', 'Local Produce'],
    true
  ),
  (
    'Hasanamba Rathotsava Chariot Procession',
    'hasanamba-rathotsava-chariot-procession',
    'The monumental 45-foot ornately decorated wooden temple chariot procession rolling through the ancient agraharas of Hassan with traditional dollu kunitha dancers, nagaswaram vidwans, and devotional fervor.',
    (SELECT id FROM cat WHERE slug = 'religious-jatre'),
    (SELECT id FROM ward WHERE number = 2),
    'Suresh Gowda', 'organizer@ooruutsava.in', '+91 98450 12345',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
    'Hassan Cultural Committee Secretary & Festival Coordinator',
    (CURRENT_DATE + INTERVAL '4 days' + TIME '09:00:00'),
    (CURRENT_DATE + INTERVAL '4 days' + TIME '16:00:00'),
    '9:00 AM', '4:00 PM',
    'Hasanamba Temple Car Street (Ratha Beedi)', 'Fort Area, Ward 02, Hassan',
    76.0968, 13.0072,
    'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?w=800&auto=format&fit=crop&q=80',
    'free', 0, 25000, 820, 'approved',
    ARRAY['Rathotsava', 'Jatre', 'Chariot', 'Devotional'],
    true
  ),
  (
    'Rotary Free Mega Multi-Specialty Health & Eye Camp',
    'rotary-free-mega-multi-specialty-health-eye-camp',
    'Comprehensive free health checkup by specialist doctors from Hassan Institute of Medical Sciences (HIMS). Free cataract screening, distribution of eyeglasses, cardiology ECG tests, pediatric health assessment, and medicine dispensary.',
    (SELECT id FROM cat WHERE slug = 'health-seva-camps'),
    (SELECT id FROM ward WHERE number = 4),
    'Suresh Gowda', 'organizer@ooruutsava.in', '+91 98450 12345',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
    'Hassan Cultural Committee Secretary & Festival Coordinator',
    (CURRENT_DATE + INTERVAL '3 days' + TIME '08:30:00'),
    (CURRENT_DATE + INTERVAL '3 days' + TIME '15:00:00'),
    '8:30 AM', '3:00 PM',
    'District Rotary Community Center', 'Opp. Kuvempunagar Stadium, Ward 04, Hassan',
    76.1054, 13.0031,
    'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&auto=format&fit=crop&q=80',
    'free', 0, 1200, 154, 'approved',
    ARRAY['Health Camp', 'Eye Camp', 'Free Medicine', 'Rotary'],
    false
  ),
  (
    'Hassan District Inter-Collegiate Cricket Trophy 2026',
    'hassan-district-inter-collegiate-cricket-trophy-2026',
    'The premier T20 tennis ball tournament featuring 16 top college squads from Hassan, Arsikere, Channarayapatna, and Sakleshpur competing for the prestigious Kuvempu Memorial Cup.',
    (SELECT id FROM cat WHERE slug = 'sports-tournaments'),
    (SELECT id FROM ward WHERE number = 4),
    'Suresh Gowda', 'organizer@ooruutsava.in', '+91 98450 12345',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
    'Hassan Cultural Committee Secretary & Festival Coordinator',
    (CURRENT_DATE + INTERVAL '6 days' + TIME '08:00:00'),
    (CURRENT_DATE + INTERVAL '9 days' + TIME '18:00:00'),
    '8:00 AM', '6:00 PM',
    'District Cricket Pavilion & Stadium', 'Stadium Road, Ward 04, Hassan',
    76.1054, 13.0031,
    'https://images.unsplash.com/photo-1531415074868-036b107e775a?w=800&auto=format&fit=crop&q=80',
    'free', 0, 5000, 290, 'approved',
    ARRAY['Cricket', 'Sports', 'Tournament', 'T20'],
    true
  ),
  (
    'MCE TechFest: Malnad Hackathon & AI Expo 2026',
    'mce-techfest-malnad-hackathon-ai-expo-2026',
    '48-hour hackathon, robotic arena obstacle challenge, and generative AI project showcase hosted by Malnad College of Engineering (MCE). Open to high schools, polytechnics, and engineering colleges across Karnataka.',
    (SELECT id FROM cat WHERE slug = 'college-youth'),
    (SELECT id FROM ward WHERE number = 14),
    'Suresh Gowda', 'organizer@ooruutsava.in', '+91 98450 12345',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
    'Hassan Cultural Committee Secretary & Festival Coordinator',
    (CURRENT_DATE + INTERVAL '10 days' + TIME '09:00:00'),
    (CURRENT_DATE + INTERVAL '12 days' + TIME '18:00:00'),
    '9:00 AM', '6:00 PM',
    'MCE Silver Jubilee Auditorium', 'Salagame Road, Vidyanagar, Ward 14, Hassan',
    76.0945, 13.0211,
    'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800&auto=format&fit=crop&q=80',
    'paid', 200, 800, 412, 'approved',
    ARRAY['Hackathon', 'MCE', 'AI Expo', 'Youth'],
    false
  ),
  (
    'Hassan CMC Ward Grievance Redressal Adalat',
    'hassan-cmc-ward-grievance-redressal-adalat',
    'Direct citizen town hall conducted by the Hassan City Municipal Commissioner and local Ward Councillors for resolving property tax mutations, water supply, road repairs, and street lighting complaints.',
    (SELECT id FROM cat WHERE slug = 'government-civic'),
    (SELECT id FROM ward WHERE number = 8),
    'District Administrator', 'admin@ooruutsava.in', '+91 98450 00001',
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
    'Official Portal Administrator, Hassan District Administration',
    (CURRENT_DATE + INTERVAL '5 days' + TIME '10:00:00'),
    (CURRENT_DATE + INTERVAL '5 days' + TIME '14:00:00'),
    '10:00 AM', '2:00 PM',
    'CMC Town Hall Auditorium', 'B.M. Road, Ward 08, Hassan',
    76.1112, 13.0089,
    'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&auto=format&fit=crop&q=80',
    'free', 0, 400, 88, 'approved',
    ARRAY['Civic', 'Townhall', 'CMC', 'Public Notice'],
    false
  ),
  (
    'Malnad Sugama Sangeetha & Janapada Mela',
    'malnad-sugama-sangeetha-janapada-mela',
    'An evening of soulful Kannada Bhavageethe, Kuvempu poetry, Da Ra Bendre verses, and lively Dollu Kunitha folk percussions under the twilight sky at Rangoli Halla lakeside.',
    (SELECT id FROM cat WHERE slug = 'cultural-arts'),
    (SELECT id FROM ward WHERE number = 3),
    'Suresh Gowda', 'organizer@ooruutsava.in', '+91 98450 12345',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
    'Hassan Cultural Committee Secretary & Festival Coordinator',
    (CURRENT_DATE + INTERVAL '7 days' + TIME '17:30:00'),
    (CURRENT_DATE + INTERVAL '7 days' + TIME '21:30:00'),
    '5:30 PM', '9:30 PM',
    'Rangoli Halla Open Lakefront Theatre', 'North Lake Park, Ward 03, Hassan',
    76.1022, 13.0125,
    'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=800&auto=format&fit=crop&q=80',
    'free', 0, 1200, 215, 'approved',
    ARRAY['Bhavageethe', 'Janapada', 'Kannada Poetry', 'Folk Music'],
    true
  ),
  (
    'Channapatna Lake Marathon & Eco Walk 2026',
    'channapatna-lake-marathon-eco-walk-2026',
    '5K and 10K morning fitness marathon promoting clean lakes and urban greenery around Hassan Channapatna tank area. T-shirts, finisher medals, and breakfast provided for all registered participants.',
    (SELECT id FROM cat WHERE slug = 'sports-tournaments'),
    (SELECT id FROM ward WHERE number = 22),
    'Suresh Gowda', 'organizer@ooruutsava.in', '+91 98450 12345',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
    'Hassan Cultural Committee Secretary & Festival Coordinator',
    (CURRENT_DATE + INTERVAL '14 days' + TIME '06:00:00'),
    (CURRENT_DATE + INTERVAL '14 days' + TIME '10:00:00'),
    '6:00 AM', '10:00 AM',
    'Channapatna Lakefront Promenade', 'Channapatna Road, Ward 22, Hassan',
    76.1038, 12.9912,
    'https://images.unsplash.com/photo-1452626038306-9aae5e071dd3?w=800&auto=format&fit=crop&q=80',
    'paid', 150, 1500, 380, 'approved',
    ARRAY['Marathon', 'Fitness', 'Lake Walk', 'Eco Drive'],
    false
  )
ON CONFLICT (slug) DO UPDATE SET
  date = EXCLUDED.date,
  end_date = EXCLUDED.end_date,
  status = EXCLUDED.status,
  is_featured = EXCLUDED.is_featured;

-- 4. Seed Festivals (linking related events by slug)
INSERT INTO public.festivals (
  name, slug, description, start_date, end_date, hero_image, gallery,
  location, history, significance, facilities, schedule, related_event_ids, is_featured
)
VALUES
  (
    'Hasanamba Temple Annual Jatre 2026',
    'hasanamba-temple-annual-jatre-2026',
    'The historic annual opening of the sanctum sanctorum of Goddess Hasanamba temple in Hassan city. Opened for only 10 to 14 days once a year around Ashwayuja Pournami, attracting over 15 lakh devotees across Karnataka.',
    '2026-10-24T00:00:00Z',
    '2026-11-04T23:59:59Z',
    'https://images.unsplash.com/photo-1514222134-b57cbb8ce073?w=1200&auto=format&fit=crop&q=80',
    ARRAY[
      'https://images.unsplash.com/photo-1514222134-b57cbb8ce073?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1577717903315-1691ae25ab3f?w=800&auto=format&fit=crop&q=80'
    ],
    'Sri Hasanamba Temple, Old Town, Hassan',
    'Dating back to the 12th century Hoysala era, Hasanamba is the presiding deity after whom Hassan city is named. Legend says an earthen lamp lit at temple closing burns continuously until reopening a year later.',
    'Deep religious reverence across South India; devotees seek blessings of the mother deity for family health, bountiful agriculture, and prosperity.',
    ARRAY[
      'VIP Darshan Queue (Special Pass)',
      'Senior Citizen & Differently-Abled Special Counters',
      '24-Hour Free Prasadam & Drinking Water',
      'Dedicated KSRTC Special Feeder Buses from Ring Road',
      'First-Aid and Emergency Ambulance Stations'
    ],
    '[
      {
        "day": "Day 1 — Grand Opening",
        "date": "2026-10-24",
        "events": [
          {"time": "06:00 AM", "title": "Suprabhata Seva & Temple Door Opening", "description": "Ritual unwrapping of sanctum doors by hereditary temple authorities.", "venue": "Main Temple Sanctum"},
          {"time": "11:00 AM", "title": "District In-Charge Minister Special Puja", "description": "State dignitaries offer initial silk saree and bagina.", "venue": "Inner Courtyard"},
          {"time": "07:00 PM", "title": "Deepotsava & Mangalarathi", "description": "Lighting of 10,008 oil lamps along temple precincts.", "venue": "Temple Outer Ring"}
        ]
      },
      {
        "day": "Day 2 — Cultural Evenings",
        "date": "2026-10-25",
        "events": [
          {"time": "04:00 PM", "title": "Nadaswaram Recital by Vidwan Brothers", "description": "Classical Carnatic wind instrument recital.", "venue": "Temple Amphitheatre"},
          {"time": "08:00 PM", "title": "Yakshagana Prasanga: Devi Mahatme", "description": "Traditional coastal & Malnad style dance-drama depiction.", "venue": "Kala Bhavana Open Stage"}
        ]
      }
    ]'::jsonb,
    ARRAY(
      SELECT id FROM public.events
      WHERE slug IN ('grand-yakshagana-prasanga-sri-devi-mahatme', 'hasanamba-rathotsava-chariot-procession')
    ),
    true
  ),
  (
    'Hassan Dasara Mahotsava 2026',
    'hassan-dasara-mahotsava-2026',
    'Spectacular 10-day Vijayadashami celebrations with illuminated elephant processions, royal palanquin processions, wrestling tournaments, and mega cultural performances at Kuvempunagar Stadium.',
    '2026-10-12T00:00:00Z',
    '2026-10-21T23:59:59Z',
    'https://images.unsplash.com/photo-1577717903315-1691ae25ab3f?w=1200&auto=format&fit=crop&q=80',
    '{}',
    'District Stadium & Kuvempunagar Open Grounds, Hassan',
    'Rooted in Karnataka heritage, Hassan Dasara celebrates the triumph of Chamundeshwari over Mahishasura, patronized by local chieftains and now organized by the District Administration.',
    'Celebrates Karnataka state festival (Nada Habba) with vibrant Malnad folk arts, doll displays, and city-wide illumination.',
    ARRAY[
      'Spectator Seating for 25,000 visitors',
      'Food Court featuring Malnad Akki Rotti & Delicacies',
      'Live LED Wall Broadcast across 12 City Junctions',
      'Police Assistance & Helpdesk Booths'
    ],
    '[]'::jsonb,
    '{}',
    false
  ),
  (
    'Deepavali Utsava & Hassan Khadi Mela',
    'deepavali-utsava-hassan-khadi-mela',
    'Festival of lights accompanied by a 14-day state-level Khadi, Handloom, and Rural Artisan exhibition at APMC exhibition yard.',
    '2026-11-08T00:00:00Z',
    '2026-11-22T23:59:59Z',
    'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1200&auto=format&fit=crop&q=80',
    '{}',
    'APMC Exhibition Complex, Ward 15, Hassan',
    '',
    '',
    ARRAY['ATM Counters', 'Children Amusement Zone', 'Parking for 800 four-wheelers'],
    '[]'::jsonb,
    '{}',
    false
  )
ON CONFLICT (slug) DO UPDATE SET
  description = EXCLUDED.description,
  hero_image = EXCLUDED.hero_image,
  facilities = EXCLUDED.facilities,
  schedule = EXCLUDED.schedule,
  related_event_ids = EXCLUDED.related_event_ids;
