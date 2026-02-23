const mongoose = require("mongoose");

const salesSchema = new mongoose.Schema(
  {
    // Fields common to all sales
    // date and time
    saleDate: {
      type: Date,
      required: true,
      default: Date.now,
      validate: {
        validator: (value) => value <= new Date(),
        message: "Sale date cannot be in the future",
      },
    },
    // sales agent’s name (alpha-numeric, not less than 2 characters)
    salesAgentName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      match: [
        /^[a-z0-9 ]{2,}$/i,
        "Sales agent name must be alphanumeric and at least 2 characters",
      ],
      immutable: true, // The agent who handled the sale should never change.
    },
    // Name of produce (alpha-numeric)
    produceName: {
      type: String,
      required: true,
      enum: {
        values: ["Beans", "Grain Maize", "Cow Peas", "G-Nuts", "Soybeans"],
        message:
          "Produce name has to me Beans, Grain Maize, Cow Peas, G-Nuts, or Soybeans",
      },
    },
    availableStock: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: "Available stock must be a whole number",
      },
    },
    // the tonnage in kgs
    tonnage: {
      type: Number,
      required: true,
      min: 100,
      validate: {
        validator: Number.isInteger,
        message: "Tonnage must be a whole number",
      },
    },
    // price per KG(UGX)
    unitPrice: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isInteger,
        message: "Unit price must be a whole number",
      },
      immutable: true, // The price of a product at the time of sale should be recorded and not change later
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isInteger,
        message: "Total amount must be a whole number",
      },
      immutable: true, // It’s derived from tonnage × unitPrice and represents financial truth at time of sale.
    },
    // buyers name (alpha-numeric, not less than 2 characters)
    buyerName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      match: [
        /^[a-z0-9 ]{2,}$/i,
        "Buyer name must be alphanumeric and at least 2 characters",
      ],
    },
    saleType: {
      type: String,
      required: true,
      enum: {
        values: ["Cash", "Credit"],
        message: "Sale type can only be Cash or Credit",
      },
      default: "Cash",
    },
    branch: {
      type: String,
      required: true,
      enum: {
        values: ["Maganjo", "Matugga"],
        message: "Branch must be either Maganjo or Matugga",
      },
    },
  },
  {
    timestamps: true,
    discriminatorKey: "saleType",
  },
);

// auto compute
salesSchema.pre("save", function (next) {
  // calculate total
  this.totalAmount = this.tonnage * this.unitPrice;

  // custom validation
  if (this.totalAmount < 0) {
    // Stop saving because totalAmount is invalid
    return next(new Error("Total amount cannot be negative"));
  }

  // Otherwise, continue saving
  next();
});

module.exports = mongoose.model("Sale", salesSchema);
