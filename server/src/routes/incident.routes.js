import express from "express";

import {
    getIncidents,
    getIncidentById
} from "../controllers/incident.controller.js";

import protect from "../middleware/auth.middleware.js";
import validateObjectId from "../middleware/objectId.middleware.js";

const router = express.Router();

router.use(protect);

router.get("/", getIncidents);

router.get(
    "/:id",
    validateObjectId,
    getIncidentById
);

export default router;