const { validationResult } = require('express-validator');
const Task = require('../models/Task');
const { asyncHandler } = require('../middleware/errorHandler');

// @route GET /api/tasks
// Supports: ?status=&priority=&search=&sortBy=&order=&page=&limit=
const getTasks = asyncHandler(async (req, res) => {
  const { status, priority, search, sortBy, order, page = 1, limit = 8 } = req.query;

  const query = { user: req.user._id };

  if (status) query.status = status;
  if (priority) query.priority = priority;
  if (search) query.title = { $regex: search, $options: 'i' };

  const sortableFields = ['dueDate', 'priority', 'createdAt', 'title'];
  const sortField = sortableFields.includes(sortBy) ? sortBy : 'createdAt';
  const sortOrder = order === 'asc' ? 1 : -1;

  const pageNum = Math.max(parseInt(page, 10) || 1, 1);
  const limitNum = Math.min(Math.max(parseInt(limit, 10) || 8, 1), 100);
  const skip = (pageNum - 1) * limitNum;

  const [tasks, total] = await Promise.all([
    Task.find(query)
      .sort({ [sortField]: sortOrder })
      .skip(skip)
      .limit(limitNum),
    Task.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    count: tasks.length,
    total,
    page: pageNum,
    totalPages: Math.ceil(total / limitNum) || 1,
    tasks,
  });
});

// @route GET /api/tasks/:id
const getTask = asyncHandler(async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
  if (!task) {
    return res.status(404).json({ success: false, message: 'Task not found' });
  }
  res.status(200).json({ success: true, task });
});

// @route POST /api/tasks
const createTask = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, message: errors.array()[0].msg, errors: errors.array() });
  }

  const { title, description, status, priority, dueDate } = req.body;

  const task = await Task.create({
    user: req.user._id,
    title,
    description,
    status,
    priority,
    dueDate,
  });

  res.status(201).json({ success: true, task });
});

// @route PUT /api/tasks/:id
const updateTask = asyncHandler(async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, message: errors.array()[0].msg, errors: errors.array() });
  }

  let task = await Task.findOne({ _id: req.params.id, user: req.user._id });
  if (!task) {
    return res.status(404).json({ success: false, message: 'Task not found' });
  }

  const allowedFields = ['title', 'description', 'status', 'priority', 'dueDate'];
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) task[field] = req.body[field];
  });

  await task.save();
  res.status(200).json({ success: true, task });
});

// @route PATCH /api/tasks/:id/complete
const markComplete = asyncHandler(async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
  if (!task) {
    return res.status(404).json({ success: false, message: 'Task not found' });
  }
  task.status = 'Done';
  await task.save();
  res.status(200).json({ success: true, task });
});

// @route DELETE /api/tasks/:id
const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!task) {
    return res.status(404).json({ success: false, message: 'Task not found' });
  }
  res.status(200).json({ success: true, message: 'Task deleted', id: req.params.id });
});

// @route GET /api/tasks/analytics/summary
const getAnalytics = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const results = await Task.aggregate([
    { $match: { user: userId } },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
      },
    },
  ]);

  const counts = { Todo: 0, 'In Progress': 0, Done: 0 };
  results.forEach((r) => {
    counts[r._id] = r.count;
  });

  const total = counts.Todo + counts['In Progress'] + counts.Done;
  const completed = counts.Done;
  const pending = total - completed;
  const completionPercentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  res.status(200).json({
    success: true,
    analytics: {
      total,
      completed,
      pending,
      completionPercentage,
      byStatus: counts,
    },
  });
});

module.exports = {
  getTasks,
  getTask,
  createTask,
  updateTask,
  markComplete,
  deleteTask,
  getAnalytics,
};
