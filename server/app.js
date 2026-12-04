require("module-alias/register");

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const mongoose = require("mongoose");
const { env } = require("@/config/env");
const authRoutes = require("@/routes/auth.routes");
const catalogRoutes = require("@/routes/catalog.routes");
const vendorRoutes = require("@/routes/vendor.routes");
const adminRoutes = require("@/routes/admin.routes");
const metaRoutes = require("@/routes/meta.routes")
const addressRoutes = require("@/routes/address.routes");
const cartRoutes = require("@/routes/cart.routes");
const orderRoutes = require("@/routes/order.routes");
const shopRequestRoutes = require("@/routes/shopRequest.routes");
const uploadRoutes = require("@/routes/upload.routes");
const courierRoutes = require("@/routes/courier.routes");
const { notFound, errorHandler } = require("@/middleware/error");

const app = express();

app.use(helmet());

app.use(cors({ origin: env.corsOrigins.length ? env.corsOrigins : false }));
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: true }));

app.get("/health", (_req, res) => res.json({ ok: true, db: mongoose.connection.readyState === 1 }));
app.use("/api/vlo/auth", authRoutes);
app.use("/api/vlo", catalogRoutes);
app.use("/api/vlo/vendor", vendorRoutes);
app.use("/api/vlo/admin", adminRoutes);
app.use("/api/vlo", metaRoutes);
app.use("/api/vlo/addresses", addressRoutes);
app.use("/api/vlo/cart", cartRoutes);
app.use("/api/vlo/orders", orderRoutes);
app.use("/api/vlo/shop-request", shopRequestRoutes);
app.use("/api/vlo/uploads", uploadRoutes);
app.use("/api/vlo/courier", courierRoutes)

app.use(notFound);
app.use(errorHandler);

module.exports = app;

