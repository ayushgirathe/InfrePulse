import cron from "node-cron";

import {
    runMonitoringCycle
} from "../services/monitoring.service.js";

let isRunning = false;

export const startMonitoringJob = () => {
    console.log("InfraPulse monitoring engine started");

    const task = cron.schedule(
        "*/15 * * * * *",
        async () => {
            if (isRunning) {
                return;
            }

            isRunning = true;

            try {
                await runMonitoringCycle();

            } catch (error) {
                console.error(
                    "Monitoring cycle failed:",
                    error.message
                );

            } finally {
                isRunning = false;
            }
        }
    );

    return task;
};