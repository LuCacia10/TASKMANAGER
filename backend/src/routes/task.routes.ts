import express from 'express';
import { getTasksByList, createTask, updateTask, deleteTask, getTaskHistory } from '../controllers/task.controller';
import { protect } from '../middleware/auth.middleware';

const router = express.Router();

router.route('/list/:listId')
    .get(protect, getTasksByList)
    .post(protect, createTask);

router.route('/:id')
    .put(protect, updateTask)
    .delete(protect, deleteTask);

router.route('/:taskId/history')
    .get(protect, getTaskHistory);

export default router;
