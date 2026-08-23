const Task = require('../models/Task');

// @route  GET /api/tasks
// @access Private
const getTasks = async (req, res, next) => {
  try {
    const tasks = await Task.find({ user: req.user._id }).sort({ createdAt: -1 });
    return res.status(200).json({ tasks });
  } catch (error) {
    next(error);
  }
};

// @route  GET /api/tasks/:id
// @access Private
const getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    return res.status(200).json({ task });
  } catch (error) {
    next(error);
  }
};

// @route  POST /api/tasks
// @access Private
const createTask = async (req, res, next) => {
  try {
    const { title, description, dueDate } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Title is required' });
    }

    if (title.trim().length > 100) {
      return res.status(400).json({ message: 'Title cannot exceed 100 characters' });
    }

    const task = await Task.create({
      title: title.trim(),
      description: description ? description.trim() : '',
      dueDate: dueDate || null,
      user: req.user._id,
    });

    return res.status(201).json({ message: 'Task created', task });
  } catch (error) {
    next(error);
  }
};

// @route  PUT /api/tasks/:id
// @access Private
// Full update of title/description/dueDate (and optionally isCompleted).
const updateTask = async (req, res, next) => {
  try {
    const { title, description, dueDate, isCompleted } = req.body;

    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (title !== undefined) {
      if (!title.trim()) {
        return res.status(400).json({ message: 'Title cannot be empty' });
      }
      if (title.trim().length > 100) {
        return res.status(400).json({ message: 'Title cannot exceed 100 characters' });
      }
      task.title = title.trim();
    }

    if (description !== undefined) task.description = description.trim();
    if (dueDate !== undefined) task.dueDate = dueDate || null;
    if (isCompleted !== undefined) task.isCompleted = Boolean(isCompleted);

    await task.save();

    return res.status(200).json({ message: 'Task updated', task });
  } catch (error) {
    next(error);
  }
};

// @route  PATCH /api/tasks/:id
// @access Private
// Partial update, primarily used for toggling isCompleted.
const patchTask = async (req, res, next) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, user: req.user._id });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const { isCompleted, title, description, dueDate } = req.body;

    if (isCompleted !== undefined) task.isCompleted = Boolean(isCompleted);
    if (title !== undefined) {
      if (!title.trim()) {
        return res.status(400).json({ message: 'Title cannot be empty' });
      }
      task.title = title.trim();
    }
    if (description !== undefined) task.description = description.trim();
    if (dueDate !== undefined) task.dueDate = dueDate || null;

    await task.save();

    return res.status(200).json({ message: 'Task updated', task });
  } catch (error) {
    next(error);
  }
};

// @route  DELETE /api/tasks/:id
// @access Private
const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    return res.status(200).json({ message: 'Task deleted', task });
  } catch (error) {
    next(error);
  }
};

module.exports = { getTasks, getTaskById, createTask, updateTask, patchTask, deleteTask };
