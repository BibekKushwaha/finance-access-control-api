const ApiError = require('../utils/ApiError');
const config = require('../config');

/**
 * Global error handler middleware.
 * Catches all errors and sends a consistent JSON response.
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let errors = err.errors || null;

  // Knex / PostgreSQL specific errors
  if (err.code === '23505') {
    // Unique constraint violation
    statusCode = 409;
    message = 'A record with this value already exists';
  } else if (err.code === '23503') {
    // Foreign key constraint violation
    statusCode = 400;
    message = 'Referenced record does not exist';
  } else if (err.code === '22P02') {
    // Invalid UUID
    statusCode = 400;
    message = 'Invalid ID format';
  }

  // Hide internal error details in production
  if (statusCode === 500 && config.nodeEnv === 'production') {
    message = 'Internal server error';
  }

  // Log errors in development
  if (config.nodeEnv === 'development' && statusCode === 500) {
    console.error('Error:', err);
  }

  const response = {
    success: false,
    message,
  };

  if (errors) {
    response.errors = errors;
  }

  res.status(statusCode).json(response);
};

module.exports = errorHandler;
