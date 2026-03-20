// controllers/orderController.js
// Business logic for all order operations

const Order = require("../models/Order");

// ── 1. Insert a new order ────────────────────────────────────────────────────
/**
 * POST /api/orders
 * Body: { orderid, products[], delivery_address }
 * total_amount is computed automatically by the pre-save hook
 */
const createOrder = async (req, res) => {
  try {
    const order = new Order(req.body);
    const saved = await order.save();

    res.status(201).json({
      success: true,
      message: "Order created successfully",
      data: saved,
    });
  } catch (error) {
    // Handle duplicate orderid (unique index violation)
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: `Order with orderid ${req.body.orderid} already exists`,
      });
    }
    res.status(400).json({ success: false, message: error.message });
  }
};

// ── 2. Get all orders ────────────────────────────────────────────────────────
/**
 * GET /api/orders
 */
const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find().sort({ orderid: 1 });

    if (!orders.length) {
      return res.status(200).json({
        success: true,
        message: "No orders found",
        data: [],
      });
    }

    // Print formatted table to server console for each order
    orders.forEach((o) => console.log(o.displayTable()));

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── 3. Get single order by orderid ──────────────────────────────────────────
/**
 * GET /api/orders/:orderid
 */
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findOne({ orderid: Number(req.params.orderid) });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: `Order #${req.params.orderid} not found`,
      });
    }

    // Print formatted table to console
    console.log(order.displayTable());

    res.status(200).json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── 4. Update delivery address ───────────────────────────────────────────────
/**
 * PATCH /api/orders/:orderid/address
 * Body: { delivery_address: "New Address" }
 */
const updateDeliveryAddress = async (req, res) => {
  try {
    const { delivery_address } = req.body;

    if (!delivery_address || !delivery_address.trim()) {
      return res.status(400).json({
        success: false,
        message: "delivery_address is required in request body",
      });
    }

    const order = await Order.findOneAndUpdate(
      { orderid: Number(req.params.orderid) },
      { delivery_address: delivery_address.trim() },
      { new: true, runValidators: true } // Return updated doc, run schema validation
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: `Order #${req.params.orderid} not found`,
      });
    }

    res.status(200).json({
      success: true,
      message: "Delivery address updated",
      data: order,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// ── 5. Delete an order ───────────────────────────────────────────────────────
/**
 * DELETE /api/orders/:orderid
 */
const deleteOrder = async (req, res) => {
  try {
    const order = await Order.findOneAndDelete({
      orderid: Number(req.params.orderid),
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: `Order #${req.params.orderid} not found`,
      });
    }

    res.status(200).json({
      success: true,
      message: `Order #${req.params.orderid} deleted successfully`,
      data: order,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── 6. Count total quantity of a specific product across all orders ──────────
/**
 * GET /api/orders/stats/product/:product_id
 * Example: GET /api/orders/stats/product/somi
 */
const countProductQuantity = async (req, res) => {
  try {
    const { product_id } = req.params;

    // MongoDB aggregation: unwind products array, match product_id, sum quantities
    const result = await Order.aggregate([
      { $unwind: "$products" },
      { $match: { "products.product_id": product_id } },
      {
        $group: {
          _id: "$products.product_id",
          totalQuantity: { $sum: "$products.quantity" },
          orderCount: { $sum: 1 },
        },
      },
    ]);

    const totalQuantity = result.length > 0 ? result[0].totalQuantity : 0;
    const orderCount = result.length > 0 ? result[0].orderCount : 0;

    // Print to server console as required
    console.log(`\n📊 Product Stats — product_id: "${product_id}"`);
    console.log(`   Total quantity ordered : ${totalQuantity}`);
    console.log(`   Appears in orders      : ${orderCount}\n`);

    res.status(200).json({
      success: true,
      data: {
        product_id,
        totalQuantity,
        orderCount,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ── 7. Seed: insert the sample document ─────────────────────────────────────
/**
 * POST /api/orders/seed
 * Inserts the sample order from the requirements doc
 */
const seedSampleOrder = async (req, res) => {
  try {
    // Remove existing sample order to allow re-seeding
    await Order.deleteOne({ orderid: 1 });

    const sampleOrder = new Order({
      orderid: 1,
      products: [
        {
          product_id: "quanau",
          product_name: "quan au",
          size: "XL",
          price: 10,
          quantity: 1,
        },
        {
          product_id: "somi",
          product_name: "ao so mi",
          size: "XL",
          price: 10.5,
          quantity: 2,
        },
      ],
      delivery_address: "Hanoi",
      // total_amount is auto-calculated by pre-save hook → 10*1 + 10.5*2 = 31
    });

    const saved = await sampleOrder.save();
    console.log(saved.displayTable()); // Print table to console

    res.status(201).json({
      success: true,
      message: "Sample order seeded successfully",
      data: saved,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = {
  createOrder,
  getAllOrders,
  getOrderById,
  updateDeliveryAddress,
  deleteOrder,
  countProductQuantity,
  seedSampleOrder,
};
