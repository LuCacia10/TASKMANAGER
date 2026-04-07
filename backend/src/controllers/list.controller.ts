import { Request, Response } from 'express';
import List from '../models/List';
import Board from '../models/Board';

export const getListsByBoard = async (req: Request, res: Response): Promise<void> => {
    try {
        const boardId = req.params.boardId as string;
        const lists = await List.find({ boardId }).sort({ orderIndex: 1 }).lean();
        res.json(lists);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const createList = async (req: Request, res: Response): Promise<void> => {
    try {
        const { title } = req.body;
        const boardId = req.params.boardId as string;

        // Verify board exists
        const board = await Board.findById(boardId);
        if (!board) {
            res.status(404).json({ message: 'Board not found' });
            return;
        }

        const count = await List.countDocuments({ boardId });

        const list = await List.create({
            title,
            boardId,
            orderIndex: count,
        });

        res.status(201).json(list);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const updateListOrder = async (req: Request, res: Response): Promise<void> => {
    try {
        const { lists } = req.body;

        for (let item of lists) {
            await List.findByIdAndUpdate(item._id, { orderIndex: item.orderIndex });
        }

        res.json({ message: 'Lists order updated' });
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteList = async (req: Request, res: Response): Promise<void> => {
    try {
        const list = await List.findById(req.params.id);
        if (list) {
            await list.deleteOne();
            res.json({ message: 'List removed' });
        } else {
            res.status(404).json({ message: 'List not found' });
        }
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
