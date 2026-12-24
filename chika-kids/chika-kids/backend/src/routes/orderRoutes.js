const express = require("express");
const { createOrder } = require("../controllers/orderController");

const router = express.Router();

// POST /api/orders
router.post("/", createOrder);

module.exports = router;