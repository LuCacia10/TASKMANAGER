import { Request, Response } from 'express';
import User from '../models/User';

export const searchUsers = async (req: Request, res: Response): Promise<void> => {
    try {
        const query = req.query.q as string;
        if (!query) {
            res.json([]);
            return;
        }

        const users = await User.find({
            $or: [
                { username: { $regex: query, $options: 'i' } },
                { email: { $regex: query, $options: 'i' } }
            ]
        }).select('username email _id').limit(10).lean();

        res.json(users);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
