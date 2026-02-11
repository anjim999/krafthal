const express = require('express');
const router = express.Router();
const userController = require('../interface/user.controller');

// user routes
router.post('/', userController.createUser);
router.post('/login', userController.login);
router.get('/:id', userController.getUserById);

module.exports = router;
