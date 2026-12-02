// Fills the database with demo data so search, matching and messaging have
// something to show on first run.   Usage: npm run seed
// WARNING: it first empties the users, listings, conversations and messages
// collections of the database in MONGO_URI.
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const { mongoUri } = require('./config/env');
const connectDB = require('./config/db');
const User = require('./models/User');
const Listing = require('./models/Listing');
const Conversation = require('./models/Conversation');
const Message = require('./models/Message');

// Demo-only passwords for local data.
const ADMIN_PASSWORD = 'Admin@12345';
const USER_PASSWORD = 'Password@123';

// key = short name used below to link listings and conversations to users.
const users = [
  { key: 'admin', name: 'Admin', email: 'admin@skillswap.test', role: 'admin', location: 'Pune',
    bio: 'Keeps the platform tidy.' },
  { key: 'aisha', name: 'Aisha Khan', email: 'aisha@skillswap.test', location: 'Pune',
    bio: 'Frontend developer who wants to play music.',
    skillsOffered: ['react', 'javascript'], skillsWanted: ['guitar', 'spanish'] },
  { key: 'diego', name: 'Diego Fernandez', email: 'diego@skillswap.test', location: 'Mumbai',
    bio: 'Native Spanish speaker learning web development.',
    skillsOffered: ['spanish', 'salsa'], skillsWanted: ['react', 'excel'] },
  { key: 'meera', name: 'Meera Iyer', email: 'meera@skillswap.test', location: 'Bengaluru',
    bio: 'Guitarist for ten years.',
    skillsOffered: ['guitar', 'singing'], skillsWanted: ['javascript', 'photography'] },
  { key: 'rohan', name: 'Rohan Mehta', email: 'rohan@skillswap.test', location: 'Pune',
    bio: 'Home cook and weekend musician.',
    skillsOffered: ['cooking', 'guitar'], skillsWanted: ['yoga'] },
  { key: 'sara', name: 'Sara Thomas', email: 'sara@skillswap.test', location: 'Kochi',
    bio: 'Certified yoga instructor.',
    skillsOffered: ['yoga'], skillsWanted: ['cooking', 'french'] },
  { key: 'lucas', name: 'Lucas Martin', email: 'lucas@skillswap.test', location: 'Delhi',
    bio: 'French tutor who loves cameras.',
    skillsOffered: ['french', 'photography'], skillsWanted: ['yoga', 'singing'] },
  { key: 'nina', name: 'Nina Das', email: 'nina@skillswap.test', location: 'Kolkata',
    bio: 'Analyst who lives in spreadsheets.',
    skillsOffered: ['excel', 'public speaking'], skillsWanted: ['salsa', 'react'] },
  { key: 'arjun', name: 'Arjun Nair', email: 'arjun@skillswap.test', location: 'Hyderabad',
    bio: 'Backend developer.',
    skillsOffered: ['node.js', 'mongodb'], skillsWanted: ['public speaking', 'guitar'] },
  { key: 'zoya', name: 'Zoya Sheikh', email: 'zoya@skillswap.test', location: 'Jaipur',
    bio: 'Illustrator curious about code.',
    skillsOffered: ['sketching'], skillsWanted: ['javascript', 'node.js'] },
];

// [owner, type, skill, category, level, title, description]
const listings = [
  ['aisha', 'teach', 'React', 'technology', 'intermediate', 'Build your first React app', 'Components, hooks and routing through a small project.'],
  ['aisha', 'learn', 'Guitar', 'music', 'beginner', 'Looking for a beginner guitar buddy', 'I want to play simple songs.'],
  ['aisha', 'teach', 'JavaScript', 'technology', 'beginner', 'JavaScript basics for beginners', 'Variables, functions, arrays and promises.'],
  ['diego', 'teach', 'Spanish', 'languages', 'beginner', 'Conversational Spanish', 'Weekly speaking practice with a native speaker.'],
  ['diego', 'teach', 'Salsa', 'arts', 'beginner', 'Salsa dancing for two left feet', 'Basic steps and rhythm.'],
  ['diego', 'learn', 'React', 'technology', 'beginner', 'Want to learn React', 'I know some HTML and CSS.'],
  ['meera', 'teach', 'Guitar', 'music', 'intermediate', 'Acoustic guitar lessons', 'Chords, strumming patterns and fingerstyle.'],
  ['meera', 'teach', 'Singing', 'music', 'beginner', 'Vocal warmups and breathing', 'Find your range and sing comfortably.'],
  ['rohan', 'teach', 'Cooking', 'cooking', 'beginner', 'Home cooking in 30 minutes', 'Simple Indian meals for busy people.'],
  ['rohan', 'learn', 'Yoga', 'fitness', 'beginner', 'Need help starting yoga', 'Stiff back from desk work.'],
  ['sara', 'teach', 'Yoga', 'fitness', 'intermediate', 'Morning yoga flow', 'A calm routine for strength and flexibility.'],
  ['sara', 'learn', 'French', 'languages', 'beginner', 'French for travel', 'Preparing for a trip.'],
  ['lucas', 'teach', 'French', 'languages', 'advanced', 'Advanced French conversation', 'Debate, idioms and pronunciation.'],
  ['lucas', 'teach', 'Photography', 'arts', 'intermediate', 'Street photography walk', 'Composition and light with any camera.'],
  ['nina', 'teach', 'Excel', 'business', 'intermediate', 'Excel for data analysis', 'Pivot tables, lookups and charts.'],
  ['nina', 'teach', 'Public Speaking', 'business', 'beginner', 'Speak without stage fright', 'Structure a short talk and practise it.'],
  ['arjun', 'teach', 'Node.js', 'technology', 'intermediate', 'REST APIs with Node.js', 'Express routing, middleware and error handling.'],
  ['arjun', 'teach', 'MongoDB', 'technology', 'advanced', 'MongoDB schema design and indexing', 'Model your data and make queries fast.'],
  ['zoya', 'teach', 'Sketching', 'arts', 'beginner', 'Pencil sketching fundamentals', 'Shapes, shading and perspective.'],
  ['zoya', 'learn', 'JavaScript', 'technology', 'beginner', 'Learning JavaScript from zero', 'I would love to animate my drawings.'],
];

// Each message is [sender, text].
const conversations = [
  { between: ['aisha', 'diego'], messages: [
    ['diego', 'Hi Aisha! I saw your React listing. Would you swap it for Spanish lessons?'],
    ['aisha', 'That sounds perfect. Are weekends good for you?'],
    ['diego', 'Saturday morning works great.'],
  ] },
  { between: ['sara', 'lucas'], messages: [
    ['sara', 'Bonjour! Yoga in exchange for French?'],
    ['lucas', 'Oui, I would love that.'],
  ] },
  { between: ['aisha', 'meera'], messages: [
    ['aisha', 'Hi Meera, could you teach me a few guitar chords?'],
  ] },
];

async function seed() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Refusing to wipe a production database');
  }
  await connectDB(mongoUri);

  const models = [User, Listing, Conversation, Message];
  await Promise.all(models.map((m) => m.deleteMany({})));
  // Make sure every index exists before the app is used (text search needs it).
  await Promise.all(models.map((m) => m.syncIndexes()));

  const adminHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
  const userHash = await bcrypt.hash(USER_PASSWORD, 10);

  const ids = {};
  for (const { key, ...data } of users) {
    const user = await User.create({
      ...data,
      passwordHash: data.role === 'admin' ? adminHash : userHash,
    });
    ids[key] = user._id;
  }

  await Listing.create(
    listings.map(([owner, type, skill, category, level, title, description]) => ({
      owner: ids[owner], type, skill, category, level, title, description,
    }))
  );

  for (const { between, messages } of conversations) {
    const conversation = await Conversation.create({ participants: between.map((k) => ids[k]) });
    let last;
    // One at a time, so createdAt keeps the messages in order.
    for (const [sender, text] of messages) {
      last = await Message.create({ conversation: conversation._id, sender: ids[sender], text });
    }
    conversation.lastMessageAt = last.createdAt;
    await conversation.save();
  }

  console.log(`Seeded ${users.length} users, ${listings.length} listings, ${conversations.length} conversations.`);
}

seed()
  .catch((error) => {
    console.error('Seeding failed:', error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
