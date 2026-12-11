const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

dotenv.config();

const User = require('./models/User');
const Event = require('./models/Event');
const Festival = require('./models/Festival');
const Category = require('./models/Category');
const Ward = require('./models/Ward');
const RSVP = require('./models/RSVP');

const seedData = async () => {
  try {
    let mongoUri = process.env.MONGO_URI;

    if (!mongoUri || mongoUri.includes('<username>')) {
      try {
        console.log('⚡ Initializing in-memory MongoDB for seeding...');
        const { MongoMemoryServer } = require('mongodb-memory-server');
        const mongod = await MongoMemoryServer.create();
        mongoUri = mongod.getUri();
      } catch (e) {
        console.log('Using default local URI...');
      }
    }

    await mongoose.connect(mongoUri || 'mongodb://localhost:27017/ooru-utsava');
    console.log('✅ Connected to MongoDB for seeding');

    // Clean existing collections
    await User.deleteMany({});
    await Event.deleteMany({});
    await Festival.deleteMany({});
    await Category.deleteMany({});
    await Ward.deleteMany({});
    await RSVP.deleteMany({});
    console.log('🧹 Purged existing collections');

    // 1. Seed Wards (Hassan City Municipal Council)
    const wards = await Ward.create([
      { number: 2, name: 'Hasanamba Temple Ward', area: 'Old Town & Fort Area', coordinates: [76.0968, 13.0072] },
      { number: 3, name: 'Rangoli Halla', area: 'North Central Hassan', coordinates: [76.1022, 13.0125] },
      { number: 4, name: 'District Stadium Ward', area: 'Kuvempunagar Sports Complex', coordinates: [76.1054, 13.0031] },
      { number: 8, name: 'B.M. Road Commercial Hub', area: 'Bangalore-Mangalore Highway', coordinates: [76.1112, 13.0089] },
      { number: 11, name: 'Shankar Mutt Road', area: 'Heritage & Agrahara Quarter', coordinates: [76.0984, 13.0055] },
      { number: 14, name: 'Vidyanagar Tech & College', area: 'MCE & Education Zone', coordinates: [76.0945, 13.0211] },
      { number: 15, name: 'APMC Market Yard', area: 'Agricultural Trade Quarter', coordinates: [76.0892, 12.9984] },
      { number: 22, name: 'Channapatna Road Area', area: 'South Lake Precinct', coordinates: [76.1038, 12.9912] },
    ]);
    console.log(`✅ Seeded ${wards.length} Hassan CMC wards`);

    // 2. Seed Categories
    const categories = await Category.create([
      { name: 'Religious & Jatre', icon: 'temple_hindu', color: '#a23a00', description: 'Temple festivals, car processions, and spiritual gatherings' },
      { name: 'Cultural & Arts', icon: 'theater_comedy', color: '#a13c46', description: 'Yakshagana, Bharatanatyam, Janapada folk performances, and classical music' },
      { name: 'Sports & Tournaments', icon: 'sports_cricket', color: '#006860', description: 'District cricket cups, volleyball matches, and athletics meets' },
      { name: 'Health & Seva Camps', icon: 'medical_services', color: '#006a6a', description: 'Free eye camps, blood donations, Ayurveda, and wellness drives' },
      { name: 'Village Santhe & Markets', icon: 'storefront', color: '#7c5800', description: 'Weekly farmers markets, handicraft fairs, and local Hassan produce' },
      { name: 'College & Youth', icon: 'school', color: '#3258a8', description: 'College fests, hackathons, robotics expos, and youth summits' },
      { name: 'Government & Civic', icon: 'account_balance', color: '#595f6f', description: 'DC office drives, municipal grievance sabhas, and citizen townhalls' },
    ]);
    console.log(`✅ Seeded ${categories.length} categories`);

    // Helper maps
    const catMap = {};
    categories.forEach((c) => (catMap[c.name] = c._id));
    const wardMap = {};
    wards.forEach((w) => (wardMap[w.number] = w._id));

    // 3. Seed Users (Admin, Organizer, Citizen)
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash('password123', salt);

    const users = await User.create([
      {
        name: 'Suresh Gowda',
        email: 'organizer@ooruutsava.in',
        password: passwordHash,
        phone: '+91 98450 12345',
        role: 'organizer',
        ward: wardMap[8],
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
        bio: 'Hassan Cultural Committee Secretary & Festival Coordinator',
      },
      {
        name: 'District Administrator',
        email: 'admin@ooruutsava.in',
        password: passwordHash,
        phone: '+91 98450 00001',
        role: 'admin',
        ward: wardMap[2],
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
        bio: 'Official Portal Administrator, Hassan District Administration',
      },
      {
        name: 'Pooja Hegde',
        email: 'citizen@ooruutsava.in',
        password: passwordHash,
        phone: '+91 94480 54321',
        role: 'user',
        ward: wardMap[14],
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80',
        bio: 'MCE Hassan Engineering Student & Arts Enthusiast',
      },
    ]);
    console.log(`✅ Seeded ${users.length} default users (organizer, admin, user)`);

    const organizer = users[0];
    const adminUser = users[1];

    // 4. Seed Festivals
    const festivals = await Festival.create([
      {
        name: 'Hasanamba Temple Annual Jatre 2026',
        description: 'The historic annual opening of the sanctum sanctorum of Goddess Hasanamba temple in Hassan city. Opened for only 10 to 14 days once a year around Ashwayuja Pournami, attracting over 15 lakh devotees across Karnataka.',
        startDate: new Date('2026-10-24'),
        endDate: new Date('2026-11-04'),
        heroImage: 'https://images.unsplash.com/photo-1514222134-b57cbb8ce073?w=1200&auto=format&fit=crop&q=80',
        gallery: [
          'https://images.unsplash.com/photo-1514222134-b57cbb8ce073?w=800&auto=format&fit=crop&q=80',
          'https://images.unsplash.com/photo-1577717903315-1691ae25ab3f?w=800&auto=format&fit=crop&q=80',
        ],
        location: 'Sri Hasanamba Temple, Old Town, Hassan',
        history: 'Dating back to the 12th century Hoysala era, Hasanamba is the presiding deity after whom Hassan city is named. Legend says an earthen lamp lit at temple closing burns continuously until reopening a year later.',
        significance: 'Deep religious reverence across South India; devotees seek blessings of the mother deity for family health, bountiful agriculture, and prosperity.',
        facilities: [
          'VIP Darshan Queue (Special Pass)',
          'Senior Citizen & Differently-Abled Special Counters',
          '24-Hour Free Prasadam & Drinking Water',
          'Dedicated KSRTC Special Feeder Buses from Ring Road',
          'First-Aid and Emergency Ambulance Stations',
        ],
        schedule: [
          {
            day: 'Day 1 — Grand Opening',
            date: new Date('2026-10-24'),
            events: [
              { time: '06:00 AM', title: 'Suprabhata Seva & Temple Door Opening', description: 'Ritual unwrapping of sanctum doors by hereditary temple authorities.', venue: 'Main Temple Sanctum' },
              { time: '11:00 AM', title: 'District In-Charge Minister Special Puja', description: 'State dignitaries offer initial silk saree and bagina.', venue: 'Inner Courtyard' },
              { time: '07:00 PM', title: 'Deepotsava & Mangalarathi', description: 'Lighting of 10,008 oil lamps along temple precincts.', venue: 'Temple Outer Ring' },
            ],
          },
          {
            day: 'Day 2 — Cultural Evenings',
            date: new Date('2026-10-25'),
            events: [
              { time: '04:00 PM', title: 'Nadaswaram Recital by Vidwan Brothers', description: 'Classical Carnatic wind instrument recital.', venue: 'Temple Amphitheatre' },
              { time: '08:00 PM', title: 'Yakshagana Prasanga: Devi Mahatme', description: 'Traditional coastal & Malnad style dance-drama depiction.', venue: 'Kala Bhavana Open Stage' },
            ],
          },
        ],
      },
      {
        name: 'Hassan Dasara Mahotsava 2026',
        description: 'Spectacular 10-day Vijayadashami celebrations with illuminated elephant processions, royal palanquin processions, wrestling tournaments, and mega cultural performances at Kuvempunagar Stadium.',
        startDate: new Date('2026-10-12'),
        endDate: new Date('2026-10-21'),
        heroImage: 'https://images.unsplash.com/photo-1577717903315-1691ae25ab3f?w=1200&auto=format&fit=crop&q=80',
        location: 'District Stadium & Kuvempunagar Open Grounds, Hassan',
        history: 'Rooted in Karnataka heritage, Hassan Dasara celebrates the triumph of Chamundeshwari over Mahishasura, patronized by local chieftains and now organized by the District Administration.',
        significance: 'Celebrates Karnataka state festival (Nada Habba) with vibrant Malnad folk arts, doll displays, and city-wide illumination.',
        facilities: [
          'Spectator Seating for 25,000 visitors',
          'Food Court featuring Malnad Akki Rotti & Delicacies',
          'Live LED Wall Broadcast across 12 City Junctions',
          'Police Assistance & Helpdesk Booths',
        ],
        schedule: [],
      },
      {
        name: 'Deepavali Utsava & Hassan Khadi Mela',
        description: 'Festival of lights accompanied by a 14-day state-level Khadi, Handloom, and Rural Artisan exhibition at APMC exhibition yard.',
        startDate: new Date('2026-11-08'),
        endDate: new Date('2026-11-22'),
        heroImage: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1200&auto=format&fit=crop&q=80',
        location: 'APMC Exhibition Complex, Ward 15, Hassan',
        facilities: ['ATM Counters', 'Children Amusement Zone', 'Parking for 800 four-wheelers'],
        schedule: [],
      },
    ]);
    console.log(`✅ Seeded ${festivals.length} major Hassan festivals`);

    // 5. Seed Events (20+ rich community events)
    const eventDocs = [
      {
        title: 'Grand Yakshagana Prasanga: Sri Devi Mahatme',
        description: 'Spectacular all-night traditional Yakshagana Badagutittu performance featuring decorated ornate golden kireeta headgear, vibrant traditional Karnataka face painting, rhythmic chende-maddale drums, and royal theatrical performance under stage lights.',
        category: catMap['Cultural & Arts'],
        ward: wardMap[11],
        organizer: organizer._id,
        date: new Date('2026-10-25T19:30:00'),
        endDate: new Date('2026-10-26T04:30:00'),
        time: '7:30 PM',
        endTime: '4:30 AM',
        venue: 'Shankar Mutt Cultural Grounds',
        address: 'Shankar Mutt Road, Ward 11, Hassan',
        location: { type: 'Point', coordinates: [76.0984, 13.0055] },
        poster: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&auto=format&fit=crop&q=80',
        ticketType: 'free',
        ticketPrice: 0,
        capacity: 1500,
        rsvpCount: 342,
        status: 'approved',
        tags: ['Yakshagana', 'Karnataka Culture', 'Folk Art', 'Free Entry'],
        isFeatured: true,
      },
      {
        title: 'Hassan Doddagaddavalli Shandy & Organic Farmers Santhe',
        description: 'Traditional morning farmers market bustling with local Malnad village farmers selling fresh organic vegetables, country bananas, earthen clay cookware, wild forest honey, and hand-woven bamboo baskets.',
        category: catMap['Village Santhe & Markets'],
        ward: wardMap[15],
        organizer: organizer._id,
        date: new Date('2026-10-24T06:30:00'),
        endDate: new Date('2026-10-24T13:30:00'),
        time: '6:30 AM',
        endTime: '1:30 PM',
        venue: 'APMC Farmers Market Yard',
        address: 'Bangalore Road, Near Ring Road, Ward 15, Hassan',
        location: { type: 'Point', coordinates: [76.0892, 12.9984] },
        poster: 'https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=800&auto=format&fit=crop&q=80',
        ticketType: 'free',
        capacity: 4000,
        rsvpCount: 189,
        status: 'approved',
        tags: ['Santhe', 'Organic Farmers', 'Clay Pots', 'Local Produce'],
        isFeatured: true,
      },
      {
        title: 'Hasanamba Rathotsava Chariot Procession',
        description: 'The monumental 45-foot ornately decorated wooden temple chariot procession rolling through the ancient agraharas of Hassan with traditional dollu kunitha dancers, nagaswaram vidwans, and devotional fervor.',
        category: catMap['Religious & Jatre'],
        ward: wardMap[2],
        organizer: organizer._id,
        date: new Date('2026-10-28T09:00:00'),
        endDate: new Date('2026-10-28T16:00:00'),
        time: '9:00 AM',
        endTime: '4:00 PM',
        venue: 'Hasanamba Temple Car Street (Ratha Beedi)',
        address: 'Fort Area, Ward 02, Hassan',
        location: { type: 'Point', coordinates: [76.0968, 13.0072] },
        poster: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?w=800&auto=format&fit=crop&q=80',
        ticketType: 'free',
        capacity: 25000,
        rsvpCount: 820,
        status: 'approved',
        tags: ['Rathotsava', 'Jatre', 'Chariot', 'Devotional'],
        isFeatured: true,
      },
      {
        title: 'Rotary Free Mega Multi-Specialty Health & Eye Camp',
        description: 'Comprehensive free health checkup by specialist doctors from Hassan Institute of Medical Sciences (HIMS). Free cataract screening, distribution of eyeglasses, cardiology ECG tests, pediatric health assessment, and medicine dispensary.',
        category: catMap['Health & Seva Camps'],
        ward: wardMap[4],
        organizer: organizer._id,
        date: new Date('2026-10-27T08:30:00'),
        endDate: new Date('2026-10-27T15:00:00'),
        time: '8:30 AM',
        endTime: '3:00 PM',
        venue: 'District Rotary Community Center',
        address: 'Opp. Kuvempunagar Stadium, Ward 04, Hassan',
        location: { type: 'Point', coordinates: [76.1054, 13.0031] },
        poster: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&auto=format&fit=crop&q=80',
        ticketType: 'free',
        capacity: 1200,
        rsvpCount: 154,
        status: 'approved',
        tags: ['Health Camp', 'Eye Camp', 'Free Medicine', 'Rotary'],
        isFeatured: false,
      },
      {
        title: 'Hassan District Inter-Collegiate Cricket Trophy 2026',
        description: 'The premier T20 tennis ball tournament featuring 16 top college squads from Hassan, Arsikere, Channarayapatna, and Sakleshpur competing for the prestigious Kuvempu Memorial Cup.',
        category: catMap['Sports & Tournaments'],
        ward: wardMap[4],
        organizer: organizer._id,
        date: new Date('2026-10-30T08:00:00'),
        endDate: new Date('2026-11-02T18:00:00'),
        time: '8:00 AM',
        endTime: '6:00 PM',
        venue: 'District Cricket Pavilion & Stadium',
        address: 'Stadium Road, Ward 04, Hassan',
        location: { type: 'Point', coordinates: [76.1054, 13.0031] },
        poster: 'https://images.unsplash.com/photo-1531415074868-036b107e775a?w=800&auto=format&fit=crop&q=80',
        ticketType: 'free',
        capacity: 5000,
        rsvpCount: 290,
        status: 'approved',
        tags: ['Cricket', 'Sports', 'Tournament', 'T20'],
        isFeatured: true,
      },
      {
        title: 'MCE TechFest: Malnad Hackathon & AI Expo 2026',
        description: '48-hour hackathon, robotic arena obstacle challenge, and generative AI project showcase hosted by Malnad College of Engineering (MCE). Open to high schools, polytechnics, and engineering colleges across Karnataka.',
        category: catMap['College & Youth'],
        ward: wardMap[14],
        organizer: organizer._id,
        date: new Date('2026-11-05T09:00:00'),
        endDate: new Date('2026-11-07T18:00:00'),
        time: '9:00 AM',
        endTime: '6:00 PM',
        venue: 'MCE Silver Jubilee Auditorium',
        address: 'Salagame Road, Vidyanagar, Ward 14, Hassan',
        location: { type: 'Point', coordinates: [76.0945, 13.0211] },
        poster: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800&auto=format&fit=crop&q=80',
        ticketType: 'paid',
        ticketPrice: 200,
        capacity: 800,
        rsvpCount: 412,
        status: 'approved',
        tags: ['Hackathon', 'MCE', 'AI Expo', 'Youth'],
        isFeatured: false,
      },
      {
        title: 'Hassan CMC Ward Grievance Redressal Adalat',
        description: 'Direct citizen town hall conducted by the Hassan City Municipal Commissioner and local Ward Councillors for resolving property tax mutations, water supply, road repairs, and street lighting complaints.',
        category: catMap['Government & Civic'],
        ward: wardMap[8],
        organizer: adminUser._id,
        date: new Date('2026-10-29T10:00:00'),
        endDate: new Date('2026-10-29T14:00:00'),
        time: '10:00 AM',
        endTime: '2:00 PM',
        venue: 'CMC Town Hall Auditorium',
        address: 'B.M. Road, Ward 08, Hassan',
        location: { type: 'Point', coordinates: [76.1112, 13.0089] },
        poster: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&auto=format&fit=crop&q=80',
        ticketType: 'free',
        capacity: 400,
        rsvpCount: 88,
        status: 'approved',
        tags: ['Civic', 'Townhall', 'CMC', 'Public Notice'],
        isFeatured: false,
      },
      {
        title: 'Malnad Sugama Sangeetha & Janapada Mela',
        description: 'An evening of soulful Kannada Bhavageethe, Kuvempu poetry, Da Ra Bendre verses, and lively Dollu Kunitha folk percussions under the twilight sky at Rangoli Halla lakeside.',
        category: catMap['Cultural & Arts'],
        ward: wardMap[3],
        organizer: organizer._id,
        date: new Date('2026-11-01T17:30:00'),
        endDate: new Date('2026-11-01T21:30:00'),
        time: '5:30 PM',
        endTime: '9:30 PM',
        venue: 'Rangoli Halla Open Lakefront Theatre',
        address: 'North Lake Park, Ward 03, Hassan',
        location: { type: 'Point', coordinates: [76.1022, 13.0125] },
        poster: 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=800&auto=format&fit=crop&q=80',
        ticketType: 'free',
        capacity: 1200,
        rsvpCount: 215,
        status: 'approved',
        tags: ['Bhavageethe', 'Janapada', 'Kannada Poetry', 'Folk Music'],
        isFeatured: true,
      },
      {
        title: 'Channapatna Lake Marathon & Eco Walk 2026',
        description: '5K and 10K morning fitness marathon promoting clean lakes and urban greenery around Hassan Channapatna tank area. T-shirts, finisher medals, and breakfast provided for all registered participants.',
        category: catMap['Sports & Tournaments'],
        ward: wardMap[22],
        organizer: organizer._id,
        date: new Date('2026-11-08T06:00:00'),
        endDate: new Date('2026-11-08T10:00:00'),
        time: '6:00 AM',
        endTime: '10:00 AM',
        venue: 'Channapatna Lakefront Promenade',
        address: 'Channapatna Road, Ward 22, Hassan',
        location: { type: 'Point', coordinates: [76.1038, 12.9912] },
        poster: 'https://images.unsplash.com/photo-1452626038306-9aae5e071dd3?w=800&auto=format&fit=crop&q=80',
        ticketType: 'paid',
        ticketPrice: 150,
        capacity: 1500,
        rsvpCount: 380,
        status: 'approved',
        tags: ['Marathon', 'Fitness', 'Lake Walk', 'Eco Drive'],
        isFeatured: false,
      },
    ];

    const createdEvents = await Event.create(eventDocs);
    console.log(`✅ Seeded ${createdEvents.length} realistic Hassan events`);

    // Update counts on categories and wards
    for (const cat of categories) {
      const count = await Event.countDocuments({ category: cat._id });
      cat.eventCount = count;
      await cat.save();
    }

    for (const ward of wards) {
      const count = await Event.countDocuments({ ward: ward._id });
      ward.eventCount = count;
      await ward.save();
    }
    console.log('✅ Updated category & ward event counters');

    // Link featured festival related events
    festivals[0].relatedEvents = [createdEvents[0]._id, createdEvents[2]._id];
    await festivals[0].save();

    // 6. Seed a few RSVPs for demo user
    await RSVP.create([
      { user: users[2]._id, event: createdEvents[0]._id, status: 'going' },
      { user: users[2]._id, event: createdEvents[1]._id, status: 'interested' },
      { user: users[2]._id, event: createdEvents[2]._id, status: 'going' },
    ]);
    console.log('✅ Seeded demo RSVPs');

    // 7. Seed bookmarked events
    users[2].savedEvents = [createdEvents[0]._id, createdEvents[4]._id];
    await users[2].save();
    console.log('✅ Seeded user bookmarks');

    console.log('\n🎉 ALL DATABASE SEEDS COMPLETED SUCCESSFULLY!');
    return { success: true };
  } catch (err) {
    console.error('❌ Seeding Error:', err);
    throw err;
  }
};

if (require.main === module) {
  seedData()
    .then(() => {
      console.log('Seeding script finished.');
      process.exit(0);
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}

module.exports = seedData;
