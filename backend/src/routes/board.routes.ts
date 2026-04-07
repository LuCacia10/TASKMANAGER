import express from 'express';
import { getBoards, getBoardById, createBoard, addMemberToBoard } from '../controllers/board.controller';
import { protect } from '../middleware/auth.middleware';

const router = express.Router();

router.route('/')
    .get(protect, getBoards)
    .post(protect, createBoard);

router.route('/:id')
    .get(protect, getBoardById);

router.route('/:id/members')
    .post(protect, addMemberToBoard);

export default router;
