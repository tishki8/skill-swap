// Builds the Express app but does not start it. Keeping this separate from
// server.js lets the tests hand `app` to Supertest without opening a port.
const express = require('express');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(express.json({ limit: '100kb' }));
// If a request has no JSON body, req.body is undefined in Express 5. Default it
// to an empty object so validators report "field required" cleanly.
app.use((req, res, next) => {
  req.body = req.body || {};
  next();
});

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/listings', require('./routes/listingRoutes'));
app.use('/api/conversations', require('./routes/conversationRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));

// Order matters: these run only if nothing above handled the request.
app.use(notFound);
app.use(errorHandler);

module.exports = app;
