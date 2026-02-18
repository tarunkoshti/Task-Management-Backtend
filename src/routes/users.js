const express = require('express');
const router = express.Router();
const { authHandler, rbacHandler } = require('../middleware/auth');
const userController = require('../controller/userController');

router.get('/', [authHandler, rbacHandler], userController.getAllUsers);

module.exports = router;

