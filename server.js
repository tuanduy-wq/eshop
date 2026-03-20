// server.js
// Entry point — configures Express and starts the HTTP server

require("dotenv").config(); // Load .env variables before anything else

const express = require("express");
const connectDB = require("./config/db");
const orderRoutes = require("./routes/orderRoutes");
const { errorHandler, notFound } = require("./middleware/errorHandler");

const app = express();
const PORT = process.env.PORT || 3000;

// ── Connect to MongoDB ───────────────────────────────────────────────────────
connectDB();

// ── Global Middleware ────────────────────────────────────────────────────────
app.use(express.json()); // Parse JSON request bodies
app.use(express.urlencoded({ extended: false })); // Parse URL-encoded bodies

// ── Routes ───────────────────────────────────────────────────────────────────
app.use("/api/orders", orderRoutes);

// Health check endpoint
app.get("/", (req, res) => {
  res.json({
    message: "eShop Order Management API is running 🛒",
    version: "1.0.0",
    endpoints: {
      seed:          "POST   /api/orders/seed",
      createOrder:   "POST   /api/orders",
      getAllOrders:  "GET    /api/orders",
      getOrder:      "GET    /api/orders/:orderid",
      updateAddress: "PATCH  /api/orders/:orderid/address",
      deleteOrder:   "DELETE /api/orders/:orderid",
      productStats:  "GET    /api/orders/stats/product/:product_id",
    },
  });
});

// ── Error Handling (must come after routes) ──────────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ── Start Server ─────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🚀 Server running on http://localhost:${PORT}`);
  console.log(`📋 Health check: http://localhost:${PORT}/\n`);
});
