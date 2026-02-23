const mongoose = require("mongoose");

const inventorySchema = new mongoose.Schema(
  {
    produceName: {
      type: String,
      required: true,
      enum: {
        values: ["Beans", "Grain Maize", "Cow Peas", "G-Nuts", "Soybeans"],
        message:
          "Produce name has to me Beans, Grain Maize, Cow Peas, G-Nuts, or Soybeans",
      },
    },
    branch: {
      type: String,
      required: true,
      enum: {
        values: ["Maganjo", "Matugga"],
        message: "Branch must be either Maganjo or Matugga",
      },
    },
    totalStock: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: "Stock must be a whole number",
      },
    },
    unitPrice: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isInteger,
        message: "Unit price must be a whole number",
      },
    },
  },
  {
    timestamps: true,
  },
);

inventorySchema.index({ produceName: 1, branch: 1 }, { unique: true }); // The combination of produceName AND branch must be unique.

module.exports = mongoose.model("Inventory", inventorySchema);
