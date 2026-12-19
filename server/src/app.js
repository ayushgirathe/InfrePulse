import express from "express";
import cors from "cors";
import helmet from "helmet";
import mongoose from "mongoose";
import serviceRoutes from "./routes/service.routes.js";
import authRoutes from "./routes/auth.routes.js";
import dependencyRoutes from "./routes/dependency.routes.js";
import graphRoutes from "./routes/graph.routes.js";
import incidentRoutes from "./routes/incident.routes.js";
import {
    notFound,
    errorHandler
} from "./middleware/error.middleware.js";

const app = express();

app.use(helmet());

app.use(cors({
    origin: "http://localhost:5173"
}));

app.use(express.json({ limit: "100kb" }));

// Health check
app.get("/api/health", (req, res) => {
    const isConnected =
        mongoose.connection.readyState === 1;

    res.status(isConnected ? 200 : 503).json({
        success: isConnected,
        service: "InfraPulse",
        status: isConnected ? "healthy" : "degraded",
        database: isConnected ? "connected" : "disconnected",
        uptime: process.uptime(),
        timestamp: new Date().toISOString()
    });
});

// Authentication routes
app.use("/api/auth", authRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/dependencies", dependencyRoutes);
app.use("/api/graph", graphRoutes);
app.use("/api/incidents", incidentRoutes);
// Error handling
app.use(notFound);
app.use(errorHandler);

export default app;