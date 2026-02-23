const Inventory = require("../models/inventoryModel");
const AppError = require("../utils/AppError");

// Create inventory
const createInventory = async (req, res, next) => {
  const { produceName, branch, totalStock, unitPrice } = req.body;

  try {
    const inventory = new Inventory({
      produceName,
      branch,
      totalStock,
      unitPrice,
    });
    await inventory.save();

    res.status(201).json({ status: "success", data: inventory });
  } catch (err) {
    // Handle duplicate key
    if (err.code === 11000) {
      return next(
        new AppError(
          "Inventory for this produce and branch already exists",
          400,
        ),
      );
    }
    // Handle validation errors
    if (err.name === "ValidationError") {
      return next(new AppError(err.message, 400));
    }
    // Fallback for unexpected errors
    next(new AppError(err.message || "Error creating a new inventory", 500));
  }
};

// Get all OR filter by query (?branch=...&produceName=...)
const getInventory = async (req, res, next) => {
  try {
    const { produceName, branch } = req.query;

    const filter = {};
    if (produceName)
      filter.produceName = { $regex: `^${produceName.trim()}$`, $options: "i" };
    if (branch) filter.branch = { $regex: `^${branch.trim()}$`, $options: "i" };

    // If no query params filter stays empty {}
    // Inventory.find({}) returns ALL documents
    const inventories = await Inventory.find(filter);

    if ((produceName || branch) && inventories.length === 0) {
      return next(
        new AppError("No inventory found for the given criteria", 404),
      );
    }
    res.status(200).json({
      status: "success",
      results: inventories.length,
      data: inventories,
    });
  } catch (err) {
    next(new AppError(err.message || "Error fetching inventory", 500));
  }
};

// Get inventory by ID
const getInventoryById = async (req, res, next) => {
  try {
    const inventory = await Inventory.findById(req.params.id);

    if (!inventory) {
      return next(new AppError("Inventory not found", 404));
    }

    res.status(200).json({
      status: "success",
      data: inventory,
    });
  } catch (err) {
    // Handle invalid MongoDB ObjectId
    if (err.name === "CastError") {
      return next(new AppError("Invalid inventory ID", 400));
    }
    next(new AppError(err.message || "Error fetching inventory", 500));
  }
};

// Update inventory by ID
const updateInventory = async (req, res, next) => {
  try {
    const allowedFields = ["produceName", "branch", "totalStock", "unitPrice"];
    const inventory = await Inventory.findById(req.params.id);

    if (!inventory) {
      return next(new AppError("Inventory not found", 404));
    }

    if (Object.keys(req.body).length === 0) {
      return next(new AppError("No fields provided for update", 400));
    }
    // Update fields if provided
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        inventory[field] = req.body[field];
      }
    });
    await inventory.save();

    res.status(200).json({
      status: "success",
      data: inventory,
    });
  } catch (err) {
    // Handle duplicate key (unique index on produceName + branch)
    if (err.code === 11000) {
      return next(
        new AppError(
          "Inventory for this produce and branch already exists",
          400,
        ),
      );
    }

    // Handle validation errors
    if (err.name === "ValidationError") {
      return next(new AppError(err.message, 400));
    }

    // Fallback error
    next(new AppError(err.message || "Error updating inventory", 500));
  }
};

// Delete inventory by ID
const deleteInventory = async (req, res, next) => {
  try {
    const inventory = await Inventory.findByIdAndDelete(req.params.id);

    if (!inventory) {
      return next(new AppError("Inventory not found", 404));
    }

    res
      .status(200)
      .json({ status: "success", message: "Inventory deleted successfully" });
  } catch (err) {
    next(new AppError(err.message || "Error deleting inventory", 500));
  }
};

module.exports = {
  createInventory,
  getInventory,
  getInventoryById,
  updateInventory,
  deleteInventory,
};
