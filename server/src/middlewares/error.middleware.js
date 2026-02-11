const { errorResponse } = require('../utils/response.util');

// global error handler - catches all errors from routes
const errorHandler = (err, req, res, next) => {
  console.error(err.stack);

  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';

  // handle sequelize validation errors
  if (err.name === 'SequelizeValidationError') {
    statusCode = 400;
    message = err.errors.map(e => e.message).join(', ');
  }

  // handle duplicate entries
  if (err.name === 'SequelizeUniqueConstraintError') {
    statusCode = 400;
    message = 'Duplicate entry found';
  }

  errorResponse(res, message, statusCode);
};

module.exports = errorHandler;
