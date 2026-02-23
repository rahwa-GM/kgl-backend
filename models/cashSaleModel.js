const mongoose = require("mongoose");
const saleModel = require("./saleModel.js");

const cashSaleSchema = new mongoose.Schema({
  // Cash-specific fields
  // the mount paid (in ugx, not left empty, not less than 5 characters)
  amountPaid: {
    type: Number,
    required: true,
    min: 10000,
    validate: {
      validator: Number.isInteger,
      message: "Amount paid must be a whole number",
    },
    immutable: true,
  },
  balance: {
    type: Number,
    default: function () {
      return this.amountPaid - this.totalAmount; // Inheritance through discriminators
    },
    immutable: true,
  },
});

// Custom validation for negative balances
cashSaleSchema.pre("save", function (next) {
  if (this.balance < 0) {
    return next(new Error("Balance cannot be negative"));
  }

  next();
});

// Creates a cashSaleModel based on the base saleModel
module.exports = saleModel.discriminator("CashSale", cashSaleSchema);
