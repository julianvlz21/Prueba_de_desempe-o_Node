import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "./docs/swagger.js";
import userRoutes from "./routes/user.routes.js";
import authRoutes from "./routes/auth.routes.js";
import clinicRoutes from "./routes/clinic.routes.js";
import warehouseRoutes from "./routes/warehouse.routes.js";
import medicationRoutes from "./routes/medication.routes.js";
import inventoryRoutes from "./routes/inventory.routes.js";
import supplyRequestRoutes from "./routes/supplyRequest.routes.js";
import seedRoutes from "./routes/seed.routes.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    message: "API running",
  });
});

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec, { explorer: true }));
app.get("/api/docs.json", (req, res) => res.json(swaggerSpec));
// compat alias
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec, { explorer: true }));
app.get("/api-docs.json", (req, res) => res.json(swaggerSpec));

app.use("/api", authRoutes);
app.use("/api", userRoutes);
app.use("/api", clinicRoutes);
app.use("/api", warehouseRoutes);
app.use("/api", medicationRoutes);
app.use("/api", inventoryRoutes);
app.use("/api", supplyRequestRoutes);
app.use("/api", seedRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || "Internal server error" });
});

export default app;
