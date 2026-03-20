// models/Order.js
// Defines the Mongoose schema and model for Orders

const mongoose = require("mongoose");

// ── Sub-schema: individual product within an order ──────────────────────────
const ProductSchema = new mongoose.Schema(
  {
    product_id: {
      type: String,
      required: [true, "Product ID is required"],
      trim: true,
    },
    product_name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
    },
    size: {
      type: String,
      required: [true, "Size is required"],
      uppercase: true,
      trim: true,
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [0, "Price must be a positive number"],
    },
    quantity: {
      type: Number,
      required: [true, "Quantity is required"],
      min: [1, "Quantity must be at least 1"],
      validate: {
        validator: Number.isInteger,
        message: "Quantity must be an integer",
      },
    },
  },
  { _id: false } // No separate _id for embedded documents
);

// ── Main schema: an order ────────────────────────────────────────────────────
const OrderSchema = new mongoose.Schema(
  {
    orderid: {
      type: Number,
      required: [true, "Order ID is required"],
      unique: true,
    },
    products: {
      type: [ProductSchema],
      validate: {
        validator: (arr) => arr.length > 0,
        message: "An order must contain at least one product",
      },
    },
    total_amount: {
      type: Number,
      min: [0, "Total amount cannot be negative"],
    },
    delivery_address: {
      type: String,
      required: [true, "Delivery address is required"],
      trim: true,
    },
  },
  {
    timestamps: true,           // Adds createdAt / updatedAt
    collection: "OrderCollection", // Map to exact collection name
  }
);

// ── Virtual: dynamically compute total_amount before saving ─────────────────
OrderSchema.pre("save", function (next) {
  this.total_amount = this.products.reduce(
    (sum, p) => sum + p.price * p.quantity,
    0
  );
  next();
});

// ── Instance method: formatted display table ─────────────────────────────────
OrderSchema.methods.displayTable = function () {
  const header = "No  | Product name         | Price  | Quantity | Total";
  const divider = "-".repeat(header.length);
  const rows = this.products.map((p, i) => {
    const total = (p.price * p.quantity).toFixed(2);
    return (
      `${String(i + 1).padEnd(4)}| ` +
      `${p.product_name.padEnd(21)}| ` +
      `$${String(p.price.toFixed(2)).padEnd(6)}| ` +
      `${String(p.quantity).padEnd(9)}| ` +
      `$${total}`
    );
  });

  return [
    `\nOrder #${this.orderid} — ${this.delivery_address}`,
    header,
    divider,
    ...rows,
    divider,
    `${"".padEnd(43)} Total: $${this.total_amount.toFixed(2)}\n`,
  ].join("\n");
};

module.exports = mongoose.model("Order", OrderSchema);
