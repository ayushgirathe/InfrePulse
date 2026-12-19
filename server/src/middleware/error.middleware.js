export const notFound = (req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found"
    });
};

export const errorHandler = (err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }

    let statusCode = err.statusCode || 500;
    let message = err.isOperational
        ? err.message
        : "Internal server error";

    if (err.code === 11000) {
        statusCode = 409;
        message = "A record with these details already exists";
    }

    if (err.name === "ValidationError") {
        statusCode = 400;
        message = "Database validation failed";
    }

    if (err.name === "CastError") {
        statusCode = 400;
        message = "Invalid resource identifier";
    }

    if (err.type === "entity.parse.failed") {
        statusCode = 400;
        message = "Invalid JSON request body";
    }

    if (err.type === "entity.too.large") {
        statusCode = 413;
        message = "Request body is too large";
    }

    if (statusCode >= 500) {
        console.error(err.name, err.message);
    }

    res.status(statusCode).json({
        success: false,
        message
    });
};