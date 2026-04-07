import express from 'express';
import { searchUsers } from '../controllers/user.controller';
import { protect } from '../middleware/auth.middleware';

const router = express.Router();

router.route('/search')
    .get(protect, searchUsers);

export default router;
