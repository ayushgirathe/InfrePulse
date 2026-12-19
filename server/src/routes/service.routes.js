import express from "express";

import {
    createService,
    getServices,
    getServiceById,
    updateService,
    deleteService
} from "../controllers/service.controller.js";

import {
    createServiceSchema,
    updateServiceSchema
} from "../validators/service.validator.js";

import protect from "../middleware/auth.middleware.js";
import validate from "../middleware/validate.middleware.js";
import validateObjectId from "../middleware/objectId.middleware.js";
import {
    getHealthHistory,
    getServiceStats
} from "../controllers/healthCheck.controller.js";

const router = express.Router();

// All service routes require authentication
router.use(protect);

router.get(
    "/:id/history",
    validateObjectId,
    getHealthHistory
);

router.get(
    "/:id/stats",
    validateObjectId,
    getServiceStats
);

router.route("/")
    .get(getServices)
    .post(
        validate(createServiceSchema),
        createService
    );

router.route("/:id")
    .get(
        validateObjectId,
        getServiceById
    )
    .patch(
        validateObjectId,
        validate(updateServiceSchema),
        updateService
    )
    .delete(
        validateObjectId,
        deleteService
    );

export default router;
