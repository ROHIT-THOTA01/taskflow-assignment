const Task = require("../models/Task");

// GET /api/v1/tasks — user sees own tasks; admin sees all
const getTasks = async (req, res, next) => {
  try {
    const { status, priority, page = 1, limit = 10, sort = "-createdAt" } = req.query;

    const filter = req.user.role === "admin" ? {} : { owner: req.user._id };
    if (status) filter.status = status;
    if (priority) filter.priority = priority;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [tasks, total] = await Promise.all([
      Task.find(filter)
        .populate("owner", "name email")
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit)),
      Task.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: {
        tasks,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit)),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/v1/tasks/:id
const getTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id).populate("owner", "name email");

    if (!task) {
      return res.status(404).json({ success: false, message: "Task not found." });
    }

    // Users can only see their own tasks
    if (req.user.role !== "admin" && task.owner._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Access denied." });
    }

    res.status(200).json({ success: true, data: { task } });
  } catch (error) {
    next(error);
  }
};

// POST /api/v1/tasks
const createTask = async (req, res, next) => {
  try {
    const { title, description, status, priority, tags, dueDate } = req.body;

    const task = await Task.create({
      title,
      description,
      status,
      priority,
      tags,
      dueDate,
      owner: req.user._id,
    });

    await task.populate("owner", "name email");

    res.status(201).json({
      success: true,
      message: "Task created.",
      data: { task },
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/v1/tasks/:id
const updateTask = async (req, res, next) => {
  try {
    let task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ success: false, message: "Task not found." });
    }

    if (req.user.role !== "admin" && task.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Access denied." });
    }

    const { title, description, status, priority, tags, dueDate } = req.body;
    task = await Task.findByIdAndUpdate(
      req.params.id,
      { title, description, status, priority, tags, dueDate },
      { new: true, runValidators: true }
    ).populate("owner", "name email");

    res.status(200).json({
      success: true,
      message: "Task updated.",
      data: { task },
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/v1/tasks/:id
const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ success: false, message: "Task not found." });
    }

    if (req.user.role !== "admin" && task.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: "Access denied." });
    }

    await task.deleteOne();

    res.status(200).json({ success: true, message: "Task deleted." });
  } catch (error) {
    next(error);
  }
};

module.exports = { getTasks, getTask, createTask, updateTask, deleteTask };
