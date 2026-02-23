const User = require("../models/userModel");
const AppError = require("../utils/AppError");
const { protect, restrictTo } = require("../middlewares/authMiddleware");
const jwt = require("jsonwebtoken");

// creates a token
const generateToken = (id) => {
  // jwt.sign(payload, secret, options)
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "1h" }); // HEADER.PAYLOAD.SIGNATURE
};

// Create User
const createUser = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    //   Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return next(new AppError("User already exists", 400));
    }

    // Create new user (password automatically hashed in schema)
    const user = new User({ name, email, password, role });
    await user.save();

    // Return clean JSON using toJSON
    res
      .status(201)
      .json({ message: "User created successfully", user: user.toJSON() }); // password, __v, timestamps removed automatically
  } catch (err) {
    if (err.code === 11000) {
      // MongoDB duplicate key error
      return next(new AppError("User already exists", 400));
    }
    if (err.name === "ValidationError") {
      return next(new AppError(err.message, 400));
    }
    next(new AppError(err.message || "Can't create a user", 500));
  }
};

// Login User
const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Find user by email
    const user = await User.findOne({ email });

    if (!user) {
      return next(new AppError("Invalid credentials", 401));
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return next(new AppError("Invalid credentials", 401));
    }

    // Generate JWT
    const token = generateToken(user._id);

    // Return user using toJSON (clean and safe)
    res
      .status(200)
      .json({ message: "Login successful", token, user: user.toJSON() }); // password removed, _id renamed to id
  } catch (err) {
    next(new AppError(err.message || "Can't log in", 500));
  }
};

// Get Users
const getUsers = async (req, res, next) => {
  try {
    // Fetch all users
    const users = await User.find();

    if (users.length === 0) {
      return next(new AppError("No users found", 404));
    }
    // Map each user through toJSON for a clean object
    const cleanedUsers = users.map((user) => user.toJSON());

    res.status(200).json({
      status: "success",
      results: cleanedUsers.length,
      users: cleanedUsers,
    });
  } catch (err) {
    next(new AppError(err.message || "Can't fetch users", 500));
  }
};

module.exports = { createUser, loginUser, getUsers };
