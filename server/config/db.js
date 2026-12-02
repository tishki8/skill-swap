const mongoose = require('mongoose');

// Mongoose keeps one shared connection pool, so we connect once at startup
// and every model uses it.
function connectDB(uri) {
  return mongoose.connect(uri);
}

module.exports = connectDB;
