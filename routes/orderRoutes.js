// routes/orderRoutes.js
// Maps HTTP endpoints to controller functions

const express = require("express");
const router = express.Router();
const {
  createOrder,
  getAllOrders,
  getOrderById,
  updateDeliveryAddress,
  deleteOrder,
  countProductQuantity,
  seedSampleOrder,
} = require("../controllers/orderController");

// ── Utility ──────────────────────────────────────────────────────────────────
// POST   /api/orders/seed               → Insert the sample document
router.post("/seed", seedSampleOrder);

// ── Stats (must come before /:orderid to avoid route conflict) ───────────────
// GET    /api/orders/stats/product/:id  → Count total quantity by product_id
router.get("/stats/product/:product_id", countProductQuantity);

// ── CRUD ─────────────────────────────────────────────────────────────────────
// POST   /api/orders                    → Create a new order
router.post("/", createOrder);

// GET    /api/orders                    → List all orders (+ print table to console)
router.get("/", getAllOrders);

// GET    /api/orders/:orderid           → Get single order by orderid
router.get("/:orderid", getOrderById);

// PATCH  /api/orders/:orderid/address   → Update delivery address
router.patch("/:orderid/address", updateDeliveryAddress);

// DELETE /api/orders/:orderid           → Delete an order
router.delete("/:orderid", deleteOrder);

module.exports = router;
