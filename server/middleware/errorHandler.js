// Requests that matched no route.
function notFound(req, res) {
  res.status(404).json({ message: 'Route not found' });
}

// The single place where errors become HTTP responses, so every endpoint fails
// in the same shape: { message }. Express recognises an error handler by its
// four arguments, so `next` must stay even though it is unused.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // Thrown on purpose by our code (HttpError) or by Express's body parser,
  // for example on malformed JSON.
  if (err.status && err.status < 500) {
    return res.status(err.status).json({ message: err.message });
  }
  // Mongoose schema validation is the second line of defence behind
  // express-validator.
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return res.status(400).json({ message: err.message });
  }
  // 11000 = a unique index was violated (a duplicate email).
  if (err.code === 11000) {
    return res.status(409).json({ message: 'That email is already registered' });
  }

  // Anything else is a bug: log it for us, but do not leak details to clients.
  console.error(err);
  return res.status(500).json({ message: 'Something went wrong on the server' });
}

module.exports = { notFound, errorHandler };
