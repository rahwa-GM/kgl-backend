const {
  createInventory,
  getInventory,
  getInventoryById,
  updateInventory,
  deleteInventory,
} = require("../controllers/inventoryController");
const express = require("express");
const router = express.Router();
const { protect, restrictTo } = require("../middlewares/authMiddleware");

/**
 * @swagger
 * tags:
 *   name: Inventory
 *   description: Inventory management
 */

/**
 * @swagger
 * /api/inventory:
 *   post:
 *     summary: Create a new inventory item
 *     tags: [Inventory]
 *     security:
 *       - bearerAuth: []
 *     description: |
 *       🔒 Only users with role **Manager** or **Director** can create inventory records.
 *
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - produceName
 *               - branch
 *               - totalStock
 *               - unitPrice
 *             properties:
 *               produceName:
 *                 type: string
 *                 example: Beans
 *               branch:
 *                 type: string
 *                 example: Maganjo
 *               totalStock:
 *                 type: integer
 *                 example: 500
 *               unitPrice:
 *                 type: integer
 *                 example: 3000
 *     responses:
 *       201:
 *         description: Inventory created successfully
 *       400:
 *         description: Validation error or duplicate inventory
 *       500:
 *         description: Server error
 */
router.post("/", protect, restrictTo("Manager", "Director"), createInventory);

/**
 * @swagger
 * /api/inventory:
 *   get:
 *     summary: Get all inventory items or filter by branch/produceName
 *     tags: [Inventory]
 *     security:
 *        - bearerAuth: []
 *     description: |
 *       🔒 Accessible to authenticated users (Manager, Director, Sales Agent).
 *     parameters:
 *       - in: query
 *         name: produceName
 *         schema:
 *           type: string
 *         description: Filter by produce name
 *       - in: query
 *         name: branch
 *         schema:
 *           type: string
 *         description: Filter by branch
 *     responses:
 *       200:
 *         description: List of inventory items
 *       404:
 *         description: No inventory found
 *       500:
 *         description: Server error
 */
router.get("/", protect, getInventory);

/**
 * @swagger
 * /api/inventory/{id}:
 *   get:
 *     summary: Get inventory item by ID
 *     tags: [Inventory]
 *     security:
 *       - bearerAuth: []
 *     description: |
 *      🔒 Accessible to authenticated users (Manager, Director, Sales Agent).
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Inventory ID
 *     responses:
 *       200:
 *         description: Inventory item found
 *       400:
 *         description: Invalid ID
 *       404:
 *         description: Inventory not found
 *       500:
 *         description: Server error
 */
router.get("/:id", protect, getInventoryById);

/**
 * @swagger
 * /api/inventory/{id}:
 *   patch:
 *     summary: Update inventory item by ID
 *     tags: [Inventory]
 *     security:
 *       - bearerAuth: []
 *     description: |
 *       🔒 Only users with role **Manager** or **Director** can update inventory.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Inventory ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               produceName:
 *                 type: string
 *               branch:
 *                 type: string
 *               totalStock:
 *                 type: integer
 *               unitPrice:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Inventory updated successfully
 *       400:
 *         description: Validation error
 *       404:
 *         description: Inventory not found
 *       500:
 *         description: Server error
 */
router.patch(
  "/:id",
  protect,
  restrictTo("Manager", "Director"),
  updateInventory,
);

/**
 * @swagger
 * /api/inventory/{id}:
 *   delete:
 *     summary: Delete inventory item by ID
 *     tags: [Inventory]
 *     security:
 *       - bearerAuth: []
 *     description: |
 *       🔒 Only users with role **Manager** or **Director** can delete inventory.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Inventory ID
 *     responses:
 *       200:
 *         description: Inventory deleted successfully
 *       404:
 *         description: Inventory not found
 *       500:
 *         description: Server error
 */
router.delete(
  "/:id",
  protect,
  restrictTo("Manager", "Director"),
  deleteInventory,
);

module.exports = { router };
