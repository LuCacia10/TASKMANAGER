import express from 'express';
import { getNotifications, markNotificationRead } from '../controllers/notification.controller';
import { protect } from '../middleware/auth.middleware';

const router = express.Router();

router.route('/')
    .get(protect, getNotifications);

router.route('/:id/read')
    .put(protect, markNotificationRead);

export default router;
