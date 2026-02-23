const mongoose = require("mongoose");
const saleModel = require("./saleModel.js");

const creditSaleSchema = new mongoose.Schema({
  // National Id (valid format of NIN)
  nationalID: {
    type: String,
    required: true,
    match: [/^(C|A)\d{13}$/, "Invalid format of NIN"],
  },
  // location (alpha-numeric, not less than 2 characters)
  location: {
    type: String,
    required: true,
    trim: true,
    minlength: 2,
    match: [
      /^[a-z0-9 ]{2,}$/i,
      "Location must be alphanumeric and at least 2 characters",
    ],
  },
  // contacts (valid phone format)
  contact: {
    type: String,
    required: true,
    match: [
      /^(07\d{8}|\+2567\d{8})$/,
      "Invalid phone number format. Must be 07xxxxxxxx or +2567xxxxxxxx",
    ],
  },
  // amount due (ugx, not less than 5 characters)
  amountDue: {
    type: Number,
    required: true,
    min: 10000,
    validate: {
      validator: Number.isInteger,
      message: "Amount due must be a whole number",
    },
    default: function () {
      return this.totalAmount;
    },
    immutable: true,
  },
  dueDate: {
    type: Date,
    required: true,
    validate: {
      validator: function (value) {
        return value >= this.saleDate; // assumption: the customer is already marked as a CreditSale at the time of sale
      },
      message: "Due date must be after sale date",
    },
  },
  status: {
    type: String,
    required: true,
    enum: {
      values: ["Pending", "Paid", "Overdue"],
      message: "Status must be Pending, Paid, or Overdue",
    },
    default: "Pending",
  },
  dispatchDate: {
    type: Date,
    required: true,
    default: Date.now,
    validate: {
      validator: function (value) {
        return value >= this.saleDate;
      },
      message: "Dispatch date cannot be before sale date",
    },
  },
});

creditSaleSchema.pre("save", function (next) {
  if (this.status !== "Paid" && new Date() > this.dueDate) {
    this.status = "Overdue";
  }

  next();
});
module.exports = saleModel.discriminator("CreditSale", creditSaleSchema);
