import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';

import User from './models/User';
import Board from './models/Board';
import List from './models/List';
import Task from './models/Task';
import History from './models/History';
import Notification from './models/Notification';

dotenv.config();

const seedData = async () => {
    try {
        const uri = process.env.MONGO_URI;
        if (!uri) throw new Error('MONGO_URI is undefined in .env');

        await mongoose.connect(uri);
        console.log('MongoDB Connected for Seeding...');

        // 1. Clear Data
        await User.deleteMany();
        await Board.deleteMany();
        await List.deleteMany();
        await Task.deleteMany();
        await History.deleteMany();
        await Notification.deleteMany();
        console.log('Database cleared.');

        // 2. Create Users
        const passwordHash = await bcrypt.hash('password123', 10);
        const usersInfo = [
            { username: 'admin', email: 'admin@example.com' },
            { username: 'jean.dupont', email: 'jean@example.com' },
            { username: 'marie.curie', email: 'marie@example.com' },
            { username: 'lucas.martin', email: 'lucas@example.com' },
            { username: 'sophie.bernard', email: 'sophie@example.com' }
        ];

        const createdUsers = await User.insertMany(usersInfo.map(u => ({ ...u, passwordHash }))) as any[];

        const adminId = createdUsers[0]._id;
        const groupTeam = createdUsers.map(u => u._id);

        console.log('Users created.');

        // 3. Create Boards
        const board1 = await Board.create({
            title: 'Refonte du Site Web E-commerce',
            owner: adminId,
            members: groupTeam
        });

        const board2 = await Board.create({
            title: 'Lancement Campagne Marketing Q3',
            owner: createdUsers[1]._id,
            members: [createdUsers[1]._id, createdUsers[2]._id, adminId]
        });

        console.log('Boards created.');

        // 4. Create Lists for Board 1
        const list1_Todo = await List.create({ title: 'À Faire', boardId: board1._id, orderIndex: 0 });
        const list1_InProgress = await List.create({ title: 'En Cours', boardId: board1._id, orderIndex: 1 });
        const list1_Review = await List.create({ title: 'En Révision', boardId: board1._id, orderIndex: 2 });
        const list1_Done = await List.create({ title: 'Terminé', boardId: board1._id, orderIndex: 3 });

        // Lists for Board 2
        const list2_Ideas = await List.create({ title: 'Idées', boardId: board2._id, orderIndex: 0 });
        const list2_Active = await List.create({ title: 'Actif', boardId: board2._id, orderIndex: 1 });

        console.log('Lists created.');

        // 5. Create Tasks
        const tasksToCreate = [
            {
                title: 'Design de la page d\'accueil',
                description: 'Refonte complète de la page d\'accueil avec le nouveau branding et les couleurs.',
                listId: list1_Todo._id,
                assignees: [createdUsers[2]._id],
                dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // In 7 days
                status: 'Todo',
                orderIndex: 0
            },
            {
                title: 'Intégration du panier d\'achat',
                description: 'Développer le composant de panier en utilisant NgRx pour la gestion de l\'état.',
                listId: list1_InProgress._id,
                assignees: [createdUsers[1]._id, createdUsers[3]._id],
                status: 'InProgress',
                orderIndex: 0
            },
            {
                title: 'Correction bug de connexion',
                description: 'Le bouton de connexion ne fonctionne pas sur mobile.',
                listId: list1_Review._id,
                assignees: [adminId],
                status: 'InProgress',
                orderIndex: 0
            },
            {
                title: 'Mise en place de l\'API de paiement',
                description: 'Intégration Stripe finalisée et validée en staging.',
                listId: list1_Done._id,
                assignees: [createdUsers[4]._id],
                status: 'Done',
                orderIndex: 0
            },
            // Board 2 Tasks
            {
                title: 'Draft Newsletter Septembre',
                description: 'Créer le contenu de la newsletter présentant les nouvelles promotions.',
                listId: list2_Ideas._id,
                assignees: [createdUsers[2]._id],
                status: 'Todo',
                orderIndex: 0
            },
            {
                title: 'Budget publicitaire Facebook',
                description: 'Valider le budget de 5000€ pour la campagne Facebook Ads.',
                listId: list2_Active._id,
                assignees: [createdUsers[1]._id, adminId],
                dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
                status: 'InProgress',
                orderIndex: 0
            }
        ];

        const createdTasks = await Task.insertMany(tasksToCreate) as any[];
        console.log('Tasks created.');

        // 6. Create History
        await History.create({
            taskId: createdTasks[1]._id,
            userId: adminId,
            actionType: 'moved',
            details: 'A déplacé la tâche de "À Faire" vers "En Cours"'
        });

        await History.create({
            taskId: createdTasks[2]._id,
            userId: createdUsers[1]._id,
            actionType: 'updated',
            details: 'A ajouté admin comme assignee'
        });

        await History.create({
            taskId: createdTasks[3]._id,
            userId: createdUsers[4]._id,
            actionType: 'updated_status',
            details: 'A marqué la tâche comme "Terminée"'
        });

        console.log('History logged.');

        // 7. Create Notifications
        await Notification.create({
            userId: adminId,
            type: 'task_assigned',
            message: 'Vous avez été assigné à la tâche: "Correction bug de connexion"'
        });

        await Notification.create({
            userId: createdUsers[1]._id,
            type: 'task_assigned',
            message: 'Lucas Martin a terminé la tâche: "Mise en place de l\'API de paiement"' // Fake context for realism
        });

        console.log('Notifications created.');
        console.log('Seeding Success! Enjoy your complete database.');
        process.exit();

    } catch (error) {
        console.error('Seeding Error:', error);
        process.exit(1);
    }
};

seedData();
