const multer = require('multer');
const { AppError } = require('./error.middleware.js');


const MAX_SIZE = 10 * 1024 * 1024; // 10MB


const upload = multer({
  storage: multer.memoryStorage(), // הקובץ נשמר בזיכרון בלבד ולא נכתב לדיסק
  limits: { fileSize: MAX_SIZE, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype !== 'application/pdf') {
      return cb(new AppError('Only PDF files are allowed', 400, 'INVALID_FILE_TYPE'));
    }
    cb(null, true);
  },
}).single('receipt'); // שם השדה ב-FormData


// עוטף את multer כדי שהשגיאות שלו יעברו דרך ה-error middleware הקיים
function uploadReceipt(req, res, next) {
  upload(req, res, (err) => {
    if (!err) {
      if (!req.file) {
        return next(new AppError('Receipt file is required', 400, 'FILE_REQUIRED'));
      }
      // בדיקה נוספת של תוכן הקובץ, כי mimetype נקבע על ידי הלקוח
      if (req.file.buffer.subarray(0, 4).toString('latin1') !== '%PDF') {
        return next(new AppError('File is not a valid PDF', 400, 'INVALID_FILE_TYPE'));
      }
      return next();
    }
    if (err.code === 'LIMIT_FILE_SIZE') {
      return next(new AppError('File is too large (max 10MB)', 413, 'FILE_TOO_LARGE'));
    }
    return next(err instanceof AppError ? err : new AppError(err.message, 400, 'UPLOAD_FAILED'));
  });
}


module.exports = uploadReceipt;