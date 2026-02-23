const User = require("../models/userModel");
const AppError = require("../utils/AppError");
const jwt = require("jsonwebtoken");

// Make sure the user is logged in before allowing access to certain routes. (authentication)
// It checks the JWT token in the request header and verifies it.
const protect = async (req, res, next) => {
  try {
    let token;

    // Get token from header
    if (req.headers.authorization?.startsWith("Bearer")) {
      // split(" ")[1] extracts the actual JWT from the string.
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return next(new AppError("Not authorized", 401));
    }

    // jwt.verify checks: Token is valid, Token is signed with the secret key (JWT_SECRET)
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // decoded is the payload you signed
    // Finds the user in the database using the ID in the token.
    // .select("-password") removes the password from the result.
    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      return next(new AppError("User not found", 401));
    }

    // Now req.user available in routes.
    req.user = user;

    // move on to the next middleware or route handler.
    next();
  } catch (err) {
    // Handles cases like: Token expired, Token malformed, Signed with a different secret
    next(new AppError("Invalid token", 401));
  }
};

// authorization: who is allowed to do what.
// ...roles is a rest parameter: Take all arguments passed into this function and put them into an array called roles.
// Middleware Factory: a function that returns middleware.
const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(new AppError("Access denied", 403));
    }

    next();
  };
};

module.exports = { protect, restrictTo };
