const User = require("../models/User");
const Task = require("../models/Task");

// GET /api/v1/admin/users
const getAllUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [users, total] = await Promise.all([
      User.find().sort("-createdAt").skip(skip).limit(parseInt(limit)),
      User.countDocuments(),
    ]);

    res.status(200).json({
      success: true,
      data: { users, total, page: parseInt(page) },
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/v1/admin/users/:id/role
const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!["user", "admin"].includes(role)) {
      return res.status(400).json({ success: false, message: "Invalid role." });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    res.status(200).json({ success: true, message: "Role updated.", data: { user } });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/v1/admin/users/:id
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    // Prevent self-deletion
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: "Cannot delete your own account." });
    }

    await Task.deleteMany({ owner: user._id });
    await user.deleteOne();

    res.status(200).json({ success: true, message: "User and their tasks deleted." });
  } catch (error) {
    next(error);
  }
};

// GET /api/v1/admin/stats
const getStats = async (req, res, next) => {
  try {
    const [totalUsers, totalTasks, tasksByStatus] = await Promise.all([
      User.countDocuments(),
      Task.countDocuments(),
      Task.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    ]);

    res.status(200).json({
      success: true,
      data: { totalUsers, totalTasks, tasksByStatus },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllUsers, updateUserRole, deleteUser, getStats };
