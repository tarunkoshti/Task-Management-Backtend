const express = require('express');
const router = express.Router();
const { authHandler, rbacHandler } = require('../middleware/auth');
const taskController = require('../controller/taskController');

router.post('/', [authHandler, rbacHandler], taskController.createTask);
router.get('/all', [authHandler, rbacHandler], taskController.getAllTasks);
router.get('/my-tasks', authHandler, taskController.getMyTasks);
router.patch('/:id/status', authHandler, taskController.updateTaskStatus);
router.put('/:id', [authHandler, rbacHandler], taskController.updateTask);
router.delete('/:id', [authHandler, rbacHandler], taskController.deleteTask);

module.exports = router;
