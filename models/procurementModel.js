const mongoose = require("mongoose");

const procurementSchema = new mongoose.Schema(
  {
    sourceType: {
      type: String,
      required: true,
      enum: {
        values: [
          "Individual dealer",
          "Company",
          "KGL Farm – Maganjo",
          "KGL Farm – Matugga",
        ],
        message:
          "Source must be Individual dealer, company, KGL Farm – Maganjo, or KGL Farm – Matugga",
      },
    },
    // name of the dealer (alpha-numeric, not empty, not less than 2 characters)
    dealerName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      match: [
        /^[a-z0-9 ]{2,}$/i,
        "Dealer name must be alphanumeric and at least 2 characters",
      ],
    },
    // the contact (valid phone numbers)
    contact: {
      type: String,
      required: true,
      match: [
        /^(07\d{8}|\+2567\d{8})$/,
        "Invalid phone number format. Must be 07xxxxxxxx or +2567xxxxxxxx",
      ],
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
    // type of the produce (alphabets only, not less 2 characters and not empty)
    produceType: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      match: [
        /^[a-z]{2,}$/i,
        "Product type must contain only letters and be at least 2 characters",
      ],
    },
    // the tonnage in kgs (numeric, not empty, not less than 3 characters)
    tonnage: {
      type: Number,
      required: true,
      min: 100,
      validate: {
        validator: Number.isInteger,
        message: "Tonnage must be a whole number",
      },
    },
    // the cost in UgX (not empty, numeric, not less than 5)
    costPrice: {
      type: Number,
      required: true,
      min: 10000,
      validate: {
        validator: Number.isInteger,
        message: "Cost must be a whole number",
      },
    },
    // the price to be sold at
    sellingPrice: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isInteger,
        message: "Selling price must be a whole number",
      },
    },
    // the branch name intended to stock the produce (already known)
    branch: {
      type: String,
      required: true,
      enum: {
        values: ["Maganjo", "Matugga"],
        message: "Branch must be either Maganjo or Matugga",
      },
    },
    // date (not empty)
    date: {
      type: Date,
      required: true,
      default: Date.now,
      validate: {
        validator: (value) => value <= new Date(),
        message: "Date cannot be in the future",
      },
    },
  },
  {
    // Mongoose will automatically add: createdAt and updatedAt to every procurement record.
    timestamps: true,
  },
);

module.exports = mongoose.model("Procurement", procurementSchema);
