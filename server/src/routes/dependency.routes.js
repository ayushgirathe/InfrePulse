import express from "express";

import {
    createDependency,
    getDependencies,
    deleteDependency
} from "../controllers/dependency.controller.js";

import protect from "../middleware/auth.middleware.js";
import validate from "../middleware/validate.middleware.js";
import validateObjectId from "../middleware/objectId.middleware.js";

import {
    createDependencySchema
} from "../validators/dependency.validator.js";

const router = express.Router();

router.use(protect);

router.route("/")
    .get(getDependencies)
    .post(
        validate(createDependencySchema),
        createDependency
    );

router.delete(
    "/:id",
    validateObjectId,
    deleteDependency
);

export default router;