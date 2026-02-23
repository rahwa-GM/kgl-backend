require("dotenv").config();
const express = require("express");
const connectDB = require("./config/db.js");
const errorHandler = require("./middlewares/errorHandler.js");
const AppError = require("./utils/AppError.js");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./config/swagger.js");
const { router: inventoryRouter } = require("./routes/inventoryRoutes.js");
const { router: procurementRouter } = require("./routes/procurementRoutes.js");
const { router: saleRouter } = require("./routes/saleRoutes.js");
const { router: userRouter } = require("./routes/userRoutes.js");

const PORT = process.env.PORT || 3000; // Uses a fallback port.

const app = express();

// middleware
// Security handler

// parsing handler
app.use(express.json());

// routes handler
app.use("/api/users", userRouter);
app.use("/api/inventory", inventoryRouter);
app.use("/api/procurement", procurementRouter);
app.use("/api/sales", saleRouter);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// 404 handler
app.use((req, res, next) => {
  next(new AppError("Route not found", 404));
});
// error handler
app.use(errorHandler);

// Ensures the server only starts after MongoDB is connected.
connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server listening on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Failed to connect to MongoDB:", err.message);
    process.exit(1);
  });
