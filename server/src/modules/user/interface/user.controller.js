const userService = require('../service/user.service');
const { validateCreateUser, validateLoginUser } = require('../dto/user.dto');
const { successResponse, errorResponse } = require('../../../utils/response.util');
const jwt = require('jsonwebtoken');
const logger = require('../../../utils/logger.util');

class UserController {
  // POST /users - register a new user
  async createUser(req, res, next) {
    try {
      const validation = validateCreateUser(req.body);
      if (!validation.isValid) {
        return errorResponse(res, validation.errors.join(', '), 400);
      }

      const user = await userService.createUser(req.body);
      const userJson = user.toJSON();
      delete userJson.password;

      successResponse(res, 'User created successfully', userJson, 201);
    } catch (error) {
      next(error);
    }
  }

  // POST /users/login
  async login(req, res, next) {
    try {
      logger.info(`[UserCtrl] Login attempt started for: ${req.body?.email}`);
      
      const validation = validateLoginUser(req.body);
      if (!validation.isValid) {
        logger.warn(`[UserCtrl] Invalid login payload`);
        return errorResponse(res, validation.errors.join(', '), 400);
      }

      const { email, password } = req.body;
      
      logger.info(`[UserCtrl] Querying DB for user: ${email}`);
      const user = await userService.getUserByEmail(email);
      logger.info(`[UserCtrl] DB Query result: ${user ? 'Found' : 'Not Found'}`);

      if (!user || !(await user.comparePassword(password))) {
        logger.warn(`[UserCtrl] Invalid credentials for: ${email}`);
        return errorResponse(res, 'Invalid credentials', 401);
      }

      const token = jwt.sign(
        { id: user.id, email: user.email },
        process.env.JWT_SECRET || 'your_secret_key',
        { expiresIn: '7d' }
      );
      
      logger.info(`[UserCtrl] Login successful for: ${email}`);

      successResponse(res, 'Login successful', {
        token,
        user: { id: user.id, name: user.name, email: user.email }
      });
    } catch (error) {
      logger.error(`[UserCtrl] Login error: ${error.message}`, error);
      next(error);
    }
  }

  // GET /users/:id
  async getUserById(req, res, next) {
    try {
      const user = await userService.getUserById(req.params.id);
      if (!user) {
        return errorResponse(res, 'User not found', 404);
      }
      successResponse(res, 'User retrieved successfully', user);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new UserController();
