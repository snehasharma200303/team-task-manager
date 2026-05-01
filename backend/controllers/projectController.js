const Project = require('../models/Project');

// @desc    Get user's projects (created by or member of)
// @route   GET /api/projects
// @access  Private
const getProjects = async (req, res, next) => {
    try {
        const projects = await Project.find({
            $or: [
                { createdBy: req.user._id },
                { members: req.user._id }
            ]
        }).populate('createdBy', 'name email').populate('members', 'name email');

        res.status(200).json(projects);
    } catch (error) {
        next(error);
    }
};

// @desc    Create a new project
// @route   POST /api/projects
// @access  Private
const createProject = async (req, res, next) => {
    try {
        const { name, description, members } = req.body;

        if (!name || !description) {
            res.status(400);
            throw new Error('Please add a project name and description');
        }

        const project = await Project.create({
            name,
            description,
            createdBy: req.user._id,
            members: members || [] // Ensure array
        });

        res.status(201).json(project);
    } catch (error) {
        next(error);
    }
};

module.exports = { getProjects, createProject };
