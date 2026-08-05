import multer from "multer";

const ALLOWED_EXT = [
  ".pdf",
  ".doc",
  ".docx",
  ".xls",
  ".xlsx",
  ".txt",
  ".md",
  ".csv",
  ".html",
  ".json",
];

// Keep this well under MongoDB's 16MB/document BSON limit, since Document.model.js
// optionally stores the raw file buffer alongside the extracted text.
const MAX_SIZE_MB = 10;

const uploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_SIZE_MB * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ext = "." + file.originalname.split(".").pop().toLowerCase();
    if (!ALLOWED_EXT.includes(ext)) {
      return cb(new Error(`Unsupported file type: ${ext}`));
    }
    cb(null, true);
  },
}).single("file");

// Wrapped so multer errors (bad type, too large) return clean JSON instead of
// crashing or bubbling up as an unhandled error.
export const handleUpload = (req, res, next) => {
  uploadMiddleware(req, res, (err) => {
    if (err) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(413).json({
          success: false,
          message: `File too large. Maximum allowed size is ${MAX_SIZE_MB}MB.`,
        });
      }
      return res.status(400).json({ success: false, message: err.message });
    }
    if (!req.file) {
      return res.status(400).json({ success: false, message: "No file uploaded" });
    }
    next();
  });
};

export { MAX_SIZE_MB, ALLOWED_EXT };