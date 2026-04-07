import express from 'express';
import { getListsByBoard, createList, updateListOrder, deleteList } from '../controllers/list.controller';
import { protect } from '../middleware/auth.middleware';

const router = express.Router();

router.route('/board/:boardId')
    .get(protect, getListsByBoard)
    .post(protect, createList);

router.route('/order')
    .put(protect, updateListOrder);

router.route('/:id')
    .delete(protect, deleteList);

export default router;
