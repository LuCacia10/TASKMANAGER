import { Request, Response } from 'express';
import Board from '../models/Board';
import User from '../models/User';

export const getBoards = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user.id;
        const boards = await Board.find({
            $or: [{ owner: userId }, { members: userId }]
        }).populate('owner', 'username email').populate('members', 'username email').lean();
        res.json(boards);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const getBoardById = async (req: Request, res: Response): Promise<void> => {
    try {
        const board = await Board.findById(req.params.id)
            .populate('owner', 'username email')
            .populate('members', 'username email')
            .lean();
        if (board) {
            res.json(board);
        } else {
            res.status(404).json({ message: 'Board not found' });
        }
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const createBoard = async (req: Request, res: Response): Promise<void> => {
    try {
        const { title } = req.body;
        const owner = (req as any).user.id;

        const board = await Board.create({
            title,
            owner,
            members: [owner],
        });

        res.status(201).json(board);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const addMemberToBoard = async (req: Request, res: Response): Promise<void> => {
    try {
        const { email } = req.body;
        const board = await Board.findById(req.params.id);

        if (!board) {
            res.status(404).json({ message: 'Board not found' });
            return;
        }

        const userId = (req as any).user.id;
        const isOwner = board.owner.toString() === userId;
        const isMember = board.members.some(id => id.toString() === userId);

        if (!isOwner && !isMember) {
            res.status(403).json({ message: 'Not authorized' });
            return;
        }

        const userToAdd = await User.findOne({ email });
        if (!userToAdd) {
            res.status(404).json({ message: 'User not found' });
            return;
        }

        const alreadyMember = board.members.some(id => id.toString() === userToAdd._id.toString());
        if (!alreadyMember) {
            board.members.push(userToAdd._id);
            await board.save();
        }

        res.json(board);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
