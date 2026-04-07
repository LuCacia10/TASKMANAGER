import { Request, Response } from 'express';
import Task from '../models/Task';
import List from '../models/List';
import History from '../models/History';
import Notification from '../models/Notification';

export const getTasksByList = async (req: Request, res: Response): Promise<void> => {
    try {
        const listId = req.params.listId as string;
        const tasks = await Task.find({ listId })
            .populate('assignees', 'username email')
            .sort({ orderIndex: 1 })
            .lean();
        res.json(tasks);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const createTask = async (req: Request, res: Response): Promise<void> => {
    try {
        const { title, description, assignees, dueDate } = req.body;
        const listId = req.params.listId as string;
        const userId = (req as any).user.id;

        const count = await Task.countDocuments({ listId });

        const task = await Task.create({
            title,
            description,
            listId,
            assignees: assignees || [],
            dueDate,
            orderIndex: count,
        });

        // Add history
        await History.create({
            taskId: task._id,
            userId,
            actionType: 'created',
            details: 'Task created',
        });

        await task.populate('assignees', 'username email');
        res.status(201).json(task);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const updateTask = async (req: Request, res: Response): Promise<void> => {
    try {
        const { title, description, listId, assignees, dueDate, status, orderIndex } = req.body;
        const userId = (req as any).user.id;

        const task = await Task.findById(req.params.id);

        if (!task) {
            res.status(404).json({ message: 'Task not found' });
            return;
        }

        const oldListId = task.listId;

        task.title = title || task.title;
        task.description = description !== undefined ? description : task.description;
        task.listId = listId || task.listId;
        task.assignees = assignees || task.assignees;
        task.dueDate = dueDate || task.dueDate;
        task.status = status || task.status;
        task.orderIndex = orderIndex !== undefined ? orderIndex : task.orderIndex;

        const updatedTask = await task.save();

        let details = 'Task updated';
        if (listId && oldListId.toString() !== listId) {
            details = 'Task moved to a different list';
        }

        await History.create({
            taskId: updatedTask._id,
            userId,
            actionType: 'updated',
            details,
        });

        // Optional: Notify assignees
        if (assignees && assignees.length > 0) {
            for (const assignee of assignees) {
                if (assignee !== userId) {
                    await Notification.create({
                        userId: assignee,
                        type: 'task_updated',
                        message: `Task "${task.title}" was updated.`,
                    });
                }
            }
        }

        await updatedTask.populate('assignees', 'username email');
        res.json(updatedTask);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const deleteTask = async (req: Request, res: Response): Promise<void> => {
    try {
        const task = await Task.findById(req.params.id);
        if (task) {
            await task.deleteOne();
            res.json({ message: 'Task removed' });
        } else {
            res.status(404).json({ message: 'Task not found' });
        }
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const getTaskHistory = async (req: Request, res: Response): Promise<void> => {
    try {
        const history = await History.find({ taskId: req.params.taskId as string })
            .populate('userId', 'username email')
            .sort({ createdAt: -1 })
            .lean();
        res.json(history);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
