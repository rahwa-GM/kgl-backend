const Sale = require("../models/saleModel");
const AppError = require("../utils/AppError");

/**
 * Create a new sale (CashSale or CreditSale)
 */
const createSale = async (req, res, next) => {
  try {
    const { saleType, ...saleData } = req.body;

    // Default = base model.
    let saleModel = Sale;
    if (saleType === "Cash") {
      saleModel = Sale.discriminators?.CashSale || Sale;
    } else if (saleType === "Credit") {
      saleModel = Sale.discriminators?.CreditSale || Sale;
    }

    const sale = new saleModel(saleData);
    await sale.save();

    res.status(201).json({ status: "success", data: sale });
  } catch (err) {
    if (err.name === "ValidationError") {
      return next(new AppError(err.message, 400));
    }
    next(new AppError(err.message || "Error creating sale", 500));
  }
};

/** * Get all sales (optionally filter by branch, produceName, saleType) */
const getSales = async (req, res, next) => {
  try {
    const { branch, produceName, saleType } = req.query;

    const filter = {};
    if (branch) filter.branch = { $regex: `^${branch.trim()}$`, $options: "i" };
    if (produceName)
      filter.produceName = { $regex: `^${produceName.trim()}$`, $options: "i" };
    if (saleType) filter.saleType = saleType;

    const sales = await Sale.find(filter);

    if ((branch || produceName || saleType) && sales.length === 0) {
      return next(new AppError("No sales found for the given criteria", 404));
    }

    res.status(200).json({
      status: "success",
      results: sales.length,
      data: sales,
    });
  } catch (err) {
    next(new AppError(err.message || "Error fetching sales", 500));
  }
};

/** * Get sale by ID */
const getSaleById = async (req, res, next) => {
  try {
    // Prevents unnecessary DB queries for invalid IDs
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return next(new AppError("Invalid sale ID", 400));
    }

    const sale = await Sale.findById(req.params.id);

    if (!sale) {
      return next(new AppError("Sale not found", 404));
    }

    res.status(200).json({ status: "success", data: sale });
  } catch (err) {
    next(new AppError(err.message || "Error fetching sale", 500));
  }
};

/** * Update sale by ID (only mutable fields like buyerName, availableStock) */
const updateSale = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return next(new AppError("Invalid sale ID", 400));
    }

    const allowedFields = ["buyerName", "availableStock"]; // only mutable
    const sale = await Sale.findById(req.params.id);

    if (!sale) return next(new AppError("Sale not found", 404));
    if (Object.keys(req.body).length === 0)
      return next(new AppError("No fields provided for update", 400));

    let updated = false;

    // For each allowed field: if user sent that field → update it
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        sale[field] = req.body[field];
        updated = true;
      }
    });

    if (!updated) return next(new AppError("No valid fields provided", 400));

    await sale.save();
    res.status(200).json({ status: "success", data: sale });
  } catch (err) {
    if (err.name === "ValidationError") {
      return next(new AppError(err.message, 400));
    }
    next(new AppError(err.message || "Error updating sale", 500));
  }
};

/** * Delete sale by ID */
const deleteSale = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return next(new AppError("Invalid sale ID", 400));
    }

    const sale = await Sale.findByIdAndDelete(req.params.id);

    if (!sale) return next(new AppError("Sale not found", 404));

    res.status(200).json({
      status: "success",
      message: "Sale deleted successfully",
    });
  } catch (err) {
    next(new AppError(err.message || "Error deleting sale", 500));
  }
};

module.exports = { createSale, getSales, getSaleById, updateSale, deleteSale };
