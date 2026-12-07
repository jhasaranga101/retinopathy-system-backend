
const express = require("express");
const multer = require("multer");

const {
  extractReport,
  getReports,
  getReportById,
} = require("../controllers/medicalReportController");

// Replace this import with your existing authentication middleware
const authenticate = require("../middleware/authMiddleware");

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: 15 * 1024 * 1024,
  },

  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf") {
      cb(null, true);
    } else {
      cb(new Error("Only PDF files are allowed."));
    }
  },
});

router.post(
  "/upload",
  authenticate,
  upload.single("file"),
  extractReport
);

router.get("/", authenticate, getReports);
router.get("/:id", authenticate, getReportById);

module.exports = router;
