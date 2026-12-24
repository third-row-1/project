const multer = require('multer');
const { AppError } = require('./error.middleware.js');


const MAX_SIZE = 10 * 1024 * 1024; // 10MB
const RECEIPTS_COUNT = 3;


const upload = multer({
  storage: multer.memoryStorage(), // הקובץ נשמר בזיכרון בלבד ולא נכתב לדיסק
  limits: { fileSize: MAX_SIZE, files: RECEIPTS_COUNT },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype !== 'application/pdf') {
      return cb(new AppError('Only PDF files are allowed', 400, 'INVALID_FILE_TYPE'));
    }
    cb(null, true);
  },
}).array('receipts', RECEIPTS_COUNT); // שם השדה ב-FormData


// עוטף את multer כדי שהשגיאות שלו יעברו דרך ה-error middleware הקיים
function uploadReceipt(req, res, next) {
  upload(req, res, (err) => {
    if (!err) {
      if (req.files?.length !== RECEIPTS_COUNT) {
        return next(new AppError('Exactly 3 receipt files are required', 400, 'INVALID_FILES_COUNT'));
     }
      // בדיקה נוספת של תוכן הקובץ, כי mimetype נקבע על ידי הלקוח
      if (req.files.some((file) => file.buffer.subarray(0, 4).toString('latin1') !== '%PDF')) {
        return next(new AppError('File is not a valid PDF', 400, 'INVALID_FILE_TYPE'));
      }
      return next();
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      return next(new AppError('Exactly 3 receipt files are required', 400, 'INVALID_FILES_COUNT'));
    }
    if (err.code === 'LIMIT_FILE_SIZE') {
      return next(new AppError('File is too large (max 10MB)', 413, 'FILE_TOO_LARGE'));
    }
    return next(err instanceof AppError ? err : new AppError(err.message, 400, 'UPLOAD_FAILED'));
  });
}


module.exports = uploadReceipt;