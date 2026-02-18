const asyncHandler = require('../middleware/asyncHandler');
const { db } = require('../../config/firebase');
const { ApiError } = require('../utils/ApiError');
const { ApiResponse } = require('../utils/ApiResponse');

exports.createTask = asyncHandler(async (req, res) => {
    const { title, description, assignedTo, status } = req.body;

    const newTask = {
        title,
        description,
        assignedTo,
        status: status || 'Pending',
        createdBy: req.user.id,
        createdAt: new Date().toISOString()
    };

    const taskRef = await db.collection('tasks').add(newTask);
    res.status(201).json(
        new ApiResponse(201, { id: taskRef.id, ...newTask }, "Task created successfully")
    );
});

exports.getAllTasks = asyncHandler(async (req, res) => {
    const [tasksSnapshot, usersSnapshot] = await Promise.all([
        db.collection('tasks').orderBy('createdAt', 'desc').get(),
        db.collection('users').get()
    ]);

    const usersMap = {};
    usersSnapshot.forEach(doc => {
        usersMap[doc.id] = doc.data().name;
    });

    const tasks = tasksSnapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            assignedToName: usersMap[data.assignedTo] || 'Unassigned',
            assignedByName: usersMap[data.createdBy] || 'Unknown' // Also adding createdBy name for consistency
        };
    });

    // console.log(tasks) 
    res.status(200).json(
        new ApiResponse(200, tasks, "Tasks fetched successfully")
    );
});

exports.getMyTasks = asyncHandler(async (req, res) => {
    const tasksSnapshot = await db.collection('tasks').where('assignedTo', '==', req.user.id).get();

    const tasks = await Promise.all(tasksSnapshot.docs.map(async (doc) => {
        const taskData = doc.data();
        let assignedByName = 'Admin'; // Default fallback

        if (taskData.createdBy) {
            try {
                const userDoc = await db.collection('users').doc(taskData.createdBy).get();
                if (userDoc.exists) {
                    assignedByName = userDoc.data().name;
                }
            } catch (error) {
                console.error(`Error fetching creator for task ${doc.id}:`, error);
            }
        }

        return {
            id: doc.id,
            ...taskData,
            assignedByName
        };
    }));

    tasks.sort((a, b) => (new Date(b.createdAt) - new Date(a.createdAt)));

    res.status(200).json(
        new ApiResponse(200, tasks, "User tasks fetched successfully")
    );
});

exports.updateTaskStatus = asyncHandler(async (req, res) => {
    const { status } = req.body;
    const taskRef = db.collection('tasks').doc(req.params.id);
    const task = await taskRef.get();

    if (!task.exists) {
        throw new ApiError(404, 'Task not found');
    }

    if (req.user.role !== 'admin' && task.data().assignedTo !== req.user.id) {
        throw new ApiError(403, 'Unauthorized');
    }

    await taskRef.update({ status });
    res.status(200).json(
        new ApiResponse(200, { message: 'Status updated' }, "Task status updated successfully")
    );
});

exports.updateTask = asyncHandler(async (req, res) => {
    const taskRef = db.collection('tasks').doc(req.params.id);
    await taskRef.update(req.body);
    res.status(200).json(
        new ApiResponse(200, { message: 'Task updated' }, "Task updated successfully")
    );
});

exports.deleteTask = asyncHandler(async (req, res) => {
    await db.collection('tasks').doc(req.params.id).delete();
    res.status(200).json(
        new ApiResponse(200, { message: 'Task deleted' }, "Task deleted successfully")
    );
});
