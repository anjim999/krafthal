const User = require('../model/user.model');
const userService = require('../service/user.service');
const userRoutes = require('../routes/user.routes');

module.exports = {
  User,
  userService,
  userRoutes,
};
