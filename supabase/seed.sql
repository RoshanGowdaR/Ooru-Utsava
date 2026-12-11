-- ============================================================================
-- Ooru Utsava — Supabase Seed Data
-- Includes:
--   - 8 Hassan CMC Wards & 7 Categories
--   - 9 Hassan Community Events (dated relative to CURRENT_DATE)
--   - 33 Festivals covering ALL 31 Districts of Karnataka through Dec 2027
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
  title, slug, district, description, category_id, ward_id,
  organizer_name, organizer_email, organizer_phone, organizer_avatar, organizer_bio,
  date, end_date, time, end_time, venue, address, longitude, latitude,
  poster, ticket_type, ticket_price, capacity, rsvp_count, status, tags, is_featured
)
VALUES
  (
    'Grand Yakshagana Prasanga: Sri Devi Mahatme',
    'grand-yakshagana-prasanga-sri-devi-mahatme',
    'Hassan',
    'Spectacular all-night traditional Yakshagana Badagutittu performance featuring decorated ornate golden kireeta headgear, vibrant traditional Karnataka face painting, rhythmic chende-maddale drums, and royal theatrical performance under stage lights.',
    (SELECT id FROM cat WHERE slug = 'cultural-arts'),
    (SELECT id FROM ward WHERE number = 11),
    'Suresh Gowda', '', '',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
    'Hassan Cultural Committee Secretary & Festival Coordinator',
    (CURRENT_DATE + INTERVAL '2 days' + TIME '19:30:00'),
    (CURRENT_DATE + INTERVAL '3 days' + TIME '04:30:00'),
    '7:30 PM', '4:30 AM',
    'Shankar Mutt Cultural Grounds', 'Shankar Mutt Road, Ward 11, Hassan',
    76.0984, 13.0055,
    'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1200&auto=format&fit=crop&q=80',
    'free', 0, 1500, 342, 'approved',
    ARRAY['Yakshagana', 'Karnataka Culture', 'Folk Art', 'Free Entry'],
    true
  ),
  (
    'Hassan Doddagaddavalli Shandy & Organic Farmers Santhe',
    'hassan-doddagaddavalli-shandy-organic-farmers-santhe',
    'Hassan',
    'Traditional morning farmers market bustling with local Malnad village farmers selling fresh organic vegetables, country bananas, earthen clay cookware, wild forest honey, and hand-woven bamboo baskets.',
    (SELECT id FROM cat WHERE slug = 'village-santhe-markets'),
    (SELECT id FROM ward WHERE number = 15),
    'Suresh Gowda', '', '',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
    'Hassan Cultural Committee Secretary & Festival Coordinator',
    (CURRENT_DATE + INTERVAL '1 day' + TIME '06:30:00'),
    (CURRENT_DATE + INTERVAL '1 day' + TIME '13:30:00'),
    '6:30 AM', '1:30 PM',
    'APMC Farmers Market Yard', 'Bangalore Road, Near Ring Road, Ward 15, Hassan',
    76.0892, 12.9984,
    'https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=1200&auto=format&fit=crop&q=80',
    'free', 0, 4000, 189, 'approved',
    ARRAY['Santhe', 'Organic Farmers', 'Clay Pots', 'Local Produce'],
    true
  ),
  (
    'Hasanamba Rathotsava Chariot Procession',
    'hasanamba-rathotsava-chariot-procession',
    'Hassan',
    'The monumental 45-foot ornately decorated wooden temple chariot procession rolling through the ancient agraharas of Hassan with traditional dollu kunitha dancers, nagaswaram vidwans, and devotional fervor.',
    (SELECT id FROM cat WHERE slug = 'religious-jatre'),
    (SELECT id FROM ward WHERE number = 2),
    'Suresh Gowda', '', '',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
    'Hassan Cultural Committee Secretary & Festival Coordinator',
    (CURRENT_DATE + INTERVAL '4 days' + TIME '09:00:00'),
    (CURRENT_DATE + INTERVAL '4 days' + TIME '16:00:00'),
    '9:00 AM', '4:00 PM',
    'Hasanamba Temple Car Street (Ratha Beedi)', 'Fort Area, Ward 02, Hassan',
    76.0968, 13.0072,
    'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?w=1200&auto=format&fit=crop&q=80',
    'free', 0, 25000, 820, 'approved',
    ARRAY['Rathotsava', 'Jatre', 'Chariot', 'Devotional'],
    true
  ),
  (
    'Rotary Free Mega Multi-Specialty Health & Eye Camp',
    'rotary-free-mega-multi-specialty-health-eye-camp',
    'Hassan',
    'Comprehensive free health checkup by specialist doctors from Hassan Institute of Medical Sciences (HIMS). Free cataract screening, distribution of eyeglasses, cardiology ECG tests, pediatric health assessment, and medicine dispensary.',
    (SELECT id FROM cat WHERE slug = 'health-seva-camps'),
    (SELECT id FROM ward WHERE number = 4),
    'Suresh Gowda', '', '',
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
    'Hassan',
    'The premier T20 tennis ball tournament featuring 16 top college squads from Hassan, Arsikere, Channarayapatna, and Sakleshpur competing for the prestigious Kuvempu Memorial Cup.',
    (SELECT id FROM cat WHERE slug = 'sports-tournaments'),
    (SELECT id FROM ward WHERE number = 4),
    'Suresh Gowda', '', '',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
    'Hassan Cultural Committee Secretary & Festival Coordinator',
    (CURRENT_DATE + INTERVAL '6 days' + TIME '08:00:00'),
    (CURRENT_DATE + INTERVAL '9 days' + TIME '18:00:00'),
    '8:00 AM', '6:00 PM',
    'District Cricket Pavilion & Stadium', 'Stadium Road, Ward 04, Hassan',
    76.1054, 13.0031,
    'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=1200&auto=format&fit=crop&q=80',
    'free', 0, 5000, 290, 'approved',
    ARRAY['Cricket', 'Sports', 'Tournament', 'T20'],
    true
  ),
  (
    'MCE TechFest: Malnad Hackathon & AI Expo 2026',
    'mce-techfest-malnad-hackathon-ai-expo-2026',
    'Hassan',
    '48-hour hackathon, robotic arena obstacle challenge, and generative AI project showcase hosted by Malnad College of Engineering (MCE). Open to high schools, polytechnics, and engineering colleges across Karnataka.',
    (SELECT id FROM cat WHERE slug = 'college-youth'),
    (SELECT id FROM ward WHERE number = 14),
    'Suresh Gowda', '', '',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
    'Hassan Cultural Committee Secretary & Festival Coordinator',
    (CURRENT_DATE + INTERVAL '10 days' + TIME '09:00:00'),
    (CURRENT_DATE + INTERVAL '12 days' + TIME '18:00:00'),
    '9:00 AM', '6:00 PM',
    'MCE Silver Jubilee Auditorium', 'Salagame Road, Vidyanagar, Ward 14, Hassan',
    76.0945, 13.0211,
    'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=1200&auto=format&fit=crop&q=80',
    'paid', 200, 800, 412, 'approved',
    ARRAY['Hackathon', 'MCE', 'AI Expo', 'Youth'],
    false
  ),
  (
    'Hassan CMC Ward Grievance Redressal Adalat',
    'hassan-cmc-ward-grievance-redressal-adalat',
    'Hassan',
    'Direct citizen town hall conducted by the Hassan City Municipal Commissioner and local Ward Councillors for resolving property tax mutations, water supply, road repairs, and street lighting complaints.',
    (SELECT id FROM cat WHERE slug = 'government-civic'),
    (SELECT id FROM ward WHERE number = 8),
    'District Administration, Hassan', '', '',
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
    'Hassan',
    'An evening of soulful Kannada Bhavageethe, Kuvempu poetry, Da Ra Bendre verses, and lively Dollu Kunitha folk percussions under the twilight sky at Rangoli Halla lakeside.',
    (SELECT id FROM cat WHERE slug = 'cultural-arts'),
    (SELECT id FROM ward WHERE number = 3),
    'Suresh Gowda', '', '',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
    'Hassan Cultural Committee Secretary & Festival Coordinator',
    (CURRENT_DATE + INTERVAL '7 days' + TIME '17:30:00'),
    (CURRENT_DATE + INTERVAL '7 days' + TIME '21:30:00'),
    '5:30 PM', '9:30 PM',
    'Rangoli Halla Open Lakefront Theatre', 'North Lake Park, Ward 03, Hassan',
    76.1022, 13.0125,
    'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=1200&auto=format&fit=crop&q=80',
    'free', 0, 1200, 215, 'approved',
    ARRAY['Bhavageethe', 'Janapada', 'Kannada Poetry', 'Folk Music'],
    true
  ),
  (
    'Channapatna Lake Marathon & Eco Walk 2026',
    'channapatna-lake-marathon-eco-walk-2026',
    'Hassan',
    '5K and 10K morning fitness marathon promoting clean lakes and urban greenery around Hassan Channapatna tank area. T-shirts, finisher medals, and breakfast provided for all registered participants.',
    (SELECT id FROM cat WHERE slug = 'sports-tournaments'),
    (SELECT id FROM ward WHERE number = 22),
    'Suresh Gowda', '', '',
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
  district = EXCLUDED.district,
  date = EXCLUDED.date,
  end_date = EXCLUDED.end_date,
  poster = EXCLUDED.poster,
  status = EXCLUDED.status,
  is_featured = EXCLUDED.is_featured;

-- 4. Seed All 31 Karnataka Districts Festivals (Dec 2026 – Dec 2027)
INSERT INTO public.festivals (
  name, slug, district, description, start_date, end_date, hero_image, gallery,
  location, history, significance, facilities, schedule, related_event_ids, is_featured
)
VALUES
  -- 1. Hassan (Featured Flagship)
  (
    'Hasanamba Temple Annual Jatre 2027',
    'hasanamba-temple-annual-jatre-2026',
    'Hassan',
    'The historic annual opening of the sanctum sanctorum of Goddess Hasanamba temple in Hassan city. Opened once a year around Ashwayuja Pournami, drawing over 15 lakh devotees across Karnataka for darshan and cultural celebrations.',
    '2027-10-28T00:00:00Z',
    '2027-11-08T23:59:59Z',
    'https://images.unsplash.com/photo-1514222134-b57cbb8ce073?w=1200&auto=format&fit=crop&q=80',
    ARRAY[
      'https://images.unsplash.com/photo-1514222134-b57cbb8ce073?w=1200&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1577717903315-1691ae25ab3f?w=1200&auto=format&fit=crop&q=80'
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
        "date": "2027-10-28",
        "events": [
          {"time": "06:00 AM", "title": "Suprabhata Seva & Temple Door Opening", "description": "Ritual unwrapping of sanctum doors by hereditary temple authorities.", "venue": "Main Temple Sanctum"},
          {"time": "11:00 AM", "title": "District In-Charge Minister Special Puja", "description": "State dignitaries offer initial silk saree and bagina.", "venue": "Inner Courtyard"},
          {"time": "07:00 PM", "title": "Deepotsava & Mangalarathi", "description": "Lighting of 10,008 oil lamps along temple precincts.", "venue": "Temple Outer Ring"}
        ]
      },
      {
        "day": "Day 2 — Cultural Evenings",
        "date": "2027-10-29",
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
  -- 2. Hassan (Hoysala Mahotsava)
  (
    'Hoysala Mahotsava (Belur & Halebidu)',
    'hoysala-mahotsava-belur-halebidu',
    'Hassan',
    'Classical dance, Carnatic music, and heritage light-and-sound festival held against the 12th-century Hoysala star-shaped stone temples of Chennakeshava in Belur and Hoysaleswara in Halebidu.',
    '2027-03-19T00:00:00Z',
    '2027-03-21T23:59:59Z',
    'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=1200&auto=format&fit=crop&q=80',
    '{}',
    'Chennakeshava Temple Complex, Belur & Halebidu, Hassan',
    'Celebrates the pinnacle of Hoysala temple architecture and Shilabalika sculptural traditions patronized by King Vishnuvardhana.',
    'Showcases Bharatanatyam, Kuchipudi, and folk arts in open-air UNESCO-nominated heritage courtyards.',
    ARRAY['Heritage Guided Tours', 'KSTDC Shuttle Buses from Hassan', 'Craft & Channapatna Toy Stalls'],
    '[
      {
        "day": "Day 1 — Belur Inaugural",
        "date": "2027-03-19",
        "events": [
          {"time": "06:00 PM", "title": "Temple Illumination & Bharatanatyam", "description": "Classical invocation at Chennakeshava courtyard.", "venue": "Belur Temple Courtyard"}
        ]
      }
    ]'::jsonb,
    '{}',
    false
  ),
  -- 3. Mysuru
  (
    'Mysuru Dasara Nada Habba 2027',
    'mysuru-dasara-nada-habba-2027',
    'Mysuru',
    'Karnataka''s grandest 10-day royal state festival featuring the illuminated Amba Vilas Palace, Yuva Dasara, classical music durbar, doll exhibitions, and the world-famous Vijayadashami Jambu Savari elephant procession.',
    '2027-10-01T00:00:00Z',
    '2027-10-10T23:59:59Z',
    'https://images.unsplash.com/photo-1590050752117-238cb0fb12b1?w=1200&auto=format&fit=crop&q=80',
    '{}',
    'Mysuru Palace & Bannimantap Torchlight Parade Grounds, Mysuru',
    'Celebrated since the Vijayanagara Empire and revived by the Wadiyar dynasty in 1610 CE in Srirangapatna and Mysuru.',
    'Official State Festival (Nada Habba) celebrating the victory of Goddess Chamundeshwari over Mahishasura.',
    ARRAY['Gold Card Viewing Galleries', 'Palace Illumination (7 PM - 10 PM)', 'Dasara Exhibition Grounds', 'KSRTC Special Tour Coaches'],
    '[
      {
        "day": "Day 1 — Chamundi Hills Inauguration",
        "date": "2027-10-01",
        "events": [
          {"time": "09:30 AM", "title": "Nandi Dhwaja Puja & Inaugural", "description": "Floral offerings to Goddess Chamundeshwari atop Chamundi Betta.", "venue": "Chamundi Hills"}
        ]
      },
      {
        "day": "Day 10 — Vijayadashami Jambu Savari",
        "date": "2027-10-10",
        "events": [
          {"time": "02:30 PM", "title": "Golden Howdah Elephant Procession", "description": "Royal procession from Mysuru Palace to Bannimantap.", "venue": "Mysuru Palace Grounds"},
          {"time": "07:30 PM", "title": "Panjina Kavayathu (Torchlight Parade)", "description": "Equestrian stunts and illuminated cultural finale.", "venue": "Bannimantap Grounds"}
        ]
      }
    ]'::jsonb,
    '{}',
    true
  ),
  -- 4. Vijayanagara
  (
    'Hampi Utsav (Vijayanagara Heritage Festival) 2027',
    'hampi-utsav-vijayanagara-2027',
    'Vijayanagara',
    'Three-day cultural extravaganza amidst the UNESCO World Heritage boulders and temples of Hampi, featuring Janapada Kala Vahini, Stone Chariot illumination, Tungabhadra Aarti, and classical concerts.',
    '2027-01-22T00:00:00Z',
    '2027-01-24T23:59:59Z',
    'https://images.unsplash.com/photo-1600100397608-f010f423b971?w=1200&auto=format&fit=crop&q=80',
    '{}',
    'Gayatri Peeta & Vittala Temple Precincts, Hampi, Vijayanagara',
    'Revives the golden era of Emperor Krishnadevaraya and the Vijayanagara Empire''s patronage of music, literature, and architecture.',
    'Unites Karnataka''s folk artists, classical maestros, and heritage lovers across 4 mega stages.',
    ARRAY['Hampi by Night Illumination', 'Free Shuttle from Hosapete', 'Water Sports & Rural Wrestling Arena'],
    '[
      {
        "day": "Day 1 — Shobha Yatre & Grand Opening",
        "date": "2027-01-22",
        "events": [
          {"time": "05:00 PM", "title": "Vijayanagara Folk Procession", "description": "Over 100 folk troupes parade along Hampi Bazaar.", "venue": "Virupaksha Bazaar Street"}
        ]
      }
    ]'::jsonb,
    '{}',
    true
  ),
  -- 5. Bengaluru Urban
  (
    'Bengaluru Karaga Shaktyotsava & Kadalekai Parishe',
    'bengaluru-karaga-shaktyotsava-2027',
    'Bengaluru Urban',
    'Bengaluru''s oldest living cultural heritage festival held at Dharmaraya Swamy Temple in Pete, featuring the iconic midnight floral Karaga procession balanced effortlessly without touching by hand.',
    '2027-04-21T00:00:00Z',
    '2027-04-22T23:59:59Z',
    'https://images.unsplash.com/photo-1596422846543-75c6fc197f07?w=1200&auto=format&fit=crop&q=80',
    '{}',
    'Sri Dharmaraya Swamy Temple, Tigalarapete, Bengaluru',
    'Over 300 years old, rooted in the Tigala community''s devotion to Draupadi as Adi Shakti and the city''s historic pete neighborhoods.',
    'Symbolizes communal harmony — the Karaga procession traditionally halts at Tawakkal Mastan Dargah in Cottonpet.',
    ARRAY['Namma Metro KR Market Access', '24-Hour Police & Medical Aid', 'Heritage Walk Tours'],
    '[
      {
        "day": "Chaitra Pournami Night",
        "date": "2027-04-21",
        "events": [
          {"time": "11:30 PM", "title": "Karaga Floral Crown Procession", "description": "Sacred overnight procession across old Bengaluru temples.", "venue": "Dharmaraya Swamy Temple"}
        ]
      }
    ]'::jsonb,
    '{}',
    false
  ),
  -- 6. Bengaluru Rural
  (
    'Basavanagudi & Nelamangala Kadalekai Parishe 2027',
    'bengaluru-rural-nelamangala-santhe-utsav-2027',
    'Bengaluru Rural',
    'Annual post-harvest groundnut & rural agricultural fair celebrating first-crop offerings across Nelamangala, Doddaballapur, and Devanahalli fort precincts with folk dances and handloom stalls.',
    '2027-11-29T00:00:00Z',
    '2027-12-01T23:59:59Z',
    'https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=1200&auto=format&fit=crop&q=80',
    '{}',
    'Devanahalli Fort & Nelamangala Grounds, Bengaluru Rural',
    'Celebrates farmers offering their maiden groundnut and ragi harvest while connecting rural artisans with urban visitors.',
    'Preserves Karnataka''s agrarian fair traditions, traditional sweets, and folk theatre.',
    ARRAY['Farmers Produce Stalls', 'BMTC Special Buses', 'Drinking Water & First Aid'],
    '[]'::jsonb,
    '{}',
    false
  ),
  -- 7. Dakshina Kannada
  (
    'Mangaluru Dasara & Pilikula Kambala Utsav 2027',
    'mangaluru-dasara-pilikula-kambala-2027',
    'Dakshina Kannada',
    'Coastal Karnataka''s dazzling Kudroli Gokarnanatheshwara Navaratri celebration featuring Pili Vesha (tiger dance) troupes, golden chariot processions, and traditional slush-track Kambala buffalo racing.',
    '2027-10-05T00:00:00Z',
    '2027-10-11T23:59:59Z',
    'https://images.unsplash.com/photo-1590766940554-634a7ed41450?w=1200&auto=format&fit=crop&q=80',
    '{}',
    'Kudroli Sri Gokarnanatheshwara Temple & Pilikula, Mangaluru',
    'Consecrated by Narayana Guru and celebrated as one of coastal India''s most vibrant illuminated temple festivals.',
    'Brings together Tulu Nadu''s Yakshagana, Pili Vesha, and rural Kambala heritage.',
    ARRAY['Illuminated City Procession Route', 'Pilikula Heritage Village Entry', 'Coastal Food Pavilion'],
    '[]'::jsonb,
    '{}',
    false
  ),
  -- 8. Udupi
  (
    'Udupi Sri Krishna Janmashtami & Vittal Pindi 2027',
    'udupi-krishna-janmashtami-vittal-pindi-2027',
    'Udupi',
    'Renowned celebration at Udupi Sri Krishna Matha featuring clay Krishna chariot procession along Car Street, Huli Vesha dancers, Muddu Krishna costume contests, and Mosaru Kudike pot-breaking.',
    '2027-08-25T00:00:00Z',
    '2027-08-26T23:59:59Z',
    'https://images.unsplash.com/photo-1589308078059-be1415eab4c3?w=1200&auto=format&fit=crop&q=80',
    '{}',
    'Sri Krishna Matha & Car Street, Udupi',
    'Rooted in the 13th-century Dvaita tradition established by Sri Madhvacharya and the Ashta Mathas of Udupi.',
    'Famous for distribution of lakhs of laddus, chakkulis, and festive Udupi temple prasadam.',
    ARRAY['Anna Santarpane Dining Hall', 'Ashta Matha Darshan Guides', 'Pedestrian-Only Car Street'],
    '[]'::jsonb,
    '{}',
    false
  ),
  -- 9. Uttara Kannada
  (
    'Banavasi Kadambotsava & Gokarna Mahashivaratri 2027',
    'banavasi-kadambotsava-uttara-kannada-2027',
    'Uttara Kannada',
    'State cultural festival at Karnataka''s ancient first capital Banavasi celebrating the Kadamba dynasty, Pampa poetry, Yakshagana, and coastal heritage near Sirsi and Gokarna.',
    '2027-02-13T00:00:00Z',
    '2027-02-15T23:59:59Z',
    'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?w=1200&auto=format&fit=crop&q=80',
    '{}',
    'Madhukeshwara Temple Precinct, Banavasi, Uttara Kannada',
    'Honors Mayuravarma''s Kadamba kingdom (345 CE) and Adikavi Pampa, father of Kannada literature.',
    'Features the prestigious Pampa Award literary symposium alongside Malnad folk performances.',
    ARRAY['Pampa Sahitya Stage', 'Sirsi & Hubballi Special Buses', 'Malnad Pineapple & Spice Fair'],
    '[]'::jsonb,
    '{}',
    false
  ),
  -- 10. Kodagu
  (
    'Kodagu Kaveri Sankramana & Puthari Harvest Festival 2027',
    'kodagu-kaveri-sankramana-puthari-2027',
    'Kodagu',
    'Sacred Tula Sankramana pilgrimage at Talakaveri where River Kaveri surges at the Brahmakundike spring, followed by Puthari harvest celebrations featuring traditional Kodava folk dances and music.',
    '2027-10-17T00:00:00Z',
    '2027-10-18T23:59:59Z',
    'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=1200&auto=format&fit=crop&q=80',
    '{}',
    'Talakaveri & Bhagamandala Triveni Sangama, Kodagu',
    'Revered across Karnataka and South India as the sacred birth moment of Goddess Kaveri every Tula Sankramana.',
    'Celebrates ecological reverence for the Western Ghats rivers and Kodava agrarian heritage.',
    ARRAY['Bhagamandala-Talakaveri Shuttle Buses', 'Rain Shelters & Hot Tea Counters', 'Medical Aid'],
    '[]'::jsonb,
    '{}',
    false
  ),
  -- 11. Chikkamagaluru
  (
    'Chikkamagaluru Malnad Coffee & Heritage Utsava 2027',
    'chikkamagaluru-malnad-coffee-utsava-2027',
    'Chikkamagaluru',
    'Celebrate the birthplace of Indian coffee in the Mullayanagiri foothills with estate coffee tastings, Malnad cuisine, Horanadu temple festivities, and folk cultural evenings.',
    '2027-01-16T00:00:00Z',
    '2027-01-18T23:59:59Z',
    'https://images.unsplash.com/photo-1506461883276-594a12b11cf3?w=1200&auto=format&fit=crop&q=80',
    '{}',
    'Subhash Chandra Bose District Playground, Chikkamagaluru',
    'Celebrates Baba Budangiri''s centuries-old coffee heritage and the lush Malnad cultural identity.',
    'Supports local coffee planters, tribal honey collectors, and Malnad folk performers.',
    ARRAY['Specialty Coffee Tasting Pavilion', 'Guided Mullayanagiri Eco Tours', 'Handicraft Bazaar'],
    '[]'::jsonb,
    '{}',
    false
  ),
  -- 12. Shivamogga
  (
    'Keladi Utsava & Sahyadri Cultural Fest 2027',
    'keladi-utsava-sahyadri-shivamogga-2027',
    'Shivamogga',
    'Tribute to the brave Keladi Nayakas (including Rani Chennamma of Keladi) featuring historic sword-play demos, Dollu Kunitha, Yakshagana, and Sharavati cultural evenings.',
    '2027-02-20T00:00:00Z',
    '2027-02-22T23:59:59Z',
    'https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=1200&auto=format&fit=crop&q=80',
    '{}',
    'Rameshwara Temple Grounds, Keladi, Sagara, Shivamogga',
    'Honors the 16th-century Keladi-Ikkeri Nayaka dynasty that protected Malnad and coastal Karnataka.',
    'Revives Ninasam theatre traditions and Malnad folk arts.',
    ARRAY['Sagara & Shivamogga Bus Links', 'Keladi Museum Heritage Walk', 'Cultural Stage'],
    '[]'::jsonb,
    '{}',
    false
  ),
  -- 13. Mandya
  (
    'Melukote Vairamudi Brahmotsava 2027',
    'melukote-vairamudi-brahmotsava-mandya-2027',
    'Mandya',
    'One of Karnataka''s most sacred nocturnal processions where Lord Cheluvanarayana Swamy is adorned with the legendary diamond-studded Vairamudi crown in the hilltop temple town of Melukote.',
    '2027-03-22T00:00:00Z',
    '2027-03-23T23:59:59Z',
    'https://images.unsplash.com/photo-1548013146-72479768bada?w=1200&auto=format&fit=crop&q=80',
    '{}',
    'Sri Cheluvanarayana Swamy Temple, Melukote, Mandya',
    'Associated with Sri Ramanujacharya and centuries of royal patronage from the Mysuru Wadiyars.',
    'Draws over 3 lakh devotees overnight for darshan under the sacred diamond crown.',
    ARRAY['KSRTC All-Night Special Buses', 'Free Temple Prasadam (Puliyogare)', 'LED Darshan Screens'],
    '[]'::jsonb,
    '{}',
    false
  ),
  -- 14. Chamarajanagar
  (
    'Male Mahadeshwara Betta Deepavali & Shivaratri Jatre 2027',
    'male-mahadeshwara-betta-jatre-2027',
    'Chamarajanagar',
    'Massive spiritual hill pilgrimage dedicated to Sri Male Mahadeshwara Swamy amidst the Eastern Ghats forests, featuring Kamsale folk dancers, Hulivahana chariot, and sacred Deepotsava.',
    '2027-03-06T00:00:00Z',
    '2027-03-08T23:59:59Z',
    'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=1200&auto=format&fit=crop&q=80',
    '{}',
    'Sri Male Mahadeshwara Hills (MM Hills), Chamarajanagar',
    'Honors the 15th-century saint Mahadeshwara and preserves authentic Kamsale and Gorava folk traditions.',
    'Unites millions of pilgrims across Karnataka and Tamil Nadu border districts.',
    ARRAY['24/7 Dasoha Free Meals', 'MM Hills Ghat Road KSRTC Fleet', 'Pilgrim Dormitories'],
    '[]'::jsonb,
    '{}',
    false
  ),
  -- 15. Ramanagara
  (
    'Janapada Loka Lokotsava 2027',
    'janapada-loka-lokotsava-ramanagara-2027',
    'Ramanagara',
    'Karnataka''s signature two-day folk arts festival celebrating rural craftspeople, Puja Kunitha, Goravara Kunitha, Togalu Gombeyata shadow puppetry, and authentic ragi mudde meals.',
    '2027-02-06T00:00:00Z',
    '2027-02-07T23:59:59Z',
    'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1200&auto=format&fit=crop&q=80',
    '{}',
    'Janapada Loka Heritage Campus, Bengaluru-Mysuru Expressway, Ramanagara',
    'Founded by folklorist H.L. Nage Gowda to safeguard Karnataka''s living rural traditions.',
    'Awards the Janapada Loka Ratna and showcases rare instruments and shadow puppetry.',
    ARRAY['Loka Mahal Museum Access', 'Artisan Pottery & Toy Workshops', 'Highway Parking'],
    '[]'::jsonb,
    '{}',
    false
  ),
  -- 16. Tumakuru
  (
    'Siddaganga Matha Mahashivaratri & Agricultural Mela 2027',
    'siddaganga-shivaratri-mela-tumakuru-2027',
    'Tumakuru',
    'Grand annual Shivaratri pilgrimage, cattle & agricultural exhibition, and continuous Anna Dasoha at Sri Siddaganga Matha, alongside Devarayanadurga Lakshmi Narasimha Rathotsava.',
    '2027-03-06T00:00:00Z',
    '2027-03-09T23:59:59Z',
    'https://images.unsplash.com/photo-1532664189809-02133fee698d?w=1200&auto=format&fit=crop&q=80',
    '{}',
    'Sri Siddaganga Matha, Kyathasandra, Tumakuru',
    'Anchored in the Trividha Dasoha (food, shelter, education) legacy of Shivakumara Swamiji.',
    'Attracts farmers, students, and devotees from across central Karnataka.',
    ARRAY['Continuous Dasoha Dining', 'Agri-Tech Exhibition Stalls', 'Tumakuru Shuttle Buses'],
    '[]'::jsonb,
    '{}',
    false
  ),
  -- 17. Kolar
  (
    'Kolaramma & Kotilingeshwara Mahashivaratri Utsav 2027',
    'kotilingeshwara-mahashivaratri-kolar-2027',
    'Kolar',
    'Devotional congregation at Kammasandra''s Kotilingeshwara temple complex housing a million Shiva lingas and a 108-foot main linga, featuring all-night Rudrabhisheka and Bhajan recitals.',
    '2027-03-06T00:00:00Z',
    '2027-03-07T23:59:59Z',
    'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?w=1200&auto=format&fit=crop&q=80',
    '{}',
    'Kotilingeshwara Temple, Kammasandra, KGF, Kolar',
    'Built around the 108-foot Shiva Linga and ancient Kolaramma Ganga-era stone temple traditions.',
    'Major spiritual gathering for eastern Karnataka and border pilgrims.',
    ARRAY['Night-Long Cultural Pavilions', 'KGF & Kolar Bus Service', 'Free Drinking Water'],
    '[]'::jsonb,
    '{}',
    false
  ),
  -- 18. Chikkaballapur
  (
    'Bhoga Nandeeshwara Brahmotsava & Nandi Utsav 2027',
    'bhoga-nandeeshwara-brahmotsava-chikkaballapur-2027',
    'Chikkaballapur',
    'Ten-day heritage temple festival at the 9th-century Bana-Chola-Hoysala Bhoga Nandeeshwara temple at the foothills of Nandi Hills, culminating in the majestic Rathotsava chariot procession.',
    '2027-03-05T00:00:00Z',
    '2027-03-14T23:59:59Z',
    'https://images.unsplash.com/photo-1609947017136-9daf32a5eb16?w=1200&auto=format&fit=crop&q=80',
    '{}',
    'Sri Bhoga Nandeeshwara Temple, Nandi Village, Chikkaballapur',
    'One of Karnataka''s oldest continuously worshipped temple complexes spanning Nolamba, Chola, Hoysala, and Vijayanagara dynasties.',
    'Blends classical heritage stone architecture with lively rural Rathotsava celebrations.',
    ARRAY['Kalyani Pushkarini Viewing', 'Chikkaballapur Shuttle', 'Craft & Flower Market'],
    '[]'::jsonb,
    '{}',
    false
  ),
  -- 19. Chitradurga
  (
    'Chitradurga Fort Heritage & Murugha Sharan Mela 2027',
    'chitradurga-fort-heritage-utsav-2027',
    'Chitradurga',
    'Celebrates the seven-walled Kallina Kote (Stone Fort) of Madakari Nayaka and Onake Obavva with martial arts displays, Mallakhamb, folk theatre, and the annual Sharan Samskruti Utsava.',
    '2027-10-14T00:00:00Z',
    '2027-10-18T23:59:59Z',
    'https://images.unsplash.com/photo-1599661046289-e31897846e41?w=1200&auto=format&fit=crop&q=80',
    '{}',
    'Chitradurga Stone Fort & Murugha Matha Grounds, Chitradurga',
    'Honors the legendary valor of Madakari Nayaka and Onake Obavva at Karnataka''s most formidable hill fortress.',
    'Features historical dramas, rural wrestling, and Vachana literature conferences.',
    ARRAY['Guided Fort Heritage Walks', 'Light & Sound Show', 'Student Cultural Competitions'],
    '[]'::jsonb,
    '{}',
    false
  ),
  -- 20. Davanagere
  (
    'Harihara Sri Harihareshwara Rathotsava & Benne Habba 2027',
    'harihara-rathotsava-davanagere-2027',
    'Davanagere',
    'Vibrant riverside chariot festival at the Hoysala-built Sri Harihareshwara temple on the banks of the Tungabhadra, paired with central Karnataka''s famous Davanagere culinary & cultural festival.',
    '2027-02-26T00:00:00Z',
    '2027-02-28T23:59:59Z',
    'https://images.unsplash.com/photo-1567157577867-05ccb1388e66?w=1200&auto=format&fit=crop&q=80',
    '{}',
    'Sri Harihareshwara Temple & Davanagere High School Grounds, Davanagere',
    'Built in 1223 CE under Hoysala King Vira Narasimha II, symbolizing the unity of Shiva and Vishnu.',
    'Combines ancient Tungabhadra river rituals with central Karnataka hospitality.',
    ARRAY['Riverfront Aarti', 'Davanagere Food & Handloom Stalls', 'KSRTC Connectivity'],
    '[]'::jsonb,
    '{}',
    false
  ),
  -- 21. Ballari
  (
    'Ballari Utsav & Kurugodu Dodda Basaveshwara Jatre 2027',
    'ballari-utsav-kurugodu-jatre-2027',
    'Ballari',
    'District cultural showcase beneath historic Ballari Fort paired with the famed Kurugodu Dodda Basaveshwara temple car festival, rural sports, and folk music.',
    '2027-03-11T00:00:00Z',
    '2027-03-13T23:59:59Z',
    'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=1200&auto=format&fit=crop&q=80',
    '{}',
    'Ballari Fort Grounds & Kurugodu Temple, Ballari',
    'Celebrates Ballari''s medieval hill-fort heritage and Kalyana-Karnataka folk traditions.',
    'Brings together Bayalata folk theatre, wrestling, and regional artisan markets.',
    ARRAY['Fort Illumination', 'Bayalata Folk Stage', 'Medical & Drinking Water Booths'],
    '[]'::jsonb,
    '{}',
    false
  ),
  -- 22. Koppal
  (
    'Sri Gavisiddheshwara (Gavimath) Jatre 2027',
    'koppal-gavimath-jatre-2027',
    'Koppal',
    'Often called the "Kumbh Mela of North Karnataka", Koppal''s Gavimath Jatre draws over 10 lakh devotees for the grand Rathotsava, Lake Deepotsava, and monumental Maha Dasoha.',
    '2027-01-24T00:00:00Z',
    '2027-01-28T23:59:59Z',
    'https://images.unsplash.com/photo-1577717903315-1691ae25ab3f?w=1200&auto=format&fit=crop&q=80',
    '{}',
    'Sri Gavisiddheshwara Matha, Koppal',
    'Centuries-old Lingayat spiritual fair renowned for communal harmony, environmental awareness rallies, and colossal community kitchens.',
    'One of Karnataka''s largest single-day chariot congregations.',
    ARRAY['Maha Dasoha Free Kitchen', '1 Lakh Lamps Lake Deepotsava', 'Special Trains & Buses'],
    '[]'::jsonb,
    '{}',
    true
  ),
  -- 23. Gadag
  (
    'Lakkundi Heritage Utsava & Veeranarayana Fest 2027',
    'lakkundi-utsava-gadag-2027',
    'Gadag',
    'Celebrates the "City of 101 Temples and 101 Stepped Wells" in Lakkundi with classical Hindustani vocals (honoring Bhimsen Joshi & Kumar Gandharva''s region), folk dances, and Kalyana Chalukya sculpture tours.',
    '2027-02-27T00:00:00Z',
    '2027-03-01T23:59:59Z',
    'https://images.unsplash.com/photo-1605649487212-47bdab064df7?w=1200&auto=format&fit=crop&q=80',
    '{}',
    'Kashivishveshwara Temple & Brahma Jinalaya, Lakkundi, Gadag',
    'Highlights Kalyana Chalukya stone carving brilliance and Gadag''s deep legacy in Hindustani classical music and printing.',
    'Attracts historians, sculptors, and classical music lovers statewide.',
    ARRAY['Stepped Well Illumination', 'Classical Music Stage', 'Gadag-Lakkundi Shuttle'],
    '[]'::jsonb,
    '{}',
    false
  ),
  -- 24. Haveri
  (
    'Mailara Lingeshwara Karanika & Kanaka Utsava 2027',
    'haveri-kanaka-mailara-utsava-2027',
    'Haveri',
    'Historic prophecy fair (Karanika) near the Tungabhadra river and Kanakadasa cultural festival at Kaginele celebrating saint-poet Kanakadasa''s kirtanas and North Karnataka folklore.',
    '2027-02-19T00:00:00Z',
    '2027-02-21T23:59:59Z',
    'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=1200&auto=format&fit=crop&q=80',
    '{}',
    'Kaginele Kanaka Eco Park & Mailara Precinct, Haveri',
    'Celebrates 16th-century Haridasa philosopher-poet Kanakadasa and ancient Mailara pastoral traditions.',
    'Draws folk singers, Gorava devotees, and literary scholars.',
    ARRAY['Kaginele Lake Park Stage', 'Kanaka Kirtana Recitals', 'Pilgrim Amenities'],
    '[]'::jsonb,
    '{}',
    false
  ),
  -- 25. Dharwad
  (
    'Dharwad Sahitya & Hindustani Sangeetha Utsava 2027',
    'dharwad-sahitya-sangeetha-utsava-2027',
    'Dharwad',
    'Celebration of Karnataka''s cultural and educational capital — featuring Hindustani vocal jugalbandis, Bendre poetry evenings, book fairs, and authentic Dharwad Peda heritage.',
    '2027-01-08T00:00:00Z',
    '2027-01-10T23:59:59Z',
    'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=1200&auto=format&fit=crop&q=80',
    '{}',
    'Karnatak College Grounds & Srijana Rangamandira, Dharwad',
    'Honors Dharwad''s legendary Hindustani music gharanas (Sawani, Mallikarjun Mansur, Gangubai Hangal) and Jnanpith poet Da. Ra. Bendre.',
    'A premier winter gathering for literature and classical music across North Karnataka.',
    ARRAY['Book & Poetry Pavilion', 'Evening Hindustani Concerts', 'Hubballi-Dharwad BRTS Access'],
    '[]'::jsonb,
    '{}',
    false
  ),
  -- 26. Belagavi
  (
    'Kittur Utsava & Saundatti Yellamma Jatre 2027',
    'kittur-utsava-belagavi-2027',
    'Belagavi',
    'Grand tribute to Rani Chennamma of Kittur''s 1824 uprising against British rule, featuring historical parades, equestrian shows, Veeragase folk dancers, and regional cultural concerts.',
    '2027-10-23T00:00:00Z',
    '2027-10-25T23:59:59Z',
    'https://images.unsplash.com/photo-1599661046289-e31897846e41?w=1200&auto=format&fit=crop&q=80',
    '{}',
    'Kittur Fort Complex, Belagavi',
    'Commemorates one of India''s earliest armed freedom struggles led by Rani Chennamma and Sangolli Rayanna.',
    'Inspires youth through historical reenactments, folk arts, and state-wide torch rallies.',
    ARRAY['Kittur Fort Parade Ground', 'Torch Relay Finale', 'Belagavi KSRTC Shuttles'],
    '[]'::jsonb,
    '{}',
    false
  ),
  -- 27. Bagalkot
  (
    'Chalukya Utsava (Badami, Pattadakal & Aihole) 2027',
    'chalukya-utsava-badami-pattadakal-2027',
    'Bagalkot',
    'Three-day heritage festival moving across Badami''s rock-cut caves, Aihole''s cradle of Indian temple architecture, and UNESCO-listed Pattadakal temples with classical dance and folk arts.',
    '2027-02-05T00:00:00Z',
    '2027-02-07T23:59:59Z',
    'https://images.unsplash.com/photo-1600100397608-f010f423b971?w=1200&auto=format&fit=crop&q=80',
    '{}',
    'Pattadakal UNESCO Temple Complex & Badami Caves, Bagalkot',
    'Celebrates Emperor Pulakeshin II and the Early Western Chalukyas (6th–8th century CE).',
    'Showcases Ilkal sarees, Guledgudda khana, and North Karnataka classical arts.',
    ARRAY['Badami-Pattadakal Heritage Buses', 'Agastya Lake Viewpoint', 'Ilkal Handloom Expo'],
    '[]'::jsonb,
    '{}',
    false
  ),
  -- 28. Vijayapura
  (
    'Sri Siddheshwara Jatre & Gol Gumbaz Heritage Utsav 2027',
    'siddheshwara-jatre-vijayapura-2027',
    'Vijayapura',
    'Iconic Makara Sankranti spiritual fair at Siddheshwara temple combined with Vijayapura''s historic monument illumination, agricultural expo, and traditional cattle & folk cultural fair.',
    '2027-01-13T00:00:00Z',
    '2027-01-17T23:59:59Z',
    'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=1200&auto=format&fit=crop&q=80',
    '{}',
    'Sri Siddheshwara Temple & Gol Gumbaz Lawns, Vijayapura',
    'Celebrates Sankranti harvest traditions alongside Bijapur''s iconic Adil Shahi monuments.',
    'Unites farmers, devotees, and heritage visitors across northern Karnataka.',
    ARRAY['Sankranti Fireworks Display', 'Agri & Grape Growers Fair', 'Pilgrim Facilitation Desk'],
    '[]'::jsonb,
    '{}',
    false
  ),
  -- 29. Kalaburagi
  (
    'Sri Sharana Basaveshwara Annual Jatre 2027',
    'sharana-basaveshwara-jatre-kalaburagi-2027',
    'Kalaburagi',
    'Grand chariot festival and 15-day fair in Kalaburagi honoring 18th-century saint Sharana Basaveshwara, renowned for Dasoha philosophy, Vachana recitals, and Kalyana-Karnataka folk performances.',
    '2027-03-27T00:00:00Z',
    '2027-04-02T23:59:59Z',
    'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1200&auto=format&fit=crop&q=80',
    '{}',
    'Sri Sharana Basaveshwara Temple Precinct, Kalaburagi',
    'Celebrates the sacred Silver Dish ritual and centuries of Dasoha humanitarian service in Kalyana Karnataka.',
    'Draws hundreds of thousands of devotees for the grand Rathotsava and cultural fair.',
    ARRAY['Dasoha Prasadam Hall', 'Appa Lake Promenade', 'City Shuttle Buses'],
    '[]'::jsonb,
    '{}',
    false
  ),
  -- 30. Bidar
  (
    'Bidar Utsav & Guru Nanak Jhira Celebration 2027',
    'bidar-utsav-bahmani-heritage-2027',
    'Bidar',
    'Cultural festival inside the massive 15th-century Bidar Fort featuring Bidriware silver-inlay artisan showcases, Qawwali & Sufi-Bhakti concerts, and Guru Nanak Jhira Sahib heritage celebrations.',
    '2027-02-12T00:00:00Z',
    '2027-02-14T23:59:59Z',
    'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=1200&auto=format&fit=crop&q=80',
    '{}',
    'Bidar Fort & Rangeen Mahal Lawns, Bidar',
    'Highlights Bidar''s Bahmani & Barid Shahi architecture, Karez ancient water system, and GI-tagged Bidri craft.',
    'Celebrates Bidar''s unique multi-faith heritage and Kalyana Karnataka folk arts.',
    ARRAY['GI Bidriware Craft Pavilion', 'Bidar Fort Light Show', 'Langar & Hospitality Zone'],
    '[]'::jsonb,
    '{}',
    false
  ),
  -- 31. Raichur
  (
    'Raichur Ededore Utsav & Mantralaya River Fest 2027',
    'raichur-ededore-utsav-2027',
    'Raichur',
    'Celebrates the fertile Krishna-Tungabhadra doab ("Ededore") with Raichur Fort heritage showcases, Dasa Sahitya concerts, rural sports, and Tungabhadra riverside festivities.',
    '2027-12-03T00:00:00Z',
    '2027-12-05T23:59:59Z',
    'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1200&auto=format&fit=crop&q=80',
    '{}',
    'Raichur Fort & Mavinakere Lake Grounds, Raichur',
    'Showcases Kakatiya, Vijayanagara, and Bahmani monuments alongside Raichur''s Ashoka rock edict heritage.',
    'Promotes regional folk music, Dasa Sahitya, and agricultural innovation.',
    ARRAY['Dasa Sahitya Stage', 'Lakefront Cultural Arena', 'Agri Exhibition'],
    '[]'::jsonb,
    '{}',
    false
  ),
  -- 32. Yadgir
  (
    'Yadgir Heritage & Shorapur Venugopala Utsav 2027',
    'yadgir-shorapur-heritage-utsav-2027',
    'Yadgir',
    'Annual Kalyana-Karnataka heritage & temple festival celebrating the Yadgir Hill Fort, Surpur (Shorapur) Nayaka legacy, and Sri Venugopala Swamy Rathotsava.',
    '2027-12-17T00:00:00Z',
    '2027-12-19T23:59:59Z',
    'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?w=1200&auto=format&fit=crop&q=80',
    '{}',
    'Yadgir Fort Foothills & Shorapur Temple Precinct, Yadgir',
    'Honors Raja Venkatappa Nayaka of Surpur and the ancient Yadava dynasty fortifications.',
    'Brings year-end cultural celebrations, Dollu folk troupes, and local handloom markets to Yadgir.',
    ARRAY['Heritage Stage', 'Handloom & Pottery Bazaar', 'Parking & First Aid'],
    '[]'::jsonb,
    '{}',
    false
  ),
  -- 33. Hassan Winter/Dec 2026 Immediate Highlight
  (
    'Hassan Winter Crafts, Yakshagana & Heritage Mela 2026',
    'hassan-winter-crafts-yakshagana-mela-2026',
    'Hassan',
    'Year-end December community celebration at Hassan Exhibition Grounds featuring Malnad handicrafts, bamboo art, organic jaggery & coffee stalls, and evening Yakshagana & Bhavageethe performances.',
    '2026-12-20T00:00:00Z',
    '2026-12-27T23:59:59Z',
    'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1200&auto=format&fit=crop&q=80',
    '{}',
    'Hassan District Exhibition Grounds, B.M. Road, Hassan',
    'Brings Hassan''s rural artisans, women''s self-help groups, and Malnad cultural troupes together every December.',
    'Kickstarts the 2026-2027 Karnataka cultural calendar right in Hassan.',
    ARRAY['100+ Artisan & Food Stalls', 'Evening Open-Air Cultural Stage', 'Free Family Entry'],
    '[]'::jsonb,
    '{}',
    false
  )
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  district = EXCLUDED.district,
  description = EXCLUDED.description,
  start_date = EXCLUDED.start_date,
  end_date = EXCLUDED.end_date,
  hero_image = EXCLUDED.hero_image,
  location = EXCLUDED.location,
  history = EXCLUDED.history,
  significance = EXCLUDED.significance,
  facilities = EXCLUDED.facilities,
  schedule = EXCLUDED.schedule,
  related_event_ids = EXCLUDED.related_event_ids,
  is_featured = EXCLUDED.is_featured;
