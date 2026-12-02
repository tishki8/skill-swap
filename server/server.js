const { port, mongoUri } = require('./config/env');
const connectDB = require('./config/db');
const app = require('./app');

// Connect to the database first so the API never accepts requests it cannot
// serve.
async function start() {
  await connectDB(mongoUri);
  console.log('Connected to MongoDB');
  app.listen(port, (error) => {
    if (error) throw error; // for example: the port is already in use
    console.log(`API listening on http://localhost:${port}`);
  });
}

start().catch((error) => {
  console.error('Failed to start:', error.message);
  process.exit(1);
});
