// function errorHandler(err, req, res, next) {
//     res.status(err.statusCode || 500).json({
//         success: false,
//         message: err.statusCode === 500
//             ? 'Internal Server Error'
//             : err.message,
//         error: err.code || 'SERVER_ERROR'
//     });
// }

// module.exports = errorHandler;
class AppError extends Error {
    constructor(message, statusCode = 400, code = null) {
        super(message);
        this.statusCode = statusCode;
        if (code) this.code = code;
    }
}

function errorHandler(err, req, res, next) {
    let statusCode = err.statusCode || 500;
    let message = err.message;
    let code = typeof err.code === 'string' ? err.code : null;

    // כפילות ברמת המסד (unique), למשל אימייל קיים
    if (err.code === 11000) {
        statusCode = 409;
        message = 'Duplicate value already exists';
        code = 'DUPLICATE_KEY';
    }

    // ולידציה של Mongoose
    if (err.name === 'ValidationError' && err.errors) {
        statusCode = 400;
        message = Object.values(err.errors).map((e) => e.message).join(', ');
        code = 'VALIDATION_ERROR';
    }

    // id לא תקין
    if (err.name === 'CastError') {
        statusCode = 400;
        message = 'Invalid id format';
        code = 'INVALID_ID';
    }

    // JSON שבור בגוף הבקשה
    if (err.type === 'entity.parse.failed') {
        statusCode = 400;
        message = 'Invalid JSON body';
        code = 'INVALID_JSON';
    }

    // שגיאה לא צפויה: לא חושפים פרטים ללקוח
    if (statusCode >= 500) {
        console.error(err);
        message = 'Internal Server Error';
    }

    res.status(statusCode).json({
        success: false,
        message,
        error: code || (statusCode >= 500 ? 'SERVER_ERROR' : 'REQUEST_ERROR')
    });
}

module.exports = errorHandler;
module.exports.AppError = AppError;