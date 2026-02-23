const express = require("express");
const router = express.Router();
const {
  createUser,
  loginUser,
  getUsers,
} = require("../controllers/userController");
const { protect, restrictTo } = require("../middlewares/authMiddleware");

/**
 * @swagger
 * tags:
 *   name: Users
 *   description: User management & authentication
 */

/**
 * @swagger
 * /api/users/signup:
 *   post:
 *     summary: Create a new user
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     description: |
 *       🔒 Only users with role **Manager** or **Director** can create new users.
 *       Used to register Managers and Sales Agents.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *               - role
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *               role:
 *                 type: string
 *                 enum: ["Manager", "Sales Agent", "Director"]
 *     responses:
 *       201:
 *         description: User created successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized (not logged in)
 *       403:
 *         description: Forbidden (not Manager or Director)
 *       500:
 *         description: Internal server error
 */

// Create user (Only Managers or Director can create)
router.post("/signup", protect, restrictTo("Manager", "Director"), createUser);

/**
 * @swagger
 * /api/users/login:
 *   post:
 *     summary: Login user
 *     tags: [Users]
 *     description: |
 *       Public endpoint. Authenticates user and returns JWT token.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login successful (returns JWT)
 *       401:
 *         description: Invalid credentials
 *       500:
 *         description: Internal server error
 */

// Anyone can log in.
router.post("/login", loginUser);

/**
 * @swagger
 * /api/users/users:
 *   get:
 *     summary: Get all users
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     description: |
 *       🔒 Only users with role **Manager** or **Director** can view all users.
 *     responses:
 *       200:
 *         description: List of users
 *       401:
 *         description: Unauthorized (not logged in)
 *       403:
 *         description: Forbidden (not Manager or Director)
 *       500:
 *         description: Internal server error
 */

// Get all users (Managers or Director only)
router.get("/users", protect, restrictTo("Manager", "Director"), getUsers);

module.exports = { router };
