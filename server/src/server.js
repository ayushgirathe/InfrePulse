import dotenv from "dotenv";
import app from "./app.js";
import connectDB from "./config/db.js";
import User from "./models/User.js";
import Service from "./models/Service.js";
import Dependency from "./models/Dependency.js";
import HealthCheck from "./models/HealthCheck.js";
import Incident from "./models/Incident.js";
import {
    startMonitoringJob
} from "./jobs/monitoring.job.js";

dotenv.config();

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        if (
            !process.env.JWT_SECRET ||
            process.env.JWT_SECRET.length < 32
        ) {
            throw new Error("A strong JWT_SECRET is required");
        }

        await connectDB();

        await Promise.all([
            User.init(),
            Service.init(),
            Dependency.init(),
            HealthCheck.init(),
            Incident.init()
        ]);

        app.listen(PORT, () => {
            console.log(
                `InfraPulse server running on port ${PORT}`
            );
            startMonitoringJob();
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();