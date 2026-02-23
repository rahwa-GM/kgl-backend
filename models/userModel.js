const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      minlength: 2,
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[^\s@]+@[^\s@]\.[^\s@]{2,}$/,
        "Please provide a valid email address",
      ],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: 6,
    },
    role: {
      type: String,
      required: [true, "Role is required"],
      enum: ["Director", "Manager", "SalesAgent"],
    },
  },
  {
    timestamps: true,
  },
);

// Hash password before saving
userSchema.pre("save", async function (next) {
  // If the password wasn’t changed, skip hashing and continue. So password hashing only runs when:
  // Creating a new user or Changing the password
  // isModified expects the field name as a string
  if (!this.isModified("password")) return next();

  this.password = await bcrypt.hash(this.password, 10);

  next();
});

// Compare password method
// userSchema.methods attaches a function to every user document instance.
userSchema.methods.comparePassword = function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

// Removes the password field automatically whenever you return a user as JSON.
userSchema.methods.toJSON = function () {
  const obj = this.toObject(); // Convert Mongoose document to plain JS object

  // remove sensitive fields
  delete obj.password; // Remove the password field
  delete obj.__v; // Mongoose version key, internal metadata

  // rename _id -> id
  obj.id = obj._id;
  delete obj._id;

  // remove timestamps
  delete obj.createdAt;
  delete obj.updatedAt;

  return obj; // returns the cleaned object
};

module.exports = mongoose.model("User", userSchema);
