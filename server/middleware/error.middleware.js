function errorHandler(err, req, res, next) {
    res.status(err.statusCode || 500).json({
        success: false,
        message: err.statusCode === 500
            ? 'Internal Server Error'
            : err.message,
        error: err.code || 'SERVER_ERROR'
    });
}

module.exports = errorHandler;