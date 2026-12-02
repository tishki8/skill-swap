// Runs before every test file. These variables are set first, and dotenv never
// overrides variables that already exist, so the tests cannot touch the
// development database.
process.env.JWT_SECRET = 'test-only-secret';
process.env.JWT_EXPIRES_IN = '1h';
process.env.MONGO_URI = process.env.MONGO_URI_TEST || 'mongodb://127.0.0.1:27017/skillswap_test';
