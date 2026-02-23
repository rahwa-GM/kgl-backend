const express = require("express");
const router = express.Router();
const {
  createProcurement,
  getProcurement,
  getProcurementById,
  updateProcurement,
  deleteProcurement,
} = require("../controllers/procurementController");
const { protect, restrictTo } = require("../middlewares/authMiddleware");

/**
 * @swagger
 * tags:
 *   name: Procurement
 *   description: Procurement management
 */

/**
 * @swagger
 * /api/procurement:
 *   post:
 *     summary: Create a new procurement
 *     security:
 *       - bearerAuth: []
 *     description: |
 *       Creates a new procurement record.
 *       **Access Control:** Only users with the roles `Manager` or `Director`
 *       are allowed to record procurement.
 *     tags: [Procurement]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - sourceType
 *               - dealerName
 *               - contact
 *               - produceName
 *               - produceType
 *               - tonnage
 *               - costPrice
 *               - sellingPrice
 *               - branch
 *             properties:
 *               sourceType:
 *                 type: string
 *                 enum: ["Individual dealer","Company","KGL Farm – Maganjo","KGL Farm – Matugga"]
 *               dealerName:
 *                 type: string
 *               contact:
 *                 type: string
 *               produceName:
 *                 type: string
 *                 enum: ["Beans", "Grain Maize", "Cow Peas", "G-Nuts", "Soybeans"]
 *               produceType:
 *                 type: string
 *               tonnage:
 *                 type: integer
 *               costPrice:
 *                 type: integer
 *               sellingPrice:
 *                 type: integer
 *               branch:
 *                 type: string
 *                 enum: ["Maganjo", "Matugga"]
 *               date:
 *                 type: string
 *                 format: date
 *     responses:
 *       201:
 *         description: Procurement created successfully
 *       400:
 *         description: Validation error
 *       500:
 *         description: Internal server error
 */

// only Managers should be allowed to record procurement
router.post("/", protect, restrictTo("Manager", "Director"), createProcurement);

/**
 * @swagger
 * /api/procurement:
 *   get:
 *     summary: Get all procurements or filter by branch/produceName
 *     tags: [Procurement]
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
 *     responses:
 *       200:
 *         description: List of procurements
 *       404:
 *         description: No procurements found
 *       500:
 *         description: Internal server error
 */
router.get("/", getProcurement);

/**
 * @swagger
 * /api/procurement/{id}:
 *   get:
 *     summary: Get a procurement by ID
 *     tags: [Procurement]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Procurement ID
 *     responses:
 *       200:
 *         description: Procurement data
 *       400:
 *         description: Invalid ID
 *       404:
 *         description: Procurement not found
 *       500:
 *         description: Internal server error
 */
router.get("/:id", getProcurementById);

/**
 * @swagger
 * /api/procurement/{id}:
 *   patch:
 *     summary: Update a procurement by ID
 *     tags: [Procurement]
 *     security:
 *       - bearerAuth: []
 *     description: |
 *       🔒 Only users with role **Manager** or **Director** can update procurement records.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Procurement ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               sourceType:
 *                 type: string
 *                 enum: ["Individual dealer","Company","KGL Farm – Maganjo","KGL Farm – Matugga"]
 *               dealerName:
 *                 type: string
 *               contact:
 *                 type: string
 *               produceName:
 *                 type: string
 *                 enum: ["Beans", "Grain Maize", "Cow Peas", "G-Nuts", "Soybeans"]
 *               produceType:
 *                 type: string
 *               tonnage:
 *                 type: integer
 *               costPrice:
 *                 type: integer
 *               sellingPrice:
 *                 type: integer
 *               branch:
 *                 type: string
 *                 enum: ["Maganjo", "Matugga"]
 *               date:
 *                 type: string
 *                 format: date
 *     responses:
 *       200:
 *         description: Procurement updated successfully
 *       400:
 *         description: Validation error or no fields provided
 *       404:
 *         description: Procurement not found
 *       500:
 *         description: Internal server error
 */
router.patch(
  "/:id",
  protect,
  restrictTo("Manager", "Director"),
  updateProcurement,
);

/**
 * @swagger
 * /api/procurement/{id}:
 *   delete:
 *     summary: Delete a procurement by ID
 *     tags: [Procurement]
 *     security:
 *       - bearerAuth: []
 *     description: |
 *       🔒 Only users with role **Manager** or **Director** can delete procurement records.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Procurement ID
 *     responses:
 *       200:
 *         description: Procurement deleted successfully
 *       404:
 *         description: Procurement not found
 *       500:
 *         description: Internal server error
 */
router.delete(
  "/:id",
  protect,
  restrictTo("Manager", "Director"),
  deleteProcurement,
);

module.exports = { router };
