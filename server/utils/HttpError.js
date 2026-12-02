// An error that carries the HTTP status it should produce. Controllers and
// middleware just throw it, and the central error handler sends the response.
class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

module.exports = HttpError;
