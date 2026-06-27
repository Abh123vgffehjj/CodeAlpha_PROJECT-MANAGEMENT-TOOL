const express = require('express');
const router = express.Router();
const {
  createTask,
  getTasksByProject,
  getTask,
  updateTask,
  deleteTask,
  getDashboardStats,
} = require('../controllers/taskController');
const { protect } = require('../middlewares/auth');

router.use(protect);

router.get('/stats', getDashboardStats);
router.route('/').post(createTask);
router.get('/project/:projectId', getTasksByProject);
router.route('/:id').get(getTask).put(updateTask).delete(deleteTask);

module.exports = router;
