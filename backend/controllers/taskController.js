const Task = require('../models/Task');
const Project = require('../models/Project');

// @desc    Get tasks
// @route   GET /api/tasks
// @access  Private
const getTasks = async (req, res, next) => {
    try {
        const { projectId, status } = req.query;

        // Flexible query builder supporting frontend filters
        const query = {};
        if (projectId) query.projectId = projectId;
        if (status) query.status = status;

        const tasks = await Task.find(query)
            .populate('assignedTo', 'name email')
            .populate('projectId', 'name')
            .sort({ createdAt: -1 });

        res.status(200).json(tasks);
    } catch (error) {
        next(error);
    }
};

// @desc    Create a task
// @route   POST /api/tasks
// @access  Private
const createTask = async (req, res, next) => {
    try {
        const { title, description, status, priority, deadline, projectId, assignedTo } = req.body;

        if (!title || !projectId) {
            res.status(400);
            throw new Error('Task title and target Project ID are required');
        }

        // Verify project exists
        const project = await Project.findById(projectId);
        if (!project) {
            res.status(404);
            throw new Error('Associated project not found in database');
        }

        const task = await Task.create({
            title,
            description,
            status,
            priority,
            deadline,
            projectId,
            assignedTo: assignedTo || null
        });

        res.status(201).json(task);
    } catch (error) {
        next(error);
    }
};

// @desc    Update task status/details
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = async (req, res, next) => {
    try {
        const task = await Task.findById(req.params.id);

        if (!task) {
            res.status(404);
            throw new Error('Task not found');
        }

        // --- CRITICAL RBAC LOGIC ---
        // Verify User Authority before modification
        if (req.user && req.user.role !== 'Admin') {
            if (!task.assignedTo || task.assignedTo.toString() !== req.user._id.toString()) {
                res.status(403);
                throw new Error('ACCESS DENIED: Standard members can only update tasks explicitly assigned to them.');
            }
            // Secure restriction: Standard members are strictly authorized ONLY to update "status" and "deadline".
            const allowedUpdates = {};
            if (req.body.status !== undefined) allowedUpdates.status = req.body.status;
            if (req.body.deadline !== undefined) allowedUpdates.deadline = req.body.deadline;

            req.body = allowedUpdates;
        }

        const updatedTask = await Task.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        ).populate('assignedTo', 'name email').populate('projectId', 'name');

        res.status(200).json(updatedTask);
    } catch (error) {
        next(error);
    }
};

module.exports = { getTasks, createTask, updateTask };
