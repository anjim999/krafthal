const jwt = require('jsonwebtoken');
const { errorResponse } = require('../utils/response.util');
const User = require('../modules/user/model/user.model');

// checks if user is logged in and attaches user to req
const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return errorResponse(res, 'Authentication required', 401);
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_secret_key');
    const user = await User.findByPk(decoded.id);

    if (!user) {
      throw new Error();
    }

    req.user = user;
    req.token = token;
    next();
  } catch (error) {
    errorResponse(res, 'Please authenticate', 401);
  }
};

module.exports = auth;
