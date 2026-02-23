const Procurement = require("../models/procurementModel");
const AppError = require("../utils/AppError");

// Create a new procurement
const createProcurement = async (req, res, next) => {
  try {
    const {
      sourceType,
      dealerName,
      contact,
      produceName,
      produceType,
      tonnage,
      costPrice,
      sellingPrice,
      branch,
      date,
    } = req.body;

    const procurement = new Procurement({
      sourceType,
      dealerName,
      contact,
      produceName,
      produceType,
      tonnage,
      costPrice,
      sellingPrice,
      branch,
      date,
    });

    await procurement.save();

    res.status(201).json({ status: "success", data: procurement });
  } catch (err) {
    // Handle validation errors
    if (err.name === "ValidationError") {
      return next(new AppError(err.message, 400));
    }
    // Fallback
    next(new AppError(err.message || "Error creating procurement", 500));
  }
};

// Get all procurements or filter by branch/produceName
const getProcurement = async (req, res, next) => {
  try {
    const { produceName, branch } = req.query;

    const filter = {};
    if (produceName)
      filter.produceName = { $regex: `^${produceName.trim()}$`, $options: "i" };
    if (branch) filter.branch = { $regex: `^${branch.trim()}$`, $options: "i" };

    const procurements = await Procurement.find(filter);

    if ((branch || produceName) && procurements.length === 0) {
      return next(
        new AppError("No procurements found for the given criteria", 404),
      );
    }

    res.status(200).json({
      status: "success",
      results: procurements.length,
      data: procurements,
    });
  } catch (err) {
    next(new AppError(err.message || "Error fetching procurements", 500));
  }
};

// Get procurement by ID
const getProcurementById = async (req, res, next) => {
  try {
    const procurement = await Procurement.findById(req.params.id);

    if (!procurement) {
      return next(new AppError("Procurement not found", 404));
    }

    res.status(200).json({
      status: "success",
      data: procurement,
    });
  } catch (err) {
    if (err.name === "CastError") {
      return next(new AppError("Invalid procurement ID", 400));
    }
    next(new AppError(err.message || "Error fetching procurement", 500));
  }
};

// Update procurement by ID
const updateProcurement = async (req, res, next) => {
  try {
    const allowedFields = [
      "sourceType",
      "dealerName",
      "contact",
      "produceName",
      "produceType",
      "tonnage",
      "costPrice",
      "sellingPrice",
      "branch",
      "date",
    ];

    const procurement = await Procurement.findById(req.params.id);

    if (!procurement) {
      return next(new AppError("Procurement not found", 404));
    }

    if (Object.keys(req.body).length === 0) {
      return next(new AppError("No fields provided for update", 400));
    }

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        procurement[field] = req.body[field];
      }
    });

    await procurement.save();

    res.status(200).json({ status: "success", data: procurement });
  } catch (err) {
    // Handle validation errors
    if (err.name === "ValidationError") {
      return next(new AppError(err.message, 400));
    }
    next(new AppError(err.message || "Error updating procurement", 500));
  }
};

// Delete procurement by ID
const deleteProcurement = async (req, res, next) => {
  try {
    const procurement = await Procurement.findByIdAndDelete(req.params.id);

    if (!procurement) {
      return next(new AppError("Procurement not found", 404));
    }

    res
      .status(200)
      .json({ status: "success", message: "Procurement deleted successfully" });
  } catch (err) {
    next(new AppError(err.message || "Error deleting procurement", 500));
  }
};

module.exports = {
  createProcurement,
  getProcurement,
  getProcurementById,
  updateProcurement,
  deleteProcurement,
};
