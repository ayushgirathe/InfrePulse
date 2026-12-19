import express from "express";

import {
    getGraph,
    simulateFailure
} from "../controllers/graph.controller.js";

import protect from "../middleware/auth.middleware.js";
import validateObjectId from "../middleware/objectId.middleware.js";

const router = express.Router();

router.use(protect);

router.get("/", getGraph);

router.get(
    "/simulate/:id",
    validateObjectId,
    simulateFailure
);

export default router;