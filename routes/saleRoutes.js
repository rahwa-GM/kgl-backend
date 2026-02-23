const express = require("express");
const router = express.Router();
const {
  createSale,
  getSales,
  getSaleById,
  updateSale,
  deleteSale,
} = require("../controllers/saleController");
const { protect, restrictTo } = require("../middlewares/authMiddleware");

/**
 * @swagger
 * tags:
 *   name: Sales
 *   description: Sales management
 */

/**
 * @swagger
 * /api/sales:
 *   post:
 *     summary: Create a new sale (Cash or Credit)
 *     security:
 *       - bearerAuth: []
 *     description: |
 *       Records a new sale transaction.
 *
 *       **Access Control:**
 *       - Allowed Roles: `Sales Agent`
 *       - Managers and Directors may also have access depending on system policy.
 *
 *       The request body must include `saleType` to determine whether it is
 *       a CashSale or CreditSale.
 *     tags: [Sales]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - saleType
 *               - salesAgentName
 *               - produceName
 *               - availableStock
 *               - tonnage
 *               - unitPrice
 *               - totalAmount
 *               - buyerName
 *               - branch
 *             properties:
 *               saleType:
 *                 type: string
 *                 enum: ["Cash", "Credit"]
 *               saleDate:
 *                 type: string
 *                 format: date
 *               salesAgentName:
 *                 type: string
 *               produceName:
 *                 type: string
 *                 enum: ["Beans", "Grain Maize", "Cow Peas", "G-Nuts", "Soybeans"]
 *               availableStock:
 *                 type: integer
 *               tonnage:
 *                 type: integer
 *               unitPrice:
 *                 type: integer
 *               totalAmount:
 *                 type: integer
 *               buyerName:
 *                 type: string
 *               branch:
 *                 type: string
 *                 enum: ["Maganjo", "Matugga"]
 *               amountPaid:
 *                 type: integer
 *                 description: Required if saleType is Cash
 *               balance:
 *                 type: integer
 *               nationalID:
 *                 type: string
 *                 description: Required if saleType is Credit
 *               location:
 *                 type: string
 *               contact:
 *                 type: string
 *               amountDue:
 *                 type: integer
 *               dueDate:
 *                 type: string
 *                 format: date
 *               status:
 *                 type: string
 *                 enum: ["Pending", "Paid", "Overdue"]
 *               dispatchDate:
 *                 type: string
 *                 format: date
 *     responses:
 *       201:
 *         description: Sale created successfully
 *       400:
 *         description: Validation error
 *       500:
 *         description: Internal server error
 */

// Sales Agents record sale
router.post("/", protect, restrictTo("SalesAgent"), createSale);

/**
 * @swagger
 * /api/sales:
 *   get:
 *     summary: Get all sales or filter by branch, produceName, or saleType
 *     tags: [Sales]
 *     parameters:
 *       - in: query
 *         name: branch
 *         schema:
 *           type: string
 *         description: Filter by branch
 *       - in: query
 *         name: produceName
 *         schema:
 *           type: string
 *         description: Filter by produce name
 *       - in: query
 *         name: saleType
 *         schema:
 *           type: string
 *           enum: ["Cash", "Credit"]
 *         description: Filter by sale type
 *     responses:
 *       200:
 *         description: List of sales
 *       404:
 *         description: No sales found
 *       500:
 *         description: Internal server error
 */
router.get("/", getSales);

/**
 * @swagger
 * /api/sales/{id}:
 *   get:
 *     summary: Get a sale by ID
 *     tags: [Sales]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Sale ID
 *     responses:
 *       200:
 *         description: Sale data
 *       400:
 *         description: Invalid ID
 *       404:
 *         description: Sale not found
 *       500:
 *         description: Internal server error
 */
router.get("/:id", getSaleById);

/**
 * @swagger
 * /api/sales/{id}:
 *   patch:
 *     summary: Update a sale by ID (mutable fields only)
 *     tags: [Sales]
 *     security:
 *       - bearerAuth: []
 *     description: |
 *       Updates a sale transaction.
 *       **Access Control:** Only users with the roles `Manager` are allowed to update sale transaction.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Sale ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               buyerName:
 *                 type: string
 *               availableStock:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Sale updated successfully
 *       400:
 *         description: Validation error or no fields provided
 *       404:
 *         description: Sale not found
 *       500:
 *         description: Internal server error
 */
router.patch("/:id", updateSale);

/**
 * @swagger
 * /api/sales/{id}:
 *   delete:
 *     summary: Delete a sale by ID
 *     tags: [Sales]
 *     security:
 *       - bearerAuth: []
 *     description: |
 *       Deletes a sale record.
 *       **Access Control:** Only users with the roles `Manager` are allowed to delete sale transaction.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Sale ID
 *     responses:
 *       200:
 *         description: Sale deleted successfully
 *       404:
 *         description: Sale not found
 *       500:
 *         description: Internal server error
 */
router.delete("/:id", deleteSale);

module.exports = { router };
